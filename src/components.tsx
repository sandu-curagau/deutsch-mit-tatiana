import { useT } from './i18n'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AudioLines, ArrowLeft, ChevronRight, CircleCheck, CircleX, Headphones, LoaderCircle, Mic, Play, RotateCcw, Square, Star, Trash2, Volume2 } from 'lucide-react'
import { speak, stopAudio, type Voice } from './audio'
import { normalise } from './language'
import { progressLabel, type Preferences, type Progress, type Reasoning, type Skill } from './storage'
import type { Entry } from './data/vocabulary'
import { notesFor, sourcesFor } from './curriculum'
import type { Profile, ProfileBackup, ProfileDraft } from './profiles'

export type AppContext = {
  progress:Progress; prefs:Preferences; profile:Profile;
  update:(fn:(old:Progress)=>Progress)=>void; setPrefs:(patch:Partial<Preferences>)=>void;
  editProfile:(patch:Partial<ProfileDraft>)=>boolean;
  restoreProfile:(backup:ProfileBackup)=>Promise<void>;
  go:(path:string)=>void; alert:(message:string)=>void;
  log:(id:string,skill:Skill,ok:boolean,label:string,expected?:string,reasoning?:Reasoning)=>void
}
export const Context=createContext<AppContext>(null!)
export const useApp=()=>useContext(Context)
export const href=(path:string)=>'#/'+path
export function Back({to='inicio',children='Voltar'}:{to?:string;children?:ReactNode}){
  const t=useT()
  return <a className="back" href={href(to)}><ArrowLeft size={17}/>{typeof children==='string'?t(children):children}</a>
}
export function PageHeader({label,title,description,action,back}:{label?:string;title:string;description:string;action?:ReactNode;back?:string}){
  const t=useT()
  return <header className="page-heading">
    {back&&<Back to={back}/>}
    {label&&<span className="eyebrow">{t(label)}</span>}
    <div className="heading-line"><div><h1>{t(title)}</h1><p>{t(description)}</p></div>{action}</div>
  </header>
}
export const Tag=({children,tone='blue'}:{children:ReactNode;tone?:string})=><span className={'tag '+tone}>{children}</span>
export const Bar=({value,label}:{value:number;label:string})=><div className="progress-bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div>
export function SectionHeader({title,action,to}:{title:string;action?:string;to?:string}){
  const t=useT()
  return <div className="section-heading"><h2>{t(title)}</h2>{to&&<a href={href(to)}>{action&&t(action)}<ChevronRight size={17}/></a>}</div>
}
export function Sound({text,rate,voice,small=false,label,chunks,privateText=false}:{text:string;rate?:number;voice?:Voice;small?:boolean;label?:string;chunks?:string[];privateText?:boolean}){
  const t=useT()
  const {prefs,alert}=useApp()
  const [busy,setBusy]=useState(false)
  const playing=useRef(false)
  useEffect(()=>()=>{if(playing.current)stopAudio()},[])
  return <button type="button" className={small?'sound icon-button':'button sound-button'} title={t(label??'Ouvir em alemão')} aria-label={t(label??'Ouvir em alemão')} aria-busy={busy} onClick={async()=>{
    if(busy){stopAudio();return}
    playing.current=true
    setBusy(true)
    try {await speak(text,{rate:rate??prefs.rate,voice,chunks,privateText})}
    catch(error){if((error as Error).name!=='AbortError')alert((error as Error).message)}
    finally{playing.current=false;setBusy(false)}
  }}>{busy?<AudioLines className="sound-live" size={small?19:18}/>:<Volume2 size={small?19:18}/>}
    {!small&&(busy?t("A reproduzir"):t(label??'Ouvir'))}
  </button>
}

type RecognitionEvent={results:ArrayLike<ArrayLike<{transcript:string}>>}
type Recognition={lang:string; interimResults:boolean; onresult:((event:RecognitionEvent)=>void)|null; onerror:(()=>void)|null; onend:(()=>void)|null; start:()=>void; abort:()=>void}
type RecognitionCtor=new()=>Recognition
function recogniser() {
  const browser=window as Window&{SpeechRecognition?:RecognitionCtor;webkitSpeechRecognition?:RecognitionCtor}
  return browser.SpeechRecognition??browser.webkitSpeechRecognition
}
export function Recorder({id,text,tip,localOnly=false}:{id:string;text:string;tip?:string;localOnly?:boolean}){
  const t=useT()
  const {prefs,log,alert}=useApp()
  const [status,setStatus]=useState<'ready'|'waiting'|'recording'>('ready')
  const [clip,setClip]=useState('')
  const [feedback,setFeedback]=useState('')
  const [listening,setListening]=useState(false)
  const recorder=useRef<MediaRecorder|null>(null)
  const stream=useRef<MediaStream|null>(null)
  const recordingTimeout=useRef<number>(0)
  const url=useRef('')
  const active=useRef(true)
  const recognition=useRef<Recognition|null>(null)
  const clear=()=>{if(url.current)URL.revokeObjectURL(url.current);url.current='';setClip('');setFeedback('')}
  useEffect(()=>{
    active.current=true
    return ()=>{
      active.current=false
      window.clearTimeout(recordingTimeout.current)
      const rec=recorder.current
      if(rec?.state==='recording'){rec.onstop=null;rec.stop()}
      stream.current?.getTracks().forEach(track=>track.stop())
      recognition.current?.abort()
      if(url.current) URL.revokeObjectURL(url.current)
    }
  },[])
  async function record(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){alert('Este navegador não disponibiliza gravação. Podes continuar a ouvir os exemplos.');return}
    stopAudio()
    clear()
    setStatus('waiting')
    try {
      const input=await navigator.mediaDevices.getUserMedia({audio:true})
      if(!active.current){input.getTracks().forEach(track=>track.stop());return}
      stream.current=input
      const rec=new MediaRecorder(input)
      recorder.current=rec
      const chunks:Blob[]=[]
      rec.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)}
      rec.onerror=()=>{input.getTracks().forEach(track=>track.stop());setStatus('ready');alert('A gravação foi interrompida. Tenta novamente.')}
      rec.onstop=()=>{
        window.clearTimeout(recordingTimeout.current)
        input.getTracks().forEach(track=>track.stop())
        if(!active.current)return
        setStatus('ready')
        if(!chunks.length){alert('A gravação ficou vazia. Experimenta repetir mais perto do microfone.');return}
        url.current=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||chunks[0].type}))
        setClip(url.current)
      }
      rec.start()
      setStatus('recording')
      recordingTimeout.current=window.setTimeout(()=>{if(rec.state==='recording')rec.stop()},60_000)
    } catch {stream.current?.getTracks().forEach(track=>track.stop());setStatus('ready');alert('Não foi possível aceder ao microfone. Autoriza-o nas permissões do navegador e tenta novamente.')}
  }
  function transcribe(){
    const Speech=recogniser()
    if(!Speech){alert('O reconhecimento de fala não está disponível neste navegador.');return}
    if(!prefs.recognition||localOnly)return
    stopAudio()
    const rec=new Speech()
    recognition.current=rec
    rec.lang='de-DE'
    rec.interimResults=false
    rec.onresult=e=>{
      const heard=e.results[0][0].transcript
      const exact=normalise(heard)===normalise(text)
      setFeedback(exact?`O navegador reconheceu «${heard}». As palavras coincidem com o modelo.`:`O navegador reconheceu «${heard}». Compara com «${text}» e experimenta outra vez.`)
    }
    rec.onerror=()=>{if(active.current) setFeedback('O navegador não conseguiu reconhecer a fala. Podes comparar as gravações.')}
    rec.onend=()=>{if(active.current)setListening(false)}
    try {rec.start();setListening(true)}catch{setListening(false);alert('Não foi possível iniciar o reconhecimento de fala.')}
  }
  return <div className="recording">
    <div className="actions">
      {status==='recording'
        ?<button className="button danger" onClick={()=>recorder.current?.stop()}><Square size={16}/>{' '}{t("Parar gravação")}</button>
        :<button className="button outline" disabled={status==='waiting'||listening} onClick={record}>{status==='waiting'?<LoaderCircle className="spin" size={16}/>:<Mic size={17}/>} {status==='waiting'?t("À espera do microfone"):t("Gravar a minha voz")}</button>}
      {prefs.recognition&&!localOnly&&<button className="button outline" disabled={status!=='ready'} onClick={()=>listening?recognition.current?.abort():transcribe()}><AudioLines size={17}/>{listening?t("Parar reconhecimento"):t("Reconhecer o que digo")}</button>}
    </div>
    {clip&&<div className="recording-play"><audio src={clip} aria-label={t("Ouvir a minha gravação")} controls/><button className="icon-button plain" title={t("Apagar gravação")} aria-label={t("Apagar gravação")} onClick={clear}><Trash2 size={17}/></button></div>}
    {clip&&<div className="recording-check"><p>{tip||t("Ouve a gravação e o modelo. Compara a sílaba mais forte, a duração das vogais e o fim da frase.")}</p>
      <div className="actions">
        <button className="button outline compact" onClick={()=>{log(id,'pronúncia',false,text,text);setFeedback('Guardado para revisão.')}}><RotateCcw size={15}/>{' '}{t("Rever depois")}</button>
        <button className="button outline compact" onClick={()=>{log(id,'pronúncia',true,text);setFeedback('Autoavaliação registada.')}}><CircleCheck size={15}/>{' '}{t("Satisfeita com a tentativa")}</button>
      </div>
    </div>}
    {prefs.recognition&&!localOnly&&<small>{t("Reconhecimento de fala do navegador. O fornecedor pode processar a voz. O resultado compara as palavras reconhecidas com o modelo.")}</small>}
    {feedback&&<p className="hint" role="status">{feedback}</p>}
  </div>
}

export function WordCard({entry,detail=false}:{entry:Entry;detail?:boolean}){
  const t=useT()
  const {prefs,progress,update,go}=useApp()
  const [translation,setTranslation]=useState(prefs.translation)
  const [phonetic,setPhonetic]=useState(prefs.ipa)
  const [record,setRecord]=useState(false)
  const [list,setList]=useState('Favoritos')
  const selected=(progress.favorites[list]??[]).includes(entry.id)
  const cardProgress=Object.values(progress.practice).filter(item=>item.id===entry.id)
  const notes=notesFor(entry.id)
  const ipa=entry.ipa
  return <article className={'panel word-card'+(detail?' featured-word':'')}>
    <div className="word-top"><span className="eyebrow">{t(entry.topic)}</span>
      <button className={'icon-button plain '+(selected?'starred':'')} aria-label={selected?t("Remover dos favoritos"):t("Adicionar aos favoritos")} aria-pressed={selected} title={selected?t("Remover dos favoritos"):t("Adicionar aos favoritos")} onClick={()=>update(p=>{
        const ids=p.favorites[list]??[]
        return {...p,favorites:{...p.favorites,[list]:ids.includes(entry.id)?ids.filter(id=>id!==entry.id):[...ids,entry.id]}}
      })}><Star size={20} fill={selected?'currentColor':'none'}/></button>
    </div>
    <h3 lang="de">{entry.article?<><span className={'article '+entry.article}>{entry.article}</span> {entry.de.slice(4)}</>:entry.de}</h3>
    {translation&&<p lang="pt-PT">{entry.pt}</p>}
    {phonetic&&ipa&&<div className="phonetic">/{ipa}/{entry.hint&&<span> · {entry.hint}</span>}</div>}
    {entry.plural&&<small>{entry.plural==='—'?t('Sem plural habitual','Kein gebräuchlicher Plural'):<>{t('Plural')}{' '}<span lang="de">die {entry.plural}</span></>}</small>}
    {entry.note?.trim()&&<p className="muted" lang="pt-PT">{entry.note}</p>}
    <div className="actions"><Sound text={entry.de} label={t("Ouvir")}/><Sound text={entry.de} rate={0.65} label={t("Ouvir devagar")}/>
      {detail&&<Sound text={entry.de} label={t("Repetir")}/>}
      {detail&&entry.article&&<Sound text={entry.de.slice(4)} label={t("Sem artigo")}/>}
      {entry.example&&<Sound text={entry.example} label={t("Ouvir na frase")}/>}
    </div>
    {detail&&entry.example&&<div className="example"><strong lang="de">{entry.example}</strong>{translation&&<p lang="pt-PT">{entry.examplePt}</p>}</div>}
    <div className="word-links">
      <button className="text-button" onClick={()=>setTranslation(!translation)}>{translation?t("Esconder tradução"):t("Mostrar tradução")}</button>
      {ipa&&<button className="text-button" onClick={()=>setPhonetic(!phonetic)}>{phonetic?t("Esconder fonética"):t("Mostrar fonética")}</button>}
      <button className="text-button" onClick={()=>detail?setRecord(!record):go('falar/'+encodeURIComponent(entry.id))}><Mic size={15}/>{record?t("Fechar treino"):t("Treinar pronúncia")}</button>
    </div>
    {detail&&record&&<Recorder id={entry.id} text={entry.de}/>}
    {detail&&<footer className="word-footer">
      <div><Tag>{t(progressLabel(cardProgress))}</Tag> <small>{t(entry.wordClass)} · A1</small></div>
      {Object.keys(progress.favorites).length>1&&<label className="inline-field">{t("Lista")}{' '}<select value={list} onChange={event=>setList(event.target.value)}>{Object.keys(progress.favorites).map(name=><option value={name} key={name}>{name==='Favoritos'?t(name):name}</option>)}</select></label>}
      {(sourcesFor(entry).length>0||notes?.pages)&&<details><summary>{t("Referências e páginas")}</summary>
        {notes?.pages&&<p>{t("Ocorrências reconhecidas por OCR no manual, pp.")}{' '}{notes.pages.join(', ')}.</p>}
        {sourcesFor(entry).length>0&&<ul>{sourcesFor(entry).map(source=><li key={source.file+source.page}>{source.file} · {source.page}</li>)}</ul>}
      </details>}
      {!ipa&&<small>{t("Usa o áudio como referência de pronúncia.")}</small>}
    </footer>}
  </article>
}

export const Notice=({title,children}:{title:string;children:ReactNode})=><div className="notice"><Headphones size={20}/><div><strong>{title}</strong><p>{children}</p></div></div>
export const Feedback=({ok,children}:{ok:boolean;children:ReactNode})=><div role="status" className={'feedback '+(ok?'good':'wrong')}>{ok?<CircleCheck size={23}/>:<CircleX size={23}/>}<div>{children}</div></div>
export const RightLink=({to,children}:{to:string;children:ReactNode})=><a href={href(to)} className="text-button">{children}<ChevronRight size={16}/></a>
export const Start=({children,onClick}:{children:ReactNode;onClick:()=>void})=><button className="button primary" onClick={onClick}><Play size={16} fill="currentColor"/>{children}</button>
