import { test } from 'node:test'
import assert from 'node:assert/strict'
import { challengeThemes, dailyChallenge } from '../src/data/challenges'
import { checkAnswer } from '../src/questions'
import { initialProfiles } from '../src/profiles'
import { dateKey, freshProgress, goalValue, parseProgress, updatePractice } from '../src/storage'

test('a turma tem 16 identificadores e perfis distintos',()=>{
  assert.equal(initialProfiles.length,16)
  assert.equal(new Set(initialProfiles.map(person=>person.id)).size,16)
  assert.equal(initialProfiles.find(person=>person.teacher)?.name,'Professora Ana Bela')
})

test('metas semanais contam a partir de segunda-feira e excluem autoavaliações de pronúncia',()=>{
  const monday=new Date(2026,11,7,10)
  const sunday=new Date(2026,11,6,10)
  let state=freshProgress()
  state=updatePractice(state,'1','gramática',true,'1',undefined,+sunday)
  state=updatePractice(state,'2','vocabulário',true,'2',undefined,+monday)
  state=updatePractice(state,'3','pronúncia',true,'3',undefined,+monday)
  state=updatePractice(state,'4','vocabulário',false,'4','Antwort',+monday,{pt:'Explicação',de:'Erklärung'})
  assert.equal(goalValue(state,'answers',monday),1)
  assert.equal(goalValue(state,'days',monday),1)
  assert.equal(state.dailyCorrect?.[dateKey(sunday)],1)
  assert.deepEqual(parseProgress({...state,goal:{kind:'answers',target:8,title:''}}).goal,{kind:'answers',target:8,title:''})
  assert.throws(()=>parseProgress({...state,goal:{kind:'days',target:8,title:''}}))
})

test('desafios em alemão têm correções, opções únicas e uma ronda partilhada por dia',()=>{
  const tasks=challengeThemes.flatMap(theme=>theme.tasks)
  assert.equal(tasks.length,20)
  assert.equal(new Set(tasks.map(task=>task.id)).size,tasks.length)
  for(const task of tasks){
    assert(task.explanation&&task.explanationDE)
    if(task.options)assert.equal(task.options.filter(option=>option===task.answer).length,1)
  }
  const spelling=tasks.find(task=>task.id==='klasse-hotel-key')!
  assert.equal(checkAnswer(spelling,'hier ist ihr zimmerschlüssel.').correct,false)
  assert.equal(checkAnswer(spelling,'Hier ist Ihr Zimmerschlüssel').correct,true)
  const morning=new Date(2026,11,9,10),evening=new Date(2026,11,9,20)
  const round=dailyChallenge(morning)
  assert.equal(round.tasks.length,4)
  assert.deepEqual(round,dailyChallenge(evening))
  assert.notDeepEqual(round,dailyChallenge(new Date(2026,11,10,10)))
})
