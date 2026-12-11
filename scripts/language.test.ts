import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY, MINUTE, dateDE, numberChunks, numberDE, ordinalDE, timeDE } from '../src/language'
import { freshProgress, keyFor, parseProgress, progressLabel, updatePractice } from '../src/storage'
import { buildQuestions, checkAnswer, entryQuestion } from '../src/questions'
import { lessons } from '../src/data/courses'
import { countries, countryOrigin, states } from '../src/data/geography'
import { byId, notesFor, vocabulary, wordsForLesson } from '../src/curriculum'
import { a2ExtraPractice, a2Questions, a2Units } from '../src/data/a2'
import { everydayTasks } from '../src/data/everyday'
import { audioKey } from '../src/audio-key'
import { pronunciationModels } from '../src/data/pronunciation-models'
import audioIndex from '../public/audio/index.json'
import { videos } from '../src/data/sources'
import inventory from '../src/data/inventory.json'

test('cardinais, ordinais e palavras irregulares',()=>{
  assert.equal(new Set(Array.from({length:201},(_,i)=>numberDE(i))).size,201)
  for(const [number,word] of [[0,'null'],[16,'sechzehn'],[17,'siebzehn'],[21,'einundzwanzig'],[30,'dreißig'],[60,'sechzig'],[70,'siebzig'],[101,'einhunderteins'],[101000,'einhunderteintausend'],[1_000_000,'eine Million']] as const) assert.equal(numberDE(number),word)
  for(const value of [-1,0.5,NaN,Infinity,1_000_001])assert.throws(()=>numberDE(value),RangeError)
  assert.equal(ordinalDE(3),'dritte')
  assert.equal(ordinalDE(8),'achte')
  assert.equal(dateDE(21,2),'am einundzwanzigsten März')
  for(const n of [101_000,201_023,921_993,1_011,581_007])assert.equal(numberChunks(n).join(''),numberDE(n))
})
test('formas formais e informais das horas',()=>{
  assert.equal(timeDE(9,0),'neun Uhr')
  assert.equal(timeDE(1,0),'ein Uhr')
  assert.equal(timeDE(8,30,true),'halb neun')
  assert.equal(timeDE(8,45,true),'Viertel vor neun')
  assert.equal(timeDE(9,15,true),'Viertel nach neun')
  assert.equal(timeDE(8,55,true),'fünf vor neun')
  assert.equal(timeDE(9,10,true),'zehn nach neun')
  assert.equal(timeDE(23,45,true),'Viertel vor zwölf')
  assert.equal(timeDE(17,5),'siebzehn Uhr fünf')
})
test('respostas abertas, variantes e correção de maiúsculas',()=>{
  const prompt=entryQuestion(byId.get('ich heiße tatiana.')!,vocabulary,'writing')
  assert.deepEqual(checkAnswer(prompt,'Mein Name ist Tatiana!'),{correct:true,note:''})
  assert.match(checkAnswer(prompt,'mein Name ist tatiana!').note,/maiúsculas/)
  assert.equal(checkAnswer(prompt,'Ich hause Tatiana.').correct,false)
  const articles=entryQuestion(byId.get('das buch')!,vocabulary,'articles')
  assert.equal(checkAnswer(articles,'das').correct,true)
  assert.equal(checkAnswer(articles,'der').correct,false)
})

test('o vocabulário e as pistas distinguem os artigos e as flexões',()=>{
  assert.equal(byId.get('der rat')?.plural,'—')
  assert.equal(byId.get('der ratschlag')?.plural,'Ratschläge')
  const male=entryQuestion(byId.get('der deutsche')!,vocabulary,'articles')
  const female=entryQuestion(byId.get('die deutsche')!,vocabulary,'articles')
  assert.equal(male.stem,'Deutsche (Maskulinum)')
  assert.equal(female.stem,'Deutsche (Femininum)')
  assert.equal(countryOrigin('Schweiz'),'der Schweiz')
  assert.equal(countryOrigin('Niederlande'),'den Niederlanden')
  assert.equal(countryOrigin('Turquia'),'der Türkei')
  assert.equal(byId.get('der bus')?.ipa,'bʊs')
  assert(notesFor('hallo!')?.pages.length)
})

test('a escuta de «Como estás?» usa expressões sobre como alguém se sente',()=>{
  const lesson=lessons.find(item=>item.id==='a1-2')!
  const expressions=wordsForLesson(lesson)
  const questions=buildQuestions([lesson],'listen',30)
  assert.equal(questions.length,12)
  assert(questions.some(question=>question.audio==='Wie geht es dir?'))
  assert(questions.some(question=>question.audio==='Wie geht es Ihnen?'))
  for(const question of questions){
    assert(question.audio&&audioIndex.includes(audioKey(question.audio)))
    assert(question.options?.every(option=>expressions.some(expression=>expression.pt===option)))
  }
})

test('a pergunta A2 aceita orações causais com weil e da',()=>{
  const unit=a2Units.find(item=>item.id==='a2-gesundheit')!
  const question=a2Questions(unit)[2]
  assert(checkAnswer(question,'weil mein Rücken wehtut').correct)
  assert(checkAnswer(question,'da mein Rücken wehtut').correct)
  assert.equal(checkAnswer(question,'weil wehtut mein Rücken').correct,false)
})

test('os novos exercícios pertencem a aulas existentes e têm soluções e áudio local',()=>{
  const lessonIds=new Set([...lessons.map(lesson=>lesson.id),...a2Units.map(unit=>unit.id)])
  for(const [id,task] of Object.entries(everydayTasks)){
    assert(lessonIds.has(id))
    assert(task?.model&&task.review.every(Boolean))
    if(task.kind==='form')assert(task.fields.every(field=>task.model.includes(field.answer)))
  }
  for(const [id,question] of Object.entries(a2ExtraPractice)){
    assert(a2Units.some(unit=>unit.id===id))
    assert(question?.explanation&&question.explanationDE)
    assert.equal(question.options?.filter(option=>option===question.answer).length,1)
    if(question.audio)assert(audioIndex.includes(audioKey(question.audio)))
  }
})
test('os nove grupos de pronúncia têm ficheiros para todos os exemplos',()=>{
  const groups=Object.values(pronunciationModels)
  const words=new Set(groups.flatMap(group=>group.map(example=>example.word)))
  const keys=[...words].map(word=>audioKey(word))
  assert.equal(groups.length,9)
  assert.equal(new Set(keys).size,words.size)
  assert(keys.every(key=>audioIndex.includes(key)))
})

test('agendamento independente por competência e ficheiro de exportação válido',()=>{
  const now=150_000_000
  let state=updatePractice(freshProgress(),'einundzwanzig','escrita',true,'21',undefined,now)
  const writing=state.practice[keyFor('einundzwanzig','escrita')]
  assert.equal(writing.next,now+DAY)
  state=updatePractice(state,'einundzwanzig','compreensão oral',false,'21','einundzwanzig',now)
  assert.equal(state.practice[keyFor('einundzwanzig','compreensão oral')].next,now+10*MINUTE)
  assert.equal(state.practice[keyFor('einundzwanzig','escrita')].streak,1)
  assert.equal(progressLabel(Object.values(state.practice),now),'Precisa de revisão')
  assert.deepEqual(parseProgress(JSON.parse(JSON.stringify(state))),state)
  assert.throws(()=>parseProgress({...state,lessons:[123]}))
})
test('inventário, módulos, países, vídeos e dados de questionários',()=>{
  assert.deepEqual(inventory.map(p=>p.page),Array.from({length:256},(_,i)=>i+1))
  assert.equal(lessons.filter(l=>l.track==='a1').length,12)
  assert.equal(lessons.filter(l=>l.track==='teacher').length,12)
  assert.equal(new Set(videos.map(v=>v.id)).size,14)
  assert.equal(videos.filter(v=>v.available).length,13)
  assert.equal(states.length,16)
  assert.equal(countries.slice(0,20).length,20)
  assert(vocabulary.every(e=>e.de.trim()&&e.pt.trim()))
  assert.equal(new Set(vocabulary.map(entry=>entry.id)).size,vocabulary.length)
  for(const lesson of lessons){
    assert(wordsForLesson(lesson).length>=6,lesson.id)
    const questions=buildQuestions([lesson],'mixed',8)
    assert(questions.length>=6,lesson.id)
    for(const question of questions)if(question.options){
      assert.equal(question.options.filter(option=>option===question.answer).length,1)
    }
  }
})
