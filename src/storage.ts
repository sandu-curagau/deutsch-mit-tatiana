import { DAY, MINUTE } from './language'

export type Skill = 'vocabulário' | 'gramática' | 'compreensão oral' | 'escrita' | 'pronúncia'
export const skills: Skill[] = ['vocabulário','gramática','compreensão oral','escrita','pronúncia']
export type Reasoning = {pt:string; de?:string}
export type Practice = {id:string; skill:Skill; correct:number; wrong:number; streak:number; next:number; label:string; correction?:string; reasoning?:Reasoning}
export type Locale = 'pt'|'de'
type Correction = {prompt:string; answer:string; expected:string; explanation:string; explanationDE?:string; localizeChoices?:boolean}
export type QuizAnswer = Correction & {correct:boolean; promptLocale?:Locale; stem?:string; audio?:string}
export type Result = {id:string; title:string; activity?:string; date:number; correct:number; total:number; corrections:Correction[]; answers?:QuizAnswer[]}
export const isAssignedActivity=(activity?:string)=>activity?.startsWith('auftrag-')===true
export const goalLimits={days:7,answers:200,lessons:30}
export type Goal = {kind:keyof typeof goalLimits; target:number; title:string}
export type Progress = {
  schema:1; practice:Record<string,Practice>; lessons:string[]; recent:string; favorites:Record<string,string[]>; watched:string[];
  history:Result[]; days:string[]; minutes:number; conversations:string[];
  goal?:Goal; dailyCorrect?:Record<string,number>;
}
export type Preferences = {dark:boolean; duration:number; rate:number; translation:boolean; ipa:boolean; recognition:boolean; level:number; locale:Locale}
export const defaultPrefs:Preferences = {dark:false,duration:10,rate:1,translation:true,ipa:true,recognition:false,level:0,locale:'pt'}
export const freshProgress = ():Progress => ({schema:1,practice:{},lessons:[],recent:'t1',favorites:{Favoritos:[]},watched:[],history:[],days:[],minutes:0,conversations:[]})
export const keyFor = (id:string,skill:Skill) => JSON.stringify([id,skill])
export const dateKey = (date:Date) => [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-')

export function updatePractice(progress:Progress,id:string,skill:Skill,ok:boolean,label:string,correction?:string,now=Date.now(),reasoning?:Reasoning):Progress {
  const key=keyFor(id,skill)
  const previous=progress.practice[key]
  const streak=ok ? (previous?.streak ?? 0)+1 : 0
  const next=now+(ok ? [1,3,7,14,30][Math.min(4,streak-1)]*DAY : 10*MINUTE)
  const savedCorrection=ok?previous?.correction:correction
  const item:Practice={id,skill,label,streak,next,correct:(previous?.correct??0)+Number(ok),wrong:(previous?.wrong??0)+Number(!ok)}
  if(savedCorrection!==undefined)item.correction=savedCorrection
  const savedReason=ok?previous?.reasoning:reasoning
  if(savedReason)item.reasoning=savedReason
  const day=dateKey(new Date(now))
  const dailyCorrect=ok&&skill!=='pronúncia'?{...progress.dailyCorrect,[day]:(progress.dailyCorrect?.[day]??0)+1}:progress.dailyCorrect
  return {...progress,days:[...new Set([...progress.days,day])],practice:{...progress.practice,[key]:item},...(dailyCorrect?{dailyCorrect}:{})}
}

export function goalValue(progress:Progress,kind:Goal['kind'],now=new Date()) {
  if(kind==='lessons')return progress.lessons.length
  const monday=new Date(now)
  monday.setDate(now.getDate()-(now.getDay()+6)%7)
  let total=0
  while(monday<=now) {
    const day=dateKey(monday)
    total+=kind==='days'?Number(progress.days.includes(day)):(progress.dailyCorrect?.[day]??0)
    monday.setDate(monday.getDate()+1)
  }
  return total
}
export function progressLabel(items:Practice[],now=Date.now()) {
  if (!items.length) return 'Ainda não aprendido'
  if (items.some(item=>item.next<=now || item.streak===0)) return 'Precisa de revisão'
  if (items.every(item=>item.streak>=3)) return 'Consolidado'
  return 'Em aprendizagem'
}

export function dailyStreak(days:string[],now=new Date()) {
  const day = new Date(now)
  if (!days.includes(dateKey(day))) day.setDate(day.getDate()-1)
  let count=0
  while(days.includes(dateKey(day))) {count++;day.setDate(day.getDate()-1)}
  return count
}

const db = () => new Promise<IDBDatabase>((resolve,reject)=>{
  const request = indexedDB.open('deutsch-mit-tatiana',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('local')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>resolve(request.result)
})
async function transaction<T>(mode:IDBTransactionMode, action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T> {
  const handle=await db()
  try {
    return await new Promise((resolve,reject)=>{
      const tx=handle.transaction('local',mode)
      const request=action(tx.objectStore('local'))
      tx.oncomplete=()=>resolve(request.result)
      tx.onabort=()=>reject(tx.error)
      tx.onerror=()=>reject(tx.error)
    })
  } finally { handle.close() }
}
export const readLocalData=(key:string):Promise<unknown>=>transaction('readonly',store=>store.get(key))
export async function writeLocalData(key:string,value:unknown) {
  await transaction('readwrite',store=>store.put(value,key))
}
export async function changeLocalData<T>(key:string,edit:(stored:unknown)=>T):Promise<T> {
  const handle=await db()
  try {
    return await new Promise((resolve,reject)=>{
      const tx=handle.transaction('local','readwrite')
      const store=tx.objectStore('local')
      const request=store.get(key)
      let next:T
      request.onsuccess=()=>{
        try {next=edit(request.result);store.put(next,key)}
        catch(error){tx.abort();reject(error)}
      }
      tx.oncomplete=()=>resolve(next)
      tx.onabort=()=>reject(tx.error)
      tx.onerror=()=>reject(tx.error)
    })
  } finally { handle.close() }
}
const profileKey=(key:string,profile:string)=>profile==='tatiana'?key:key+':'+profile

export function stageProgress(value:Progress,profile='tatiana') {
  try {localStorage.setItem(profileKey('dmt-pending-progress',profile),JSON.stringify(value))} catch {}
}

export async function loadProgress(profile='tatiana'):Promise<Progress> {
  // A reload can interrupt the asynchronous IndexedDB write.
  try {
    const pending=localStorage.getItem(profileKey('dmt-pending-progress',profile))
    if(pending)return parseProgress(JSON.parse(pending))
  } catch {}
  try {const value=await transaction('readonly',store=>store.get(profileKey('progress',profile)));if(value) return parseProgress(value)} catch {}
  try {return parseProgress(JSON.parse(localStorage.getItem(profileKey('dmt-progress',profile))??'null'))} catch {return freshProgress()}
}
export async function saveProgress(value:Progress,profile='tatiana',options?:{replacePending:boolean}) {
  const pendingProgressKey=profileKey('dmt-pending-progress',profile)
  const fallbackProgressKey=profileKey('dmt-progress',profile)
  const contents=JSON.stringify(value)
  let pendingAtStart:string|null=contents
  if(options?.replacePending){
    try {pendingAtStart=localStorage.getItem(pendingProgressKey)} catch {}
  }
  try {await transaction('readwrite',store=>store.put(value,profileKey('progress',profile)))}
  catch {localStorage.setItem(options?.replacePending?pendingProgressKey:fallbackProgressKey,contents);return}
  try {
    if(localStorage.getItem(pendingProgressKey)===pendingAtStart) {
      localStorage.removeItem(pendingProgressKey)
      localStorage.removeItem(fallbackProgressKey)
    }
  } catch {}
}
function storedPreferences(profile:string):Partial<Preferences>&{name?:unknown;avatar?:unknown} {
  try {
    return JSON.parse(localStorage.getItem(profileKey('dmt-preferences',profile))??'{}')??{}
  } catch {return {}}
}
export function legacyIdentity(profile:string) {
  const {name,avatar}=storedPreferences(profile)
  return {name,avatar}
}
export function loadPreferences(profile='tatiana'):Preferences {
  const {name:_name,avatar:_avatar,...stored}=storedPreferences(profile)
  return {...defaultPrefs,...stored,locale:stored.locale==='de'?'de':'pt'}
}
export function savePreferences(value:Preferences,profile='tatiana'){
  try {localStorage.setItem(profileKey('dmt-preferences',profile),JSON.stringify(value))}catch{}
}
const strings=(value:unknown):value is string[]=>Array.isArray(value)&&value.every(item=>typeof item==='string')
const unsigned=(value:unknown):value is number=>Number.isSafeInteger(value)&&Number(value)>=0
const record=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value)
function isCorrection(value:unknown):value is Correction&Record<string,unknown> {
  return record(value)&&['prompt','answer','expected','explanation'].every(key=>typeof value[key]==='string')&&
    (value.explanationDE===undefined||typeof value.explanationDE==='string')&&
    (value.localizeChoices===undefined||typeof value.localizeChoices==='boolean')
}
export function isQuizAnswer(value:unknown):value is QuizAnswer {
  return record(value)&&isCorrection(value)&&typeof value.correct==='boolean'&&
    (value.promptLocale===undefined||value.promptLocale==='pt'||value.promptLocale==='de')&&
    (value.stem===undefined||typeof value.stem==='string')&&(value.audio===undefined||typeof value.audio==='string')
}
export function validQuizAnswers(value:unknown,correct:number,total:number):value is QuizAnswer[] {
  return Array.isArray(value)&&value.length===total&&value.every(isQuizAnswer)&&value.filter(item=>item.correct).length===correct
}
export function parseProgress(value:unknown):Progress {
  if(!record(value)||value.schema!==1||!record(value.practice)||!record(value.favorites)||
     !strings(value.lessons)||!strings(value.days)||!strings(value.watched)||!strings(value.conversations)||
     !unsigned(value.minutes)||typeof value.recent!=='string'||!Array.isArray(value.history)||
     !Object.values(value.favorites).every(strings)) throw Error('O ficheiro não é uma cópia de progresso Deutsch mit Tatiana.')
  const attempts=Object.entries(value.practice)
  if(!attempts.every(([key,item])=>record(item)&&typeof item.id==='string'&&typeof item.label==='string'&&
      skills.includes(item.skill as Skill)&&key===keyFor(item.id,item.skill as Skill)&&unsigned(item.correct)&&
      unsigned(item.wrong)&&unsigned(item.streak)&&unsigned(item.next)&&(item.correction===undefined||typeof item.correction==='string')&&
      (item.reasoning===undefined||record(item.reasoning)&&typeof item.reasoning.pt==='string'&&(item.reasoning.de===undefined||typeof item.reasoning.de==='string')))) {
    throw Error('A cópia tem dados de treino inválidos.')
  }
  if(!value.history.every(item=>record(item)&&typeof item.id==='string'&&typeof item.title==='string'&&
      (item.activity===undefined||typeof item.activity==='string')&&unsigned(item.date)&&unsigned(item.correct)&&unsigned(item.total)&&item.correct<=item.total&&
      Array.isArray(item.corrections)&&item.corrections.every(isCorrection)&&
      (item.answers===undefined||validQuizAnswers(item.answers,item.correct,item.total)))) {
    throw Error('A cópia tem resultados de testes inválidos.')
  }
  if(value.goal!==undefined&&(!record(value.goal)||typeof value.goal.kind!=='string'||!Object.hasOwn(goalLimits,value.goal.kind)||
      !unsigned(value.goal.target)||value.goal.target<1||value.goal.target>goalLimits[value.goal.kind as Goal['kind']]||
      typeof value.goal.title!=='string'||value.goal.title.length>90)) throw Error('A cópia contém uma meta inválida.')
  if(value.dailyCorrect!==undefined&&(!record(value.dailyCorrect)||!Object.entries(value.dailyCorrect).every(([day,count])=>/^\d{4}-\d{1,2}-\d{1,2}$/.test(day)&&unsigned(count)))) throw Error('A cópia contém contagens diárias inválidas.')
  return value as Progress
}
