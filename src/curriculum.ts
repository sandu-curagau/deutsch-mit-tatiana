import { coreVocabulary, makeEntry, type Entry } from './data/vocabulary'
import { geographyVocabulary } from './data/geography'
import { alphabetVocabulary } from './data/phonetics'
import { lessons, type Lesson } from './data/courses'
import { numberDE } from './language'
import { manualVocabulary } from './data/manual-vocabulary'
import wordNotes from './data/word-notes.json'

export type Source = {file:string; page:string; kind:'ficha'|'manual'|'complementar'}
const worksheets: Record<string,Source> = {
  aula:{file:'2KURSS_1.PDF',page:'1',kind:'ficha'},
  horas:{file:'2KURSS_1.PDF',page:'1',kind:'ficha'},
  dias:{file:'3DIEMO_1.PDF',page:'1',kind:'ficha'},
  meses:{file:'3DIEMO_1.PDF',page:'1',kind:'ficha'},
  estações:{file:'3DIEMO_1.PDF',page:'2',kind:'ficha'},
  tempo:{file:'3DIEMO_1.PDF',page:'2',kind:'ficha'},
  dia:{file:'3DIEMO_1.PDF',page:'2',kind:'ficha'},
  países:{file:'4LNDER_1.PDF',page:'1',kind:'ficha'},
  geografia:{file:'1DEUTS_1.PDF',page:'1',kind:'ficha'},
}

const counts = Array.from({length:201},(_,i)=>makeEntry('números',`${numberDE(i)}|${i}`))
const phrases = [...coreVocabulary,...geographyVocabulary,...alphabetVocabulary,...manualVocabulary,...counts]
export const byId = new Map<string,Entry>()
const relatedTopics = new Map<string,Set<string>>()
for (const item of phrases) {
  const prev = byId.get(item.id)
  if(!prev) byId.set(item.id,item)
  const topics = relatedTopics.get(item.id) ?? new Set<string>()
  topics.add(item.topic)
  relatedTopics.set(item.id,topics)
}
export const vocabulary=[...byId.values()]
export const notesFor=(id:string)=> (wordNotes as Record<string,{ipa?:string; pages?:number[]}>)[id]
const extensionSources = new Map<string,Source[]>()
export async function loadExtension() {
  const response=await fetch(import.meta.env.BASE_URL+'conteudo-local.json')
  if(!response.ok) return
  const content=await response.json()
  if(content.schema!==1||!Array.isArray(content.entries)) return
  for(const item of content.entries){
    if(!item||!['de','pt','topic'].every(field=>typeof item[field]==='string'&&item[field].trim()&&item[field].length<=500))continue
    const id=item.de.trim().normalize('NFC').toLocaleLowerCase('de-DE')
    const entry:Entry={id,de:item.de.trim(),pt:item.pt.trim(),topic:item.topic.trim(),wordClass:typeof item.wordClass==='string'?item.wordClass:'expressão'}
    if(['der','die','das'].includes(item.article)&&entry.de.startsWith(item.article+' '))entry.article=item.article
    for (const field of ['ipa','hint','plural','example','examplePt','note'] as const) {
      if(typeof item[field]==='string'&&item[field].length<=500)entry[field]=item[field]
    }
    if(!byId.has(id)){byId.set(id,entry);vocabulary.push(entry)}
    const topics=relatedTopics.get(id)??new Set<string>()
    topics.add(entry.topic)
    relatedTopics.set(id,topics)
    if(Array.isArray(item.sources)){
      const current=extensionSources.get(id)??[]
      for (const ref of item.sources) {
        if(ref&&typeof ref.file==='string'&&typeof ref.page==='string'&&['ficha','manual','complementar'].includes(ref.kind)&&!current.some(old=>old.file===ref.file&&old.page===ref.page))current.push(ref)
      }
      extensionSources.set(id,current)
    }
  }
}
export const entriesFor=(clusters:string[])=>vocabulary.filter(item=>clusters.some(cluster=>relatedTopics.get(item.id)?.has(cluster)))
export function sourcesFor(item:Entry):Source[] {
  const topics=[...(relatedTopics.get(item.id)??[item.topic])]
  const worksheetRefs=topics.flatMap(topic=>worksheets[topic]?[worksheets[topic]]:[])
  if(item.de==='das Eis') worksheetRefs.push(worksheets.tempo)
  return [
    ...(extensionSources.get(item.id)??[]),
    ...worksheetRefs.filter((source,index)=>worksheetRefs.indexOf(source)===index),
    ...lessons.filter(lesson=>lesson.track==='a1'&&lesson.clusters.some(cluster=>topics.includes(cluster))).map(lesson=>({file:'Berliner Platz 1 NEU',page:lesson.pages?.split(' / ')[0]??'',kind:'manual' as const})),
    ...((lessons.some(lesson=>lesson.track==='hotel'&&lesson.clusters.some(cluster=>topics.includes(cluster)))&&item.topic!=='orientação')?[{file:'Hotelaria',page:'criação original',kind:'complementar' as const}]:[]),
  ]
}
export const wordsForLesson=(lesson:Lesson)=>entriesFor(lesson.clusters)
export const lessonPhrases = (lesson:Lesson) => wordsForLesson(lesson).flatMap(entry=>[entry.de,...(entry.example?[entry.example]:[])])
export const dailyWords=['Hallo!','Bitte!','Guten Morgen!','Vielen Dank!','Entschuldigung!','Auf Wiedersehen!','Bis morgen!','Freut mich!','Guten Tag!','Guten Abend!','Bis später!']
export const motto='Schritt für Schritt.'
