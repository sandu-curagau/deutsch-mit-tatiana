import { test } from 'node:test'
import assert from 'node:assert/strict'
import { challengeThemes, dailyChallenge } from '../src/data/challenges'
import { checkAnswer } from '../src/questions'
import { profileIdPattern, type Profile } from '../src/profiles'
import { dateKey, freshProgress, goalValue, parseProgress, updatePractice } from '../src/storage'
import { assignmentActivity, assignmentFromToken, assignmentQuestions, assignmentToken, classReport, newestReportsFirst, parseClassReport, type Assignment, type ClassReport } from '../src/classroom'

test('desafios da professora viajam no link e preservam caracteres alemães e portugueses',()=>{
  const id='6f8b263d-4362-46ee-bdf8-cbaf502d7cf1'
  const custom:Assignment={v:1,id,title:'Na estação · Am Bahnhof',due:'2026-12-15',questions:[
    {prompt:'Wo ist der Bahnhof?',correct:'Gleich um die Ecke.',wrong1:'Um zwölf Uhr.',wrong2:'Zwei Stück.',why:'A pergunta «Wo?» é sobre o lugar.'},
  ]}
  const token=assignmentToken(custom)
  assert.match(token,/^[A-Za-z0-9_-]+$/)
  const decoded=assignmentFromToken(token)
  assert.deepEqual(decoded,custom)
  assert.equal(assignmentQuestions(decoded!)[0].answer,'Gleich um die Ecke.')
  const portuguese:Assignment={...custom,questions:[{...custom.questions![0],prompt:'Onde fica a estação?',promptLocale:'pt'}]}
  assert.deepEqual(assignmentFromToken(assignmentToken(portuguese)),portuguese)
  assert.equal(assignmentQuestions(portuguese)[0].promptLocale,'pt')
  assert.equal(assignmentFromToken(assignmentToken({...custom,due:'2026-02-31'})),null)
  assert.equal(assignmentFromToken(assignmentToken({...custom,questions:[{...custom.questions![0],wrong1:'gleich um die Ecke'}]})),null)
  assert.equal(assignmentFromToken(token+'%'),null)
})

test('os resumos aparecem por data, mesmo quando os alunos têm o mesmo nome',()=>{
  const report:ClassReport={v:1,studentId:'tatiana',studentName:'Tatiana',exportedAt:+new Date(2026,11,9,12),
    a1:0,a2:0,lessons:0,minutes:0,daysThisWeek:0,scores:{},assignments:{}}
  const other={...report,studentId:'tatiana-2',exportedAt:+new Date(2026,11,10,12)}
  assert.deepEqual(newestReportsFirst([report,other]).map(item=>item.studentId),['tatiana-2','tatiana'])
})

test('resumos transportam contagens e entregas e validam a identidade do perfil',()=>{
  const id='6f8b263d-4362-46ee-bdf8-cbaf502d7cf1'
  const profile:Profile={id:crypto.randomUUID(),name:'Ana Borges',avatar:'capybara-orange',teacher:false}
  const progress=updatePractice({...freshProgress(),lessons:['a2-termin']},'x','gramática',true,'label')
  progress.history=[{id:'one',title:'Desafio',date:Date.now(),activity:assignmentActivity(id),correct:1,total:2,corrections:[]}]
  const report=classReport(profile,progress)
  assert.deepEqual(parseClassReport(JSON.parse(JSON.stringify(report))),report)
  assert.deepEqual(report.assignments[id],{correct:1,total:2})
  assert.equal(report.a2,1)
  assert.match(report.studentId,profileIdPattern)
  assert.equal(report.studentName,'Ana Borges')
  assert.equal(report.studentAvatar,'capybara-orange')
  const {studentAvatar,activityHistory,completedUnits,...oldReport}=report
  assert.deepEqual(parseClassReport({...oldReport,studentId:'ana-borges'}),{...oldReport,studentId:'ana-borges'})
  assert.equal(parseClassReport({...report,studentId:'__proto__'}),null)
  assert.equal(parseClassReport({...report,assignments:{[id]:{correct:4,total:3}}}),null)
})

test('a ficha inclui todas as tentativas dos desafios, correções antigas e resultados A1/A2',()=>{
  const profile:Profile={id:crypto.randomUUID(),name:'Tatiana',avatar:'capybara-orange',teacher:false}
  const activity=assignmentActivity('6f8b263d-4362-46ee-bdf8-cbaf502d7cf1')
  const wrong={prompt:'Onde fica a estação?',answer:'Um zwölf Uhr.',expected:'Gleich um die Ecke.',explanation:'«Wo?» pergunta pelo lugar.'}
  const base={title:'Na estação',date:Date.now(),activity,total:1,correct:0,corrections:[wrong]}
  const progress=freshProgress()
  progress.lessons=['a2-termin']
  progress.history=[
    {...base,id:'retry',answers:[{...wrong,correct:false,promptLocale:'pt'}]},
    {...base,id:'right',correct:1,corrections:[],answers:[{...wrong,answer:wrong.expected,correct:true,promptLocale:'pt'}]},
    {...base,id:'older'},
    {...base,id:'listening',activity:'hotel'},
    {...base,id:'a2',activity:'a2-review'},
    {...base,id:'private',activity:undefined},
  ]
  const report=classReport(profile,parseProgress(progress))
  assert.deepEqual(Object.values(report.assignments),[{correct:1,total:1}])
  assert.deepEqual(report.activityHistory?.map(item=>item.id),['retry','right','older','listening','a2'])
  assert.deepEqual(report.activityHistory?.[2].legacyErrors,[{...wrong,correct:false}])
  assert.equal(report.activityHistory?.[3].answers,undefined)
  assert.deepEqual(report.completedUnits,['a2-termin'])
  assert.deepEqual(parseClassReport(JSON.parse(JSON.stringify(report))),report)
  const [first,...rest]=report.activityHistory!
  assert.equal(parseClassReport({...report,activityHistory:[{...first,correct:1},...rest]}),null)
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
