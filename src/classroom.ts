import { a2Questions, a2Units } from './data/a2'
import { challengeThemes } from './data/challenges'
import { lessons } from './data/courses'
import { normalise } from './language'
import { changeLocalData, goalValue, goalLimits, isAssignedActivity, isQuizAnswer, readLocalData, skills, validQuizAnswers,
  type Goal, type Locale, type Progress, type QuizAnswer, type Skill } from './storage'
import { maxProfileNameLength, profileIdPattern, type Profile } from './profiles'
import type { Question } from './questions'

export const classroomBank=[
  ...challengeThemes.map(theme=>({id:theme.id,title:theme.name,level:'A1',questions:theme.tasks})),
  ...a2Units.map(unit=>({id:unit.id,title:unit.title,level:'A2',questions:a2Questions(unit)})),
]
export const maxCustomQuestions=5
export type CustomQuestion={prompt:string;promptLocale?:Locale;correct:string;wrong1:string;wrong2:string;why:string}
type AssignmentContent={bank:string;questions?:never}|{bank?:never;questions:CustomQuestion[]}
export type Assignment={v:1;id:string;title:string;due:string}&AssignmentContent
export type SavedAssignment={value:Assignment;token:string;owned:boolean}
export type ClassResult={correct:number;total:number}
export type ClassAttempt=ClassResult&{id:string;title:string;activity:string;date:number;answers?:QuizAnswer[];legacyErrors?:QuizAnswer[]}
export type ClassReport={
  v:1;studentId:string;studentName:string;studentAvatar?:string;exportedAt:number
  a1:number;a2:number;lessons:number;minutes:number;daysThisWeek:number
  goal?:{kind:Goal['kind'];target:number;value:number}
  scores:Partial<Record<Skill,ClassResult>>
  assignments:Record<string,ClassResult>
  activityHistory?:ClassAttempt[]
  completedUnits?:string[]
}

const assignmentKey='dmt-class-assignments-v1'
const reportKey='dmt-class-reports-v1'
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const record=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value)
const integer=(value:unknown,max=1_000_000_000):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0&&value<=max
const cappedText=(value:unknown,max:number):value is string=>typeof value==='string'&&value.trim().length>0&&value.length<=max
const incomingId=(value:unknown):value is string=>typeof value==='string'&&
  (profileIdPattern.test(value)||value.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
const result=(value:unknown):value is ClassResult&Record<string,unknown>=>record(value)&&integer(value.correct)&&integer(value.total)&&value.correct<=value.total
const dueDate=(value:unknown):value is string=>typeof value==='string'&&(value===''||
  (/^20\d{2}-\d{2}-\d{2}$/.test(value)&&new Date(value).toJSON()?.slice(0,10)===value))
export const customLimits={prompt:180,correct:85,wrong1:85,wrong2:85,why:240} as const

export function validCustomQuestion(value:unknown):value is CustomQuestion {
  if(!record(value)||!Object.entries(customLimits).every(([key,limit])=>cappedText(value[key],limit)))return false
  if(value.promptLocale!==undefined&&value.promptLocale!=='pt'&&value.promptLocale!=='de')return false
  return new Set([value.correct,value.wrong1,value.wrong2].map(option=>normalise(String(option)))).size===3
}

export function assignmentFromToken(token:string):Assignment|null {
  if(token.length>21000||!/^[A-Za-z0-9_-]+$/.test(token))return null
  try {
    const bytes=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),character=>character.charCodeAt(0))
    const data:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
    if(!record(data)||data.v!==1||typeof data.id!=='string'||!uuid.test(data.id)||
      !cappedText(data.title,80)||!dueDate(data.due))return null
    const fields={v:1 as const,id:data.id,title:data.title,due:data.due}
    if(typeof data.bank==='string'&&data.questions===undefined&&classroomBank.some(item=>item.id===data.bank)) {
      return {...fields,bank:data.bank}
    }
    if(data.bank===undefined&&Array.isArray(data.questions)&&data.questions.length>=1&&
      data.questions.length<=maxCustomQuestions&&data.questions.every(validCustomQuestion)) {
      return {...fields,questions:data.questions.map(({prompt,promptLocale,correct,wrong1,wrong2,why})=>({prompt,...(promptLocale&&{promptLocale}),correct,wrong1,wrong2,why}))}
    }
  } catch {}
  return null
}

export function assignmentToken(value:Assignment) {
  const bytes=new TextEncoder().encode(JSON.stringify(value))
  const base64=btoa(Array.from(bytes,byte=>String.fromCharCode(byte)).join(''))
  return base64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'')
}

export function assignmentQuestions(value:Assignment):Question[] {
  if(!value.questions)return classroomBank.find(item=>item.id===value.bank)?.questions??[]
  return value.questions.map((question,index)=>({
    id:`auftrag-${value.id}-${index+1}`,skill:'vocabulário',prompt:question.prompt,promptLocale:question.promptLocale??'de',
    options:[question.correct,question.wrong1,question.wrong2],answer:question.correct,
    explanation:question.why,
  }))
}

export const assignmentActivity=(id:string)=>'auftrag-'+id
export const assignmentRoute=(token:string)=>'desafios/atribuido/'+token
export function assignmentId(activity?:string) {
  const id=isAssignedActivity(activity)?activity!.slice('auftrag-'.length):''
  return uuid.test(id)?id:undefined
}
export function siteActivity(activity:string):{level:'A1'|'A2';title:readonly [string,string]}|undefined {
  const a1=challengeThemes.find(theme=>theme.id===activity)
  if(a1)return {level:'A1',title:a1.name}
  if(/^tagesrunde-\d{4}-\d{1,2}-\d{1,2}$/.test(activity))return {level:'A1',title:['Desafio do dia','Tagesrunde']}
  if(activity==='a2-review')return {level:'A2',title:['Teste de revisão A2','A2-Wiederholungstest']}
  const a2=a2Units.find(unit=>unit.id===activity)
  if(a2)return {level:'A2',title:a2.title}
}

export function readAssignments():SavedAssignment[] {
  try {
    const list:unknown=JSON.parse(localStorage.getItem(assignmentKey)??'[]')
    if(Array.isArray(list))return list.flatMap(item=>{
      if(!record(item)||typeof item.token!=='string')return []
      const value=assignmentFromToken(item.token)
      return value?[{value,token:item.token,owned:item.owned===true}]:[]
    })
  } catch {}
  return []
}

export function rememberAssignment(token:string,owned=false) {
  const value=assignmentFromToken(token)
  if(!value)return false
  try {
    const entries=readAssignments()
    const existing=entries.find(item=>item.value.id===value.id)
    if(existing&&(!owned||existing.owned))return true
    localStorage.setItem(assignmentKey,JSON.stringify([{token,owned},...entries.filter(item=>item!==existing).map(item=>({token:item.token,owned:item.owned}))]))
    return true
  } catch {return false}
}

export function classReport(profile:Profile,progress:Progress):ClassReport {
  const done=new Set(progress.lessons)
  const scores:ClassReport['scores']={}
  const assignments:ClassReport['assignments']={}
  const activityHistory:ClassAttempt[]=[]
  const a1=lessons.filter(item=>item.track==='a1'&&done.has(item.id))
  const a2=a2Units.filter(item=>done.has(item.id))
  for(const item of Object.values(progress.practice)){
    const previous=scores[item.skill]??{correct:0,total:0}
    scores[item.skill]={correct:previous.correct+item.correct,total:previous.total+item.correct+item.wrong}
  }
  for(const item of progress.history) {
    if(!item.activity||!item.total)continue
    const id=assignmentId(item.activity)
    if(id) {
      const previous=assignments[id]
      if(!previous||item.correct/item.total>previous.correct/previous.total)assignments[id]={correct:item.correct,total:item.total}
    }
    if(id||siteActivity(item.activity)) {
      const {id:attemptId,title,activity,date,correct,total}=item
      const attempt:ClassAttempt={id:attemptId,title,activity,date,correct,total}
      if(id){
        if(item.answers)attempt.answers=item.answers
        else attempt.legacyErrors=item.corrections.slice(0,total-correct).map(row=>({...row,correct:false}))
      }
      activityHistory.push(attempt)
    }
  }
  return {
    v:1,studentId:profile.id,studentName:profile.name,studentAvatar:profile.avatar,exportedAt:Date.now(),
    a1:a1.length,a2:a2.length,
    lessons:done.size,minutes:progress.minutes,daysThisWeek:goalValue(progress,'days'),
    ...(progress.goal&&{goal:{kind:progress.goal.kind,target:progress.goal.target,value:goalValue(progress,progress.goal.kind)}}),
    scores,assignments,activityHistory,completedUnits:[...a1.map(item=>item.id),...a2.map(item=>item.id)],
  }
}

function validClassAttempt(value:unknown):value is ClassAttempt {
  if(!record(value)||!result(value)||!value.total||!cappedText(value.id,100)||!cappedText(value.title,180)||
     typeof value.activity!=='string'||!integer(value.date,8_640_000_000_000_000))return false
  if(!assignmentId(value.activity))return !!siteActivity(value.activity)&&value.answers===undefined&&value.legacyErrors===undefined
  if(value.answers!==undefined)return value.legacyErrors===undefined&&validQuizAnswers(value.answers,value.correct,value.total)
  return Array.isArray(value.legacyErrors)&&value.legacyErrors.length<=value.total-value.correct&&
    value.legacyErrors.every(item=>isQuizAnswer(item)&&!item.correct)
}

export function parseClassReport(data:unknown):ClassReport|null {
  if(!record(data)||data.v!==1||!incomingId(data.studentId)||!cappedText(data.studentName,maxProfileNameLength)||
    (data.studentAvatar!==undefined&&!cappedText(data.studentAvatar,40))||
    !integer(data.exportedAt,8_640_000_000_000_000)||!integer(data.a1)||!integer(data.a2)||!integer(data.lessons)||
    data.a1+data.a2>data.lessons||!integer(data.minutes)||!integer(data.daysThisWeek,7)||!record(data.assignments)||!record(data.scores))return null
  const scores:ClassReport['scores']={}
  for(const [key,value] of Object.entries(data.scores)){
    const skill=skills.find(item=>item===key)
    if(!skill||!result(value))return null
    scores[skill]={correct:value.correct,total:value.total}
  }
  const assignments:ClassReport['assignments']={}
  for(const [id,value] of Object.entries(data.assignments)){
    if(!uuid.test(id)||!result(value)||!value.total)return null
    assignments[id]={correct:value.correct,total:value.total}
  }
  const history=data.activityHistory
  if(history!==undefined&&(!Array.isArray(history)||!history.every(validClassAttempt)))return null
  const completedUnits=data.completedUnits
  if(completedUnits!==undefined&&(!Array.isArray(completedUnits)||!completedUnits.every(id=>
    lessons.some(item=>item.track==='a1'&&item.id===id)||a2Units.some(item=>item.id===id))))return null
  let goal:ClassReport['goal']
  if(data.goal!==undefined){
    if(!record(data.goal)||typeof data.goal.kind!=='string'||!Object.hasOwn(goalLimits,data.goal.kind))return null
    const kind=data.goal.kind as Goal['kind']
    if(!integer(data.goal.target,goalLimits[kind])||data.goal.target<1||!integer(data.goal.value))return null
    goal={kind,target:data.goal.target,value:data.goal.value}
  }
  return {v:1,studentId:data.studentId,studentName:data.studentName.trim(),...(data.studentAvatar&&{studentAvatar:data.studentAvatar}),exportedAt:data.exportedAt,a1:data.a1,a2:data.a2,
    lessons:data.lessons,minutes:data.minutes,daysThisWeek:data.daysThisWeek,...(goal&&{goal}),scores,assignments,
    ...(history&&{activityHistory:history}),...(completedUnits&&{completedUnits})}
}

function decodeReports(data:unknown):ClassReport[] {
  return Array.isArray(data)?data.map(parseClassReport).filter(item=>item!==null):[]
}

function readLegacyReports():ClassReport[] {
  try {return decodeReports(JSON.parse(localStorage.getItem(reportKey)??'[]'))} catch {return []}
}

export async function readClassReports():Promise<ClassReport[]> {
  try {
    const stored=await readLocalData(reportKey)
    if(stored!==undefined)return decodeReports(stored)
  } catch {}
  return readLegacyReports()
}

async function updateReports(edit:(reports:ClassReport[])=>ClassReport[]) {
  const next=await changeLocalData(reportKey,stored=>edit(stored===undefined?readLegacyReports():decodeReports(stored)))
  try {localStorage.removeItem(reportKey)} catch {}
  return next
}

export function importClassReports(reports:ClassReport[]) {
  return updateReports(received=>{
    const byStudent=new Map(received.map(report=>[report.studentId,report]))
    for(const report of reports){
      const current=byStudent.get(report.studentId)
      if(!current||report.exportedAt>=current.exportedAt)byStudent.set(report.studentId,report)
    }
    return [...byStudent.values()]
  })
}

export function removeClassReport(studentId:string) {
  return updateReports(reports=>reports.filter(report=>report.studentId!==studentId))
}

export function newestReportsFirst(reports:ClassReport[]) {
  return [...reports].sort((a,b)=>b.exportedAt-a.exportedAt)
}
