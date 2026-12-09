import { shuffle, normalise } from './language'
import type { Locale, Skill } from './storage'
import type { Entry } from './data/vocabulary'
import { grammar, type Grammar } from './data/grammar'
import type { Lesson } from './data/courses'
import { wordsForLesson } from './curriculum'
import { reading, sentenceCorrections } from './data/reading'

export type Question = {
  id:string; skill:Skill; prompt:string; promptLocale?:Locale; explanation:string; answer:string; audio?:string; stem?:string;
  options?:string[]; accepted?:string[]; order?:string[]; reveal?:string; exactCase?:boolean; explanationDE?:string; requireCase?:boolean
}
export type Mode='mixed'|'vocab'|'listen'|'dictation'|'writing'|'grammar'|'order'|'articles'|'reading'|'correction'
export const modes:Record<Mode,string>={mixed:'Misto',vocab:'Vocabulário',listen:'Compreensão oral',dictation:'Ditado',writing:'Tradução escrita',grammar:'Gramática',order:'Ordem das palavras',articles:'Artigos',reading:'Leitura de textos breves',correction:'Correção de frases'}
const variants:Record<string,string[]> = {
  'Wie spät ist es?':['Wie viel Uhr ist es?'],
  'Ich heiße Tatiana.':['Mein Name ist Tatiana.'],
  'Was kostet das?':['Wie viel kostet das?'],
  'Kann ich mit Karte zahlen?':['Kann ich mit Karte bezahlen?','Kann ich per Karte zahlen?'],
  'Haben Sie eine Reservierung?':['Haben Sie reserviert?'],
  'Ich möchte ein Zimmer reservieren.':['Ich möchte ein Zimmer buchen.','Ich würde gern ein Zimmer reservieren.','Ich würde gerne ein Zimmer reservieren.','Ich würde gern ein Zimmer buchen.','Ich würde gerne ein Zimmer buchen.'],
  'Können Sie das bitte wiederholen?':['Könnten Sie das bitte wiederholen?','Können Sie das noch einmal sagen?'],
  'Wie lautet Ihre E-Mail-Adresse?':['Wie ist Ihre E-Mail-Adresse?'],
  'Mir geht es gut.':['Es geht mir gut.','Mir geht’s gut.','Mir gehts gut.'],
  'Wo ist der Bahnhof?':['Wo befindet sich der Bahnhof?','Wo ist der Bahnhof, bitte?'],
}

export function grammarQuestion(rule:Grammar):Question {
  return {id:rule.id,skill:'gramática',prompt:'Completa a frase.',stem:rule.gap,options:shuffle(rule.options),answer:rule.answer,explanation:rule.explanation,audio:undefined,reveal:rule.example}
}

export function entryQuestion(entry:Entry,pool:Entry[],mode:Mode):Question {
  const {id,de,pt,note,example}=entry
  const options=()=>shuffle([pt,...shuffle([...new Set(pool.map(item=>item.pt).filter(text=>text!==pt))]).slice(0,3)])
  const explanation=note?.trim()||`«${de}» significa «${pt}».`
  const explanationDE=`„${de}“ bedeutet auf Portugiesisch „${pt}“.`
  if(mode==='articles'&&entry.article) {
    const noun=de.slice(4)
    const gender={der:'Maskulinum',die:'Femininum',das:'Neutrum'}[entry.article]
    const sharedForm=pool.some(other=>other.article&&other.article!==entry.article&&other.de.slice(4)===noun)
    const stem=sharedForm?`${noun} (${gender})`:noun
    return {id,skill:'gramática',prompt:'Escolhe o artigo no nominativo.',stem,options:['der','die','das'],answer:entry.article,explanation:example?`Aprende o substantivo com o artigo. ${example}`:`No nominativo, a forma completa é «${de}».`,explanationDE:`Im Nominativ lautet die vollständige Form „${de}“.`,reveal:de}
  }
  if(mode==='order'&&de.trim().split(/\s+/).length>=4) {
    return {id,skill:'gramática',prompt:'Ouve a frase e ordena as palavras como as ouviste.',stem:pt,audio:de,order:shuffle(de.split(' ')),answer:de,explanation:'O áudio dá a ordem das palavras que deves reproduzir. Repara onde aparece o verbo conjugado.',explanationDE:'Bilde den Satz so nach, wie du ihn gehört hast. Achte auf die Position des finiten Verbs.',reveal:de}
  }
  if(mode==='listen') return {id,skill:'compreensão oral',prompt:'Ouve e escolhe o significado.',options:options(),answer:pt,audio:de,explanation,explanationDE,reveal:de}
  if(mode==='dictation') return {id,skill:'compreensão oral',prompt:'Ouve e escreve em alemão.',answer:de,explanation,explanationDE,audio:de,reveal:de,exactCase:true}
  if(mode==='writing') return {id,skill:'escrita',prompt:'Traduz para alemão. Usa o artigo quando indicado.',stem:pt,answer:de,accepted:variants[de],explanation,explanationDE,reveal:de,exactCase:true}
  return {id,skill:'vocabulário',prompt:'Qual é o significado?',stem:de,options:options(),answer:pt,explanation,explanationDE,reveal:de}
}

function isAcceptable(q:Question,actual:string) {
  const texts=[q.answer,...(q.accepted??[])]
  return texts.some(text=>normalise(text)===normalise(actual))
}
export function checkAnswer(q:Question,actual:string) {
  const correct = isAcceptable(q,actual)
  let note=''
  if(correct&&q.exactCase) {
    const ref=[q.answer,...(q.accepted??[])].find(value=>normalise(value)===normalise(actual))
    const strip=(value:string)=>value.replace(/[.,!?;:„“"'’¡¿]/g,'').trim().normalize('NFC').replace(/\s+/g,' ')
    if(ref&&strip(actual)!==strip(ref)) {
      note='Revê as maiúsculas na resposta modelo. Os substantivos alemães escrevem-se com inicial maiúscula.'
      if(q.requireCase)return {correct:false,note}
    }
  }
  return {correct,note}
}

export function buildQuestions(lessons:Lesson[],mode:Mode,n:number,preferred:Entry[]=[]):Question[] {
  const rawPool = lessons.flatMap(lesson=>wordsForLesson(lesson)).filter(entry=>entry.topic!=='alfabeto')
  const pool = [...new Map(rawPool.map(item=>[item.id,item])).values()]
  const chapters=lessons.flatMap(lesson=>{
    if(lesson.track==='a1') return [Number(lesson.id.split('-')[1])]
    const related:Record<string,number[]>={t1:[1],t2:[1,2],t3:[7],t4:[1],t5:[2,3],t6:[4],t7:[4],t8:[6],t9:[12],t10:[4],t11:[1],t12:[7],h1:[1,5,7],h2:[5,6],h3:[4,7],h4:[7,8],h5:[5,11],h6:[7,11,12]}
    return related[lesson.id]??[]
  })
  const rules=shuffle(grammar.filter(rule=>chapters.includes(rule.chapter)))
  const textQuestions=shuffle(reading.filter(item=>chapters.includes(item.chapter))).map(({question})=>({...question,options:shuffle(question.options)}))
  const corrections=shuffle(sentenceCorrections.filter(item=>chapters.includes(item.chapter))).map(item=>item.question)
  if(mode==='reading')return textQuestions.slice(0,n)
  if(mode==='correction')return corrections.slice(0,n)
  if (mode==='grammar') return rules.slice(0,n).map(grammarQuestion)
  const candidates=pool.filter(item=>mode==='articles'?item.article:mode==='order'?item.de.split(' ').length>=4:true)
  const allowed=new Set(candidates.map(item=>item.id))
  const order=[...new Map([...preferred.filter(e=>allowed.has(e.id)),...shuffle(candidates)].map(entry=>[entry.id,entry])).values()]
  const selected:Question[]=[]
  const rotation:Mode[]=['listen','vocab','writing','dictation']
  for (const [i,entry] of order.entries()) {
    if(selected.length>=n) break
    selected.push(entryQuestion(entry,pool,mode==='mixed'?rotation[i%rotation.length]:mode))
    if(mode==='mixed'&&i%4===2&&rules.length&&selected.length<n) selected.push(grammarQuestion(rules.shift()!))
    if(mode==='mixed'&&i%5===3&&textQuestions.length&&selected.length<n) selected.push(textQuestions.shift()!)
    if(mode==='mixed'&&i%7===5&&corrections.length&&selected.length<n) selected.push(corrections.shift()!)
  }
  return selected
}
