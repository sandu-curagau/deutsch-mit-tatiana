import { audioKey } from './audio-key'
import { numberDE } from './language'

export type Voice = 'anna'|'gast'
const base=import.meta.env.BASE_URL
let assetList:Promise<Set<string>>|undefined
export async function audioAssets():Promise<Set<string>> {
  if(!assetList) assetList=fetch(base+'audio/index.json').then(response=>{
    if(!response.ok) throw Error()
    return response.json()
  }).then((keys:string[])=>new Set(keys)).catch(()=>{assetList=undefined;return new Set<string>()})
  return assetList
}
export const audioPath=(key:string)=>base+'audio/'+key+'.mp3'
let current:AbortController|undefined
export function stopAudio(){current?.abort();current=undefined}

async function browserVoice(text:string,rate:number,voice:Voice,signal:AbortSignal,privateText:boolean) {
  const api=window.speechSynthesis
  if(!api) throw Error('Instala uma voz alemã (Alemanha) ou escolhe um cartão com áudio local.')
  if(!api.getVoices().length) {
    await new Promise<void>(resolve=>{
      const done=()=>{clearTimeout(timer);api.removeEventListener('voiceschanged',done);resolve()}
      const timer=window.setTimeout(done,650)
      api.addEventListener('voiceschanged',done,{once:true})
    })
  }
  signal.throwIfAborted()
  const german=api.getVoices().filter(v=>v.lang.toLowerCase().replace('_','-')==='de-de'&&(!privateText||v.localService))
  const selected=german.find(v=>/katja|hedda|vicki|zira|anna|amala/i.test(v.name)) ?? german[0]
  const alternative=german.find(v=>v!==selected)??selected
  if(!selected) throw Error(privateText ? 'Instala uma voz alemã local para ouvir os teus dados pessoais.' : 'Esta expressão precisa de uma voz de-DE. Vê as instruções nas Definições.')
  await new Promise<void>((resolve,reject)=>{
    const utterance=new SpeechSynthesisUtterance(text)
    utterance.lang='de-DE'
    utterance.voice=voice==='anna'?selected:alternative
    utterance.rate=rate
    function done(error?:unknown){
      clearTimeout(timer)
      signal.removeEventListener('abort',cancel)
      if(error) reject(error);else resolve()
    }
    function cancel(){done(signal.reason);api.cancel()}
    const timer=setTimeout(()=>{done(Error('A voz alemã não respondeu.'));api.cancel()},Math.max(8000,text.length*120/rate))
    signal.addEventListener('abort',cancel,{once:true})
    utterance.onend=()=>done()
    utterance.onerror=()=>done(Error('A voz alemã do navegador não respondeu.'))
    api.speak(utterance)
  })
}

async function playClip(key:string,rate:number,signal:AbortSignal) {
  signal.throwIfAborted()
  return new Promise<void>((resolve,reject)=>{
    const el=new Audio(audioPath(key))
    el.preservesPitch=true
    el.playbackRate=rate
    const finish=(error?:unknown)=>{
      signal.removeEventListener('abort',cancel)
      el.onended=null
      el.onerror=null
      if(!error) resolve()
      else {el.pause();reject(error)}
    }
    const cancel=()=>finish(signal.reason)
    signal.addEventListener('abort',cancel,{once:true})
    el.onended=()=>finish()
    el.onerror=()=>finish(Error('Não foi possível carregar o ficheiro de áudio.'))
    el.play().catch(finish)
  })
}

export async function speak(text:string, options:{rate?:number; voice?:Voice; chunks?:string[]; privateText?:boolean}={}) {
  if(!text.trim()) return
  stopAudio()
  const controller=new AbortController()
  current=controller
  const signal=controller.signal
  const {rate=1,voice='anna',chunks,privateText=false}=options
  try {
    const assets=await audioAssets()
    signal.throwIfAborted()
    const keys=[audioKey(text,voice)]
    if(chunks?.length&&chunks.length!==1&&!assets.has(keys[0])) keys.splice(0,1,...chunks.map(chunk=>audioKey(chunk,voice)))
    if(keys.every(key=>assets.has(key))) {
      try {for(const key of keys) await playClip(key,rate,signal);return}
      catch(error){if(signal.aborted) throw error}
    }
    await browserVoice(text,rate,voice,signal,privateText)
  } finally {if(current===controller) current=undefined}
}

export function numberChunks(n:number):string[] {
  if(n<=200||n===1_000_000) return [numberDE(n)]
  if(n>=1000) {
    const left=Math.floor(n/1000)
    return [...(left===1?['eintausend']:[...numberChunks(left),'tausend']),...(n%1000?numberChunks(n%1000):[])]
  }
  return [numberDE(n-n%100),...(n%100?[numberDE(n%100)]:[])]
}

export async function cacheAudio(phrases:string[],onProgress:(count:number,total:number)=>void) {
  if(!('caches' in window)) throw Error('O navegador não permite guardar áudio offline.')
  const available=await audioAssets()
  const keys=[...new Set(phrases.map(text=>audioKey(text)))].filter(key=>available.has(key))
  if(!keys.length) throw Error('Não há ficheiros locais disponíveis para este conjunto.')
  const cache=await caches.open('dmt-audio-v1')
  let count=0
  const queue=[...keys]
  await Promise.all(Array.from({length:6},async()=>{
    for(let key;(key=queue.shift());){
      const url=new URL(audioPath(key),location.href).href
      if(!await cache.match(url)) await cache.add(url)
      onProgress(++count,keys.length)
    }
  }))
}
