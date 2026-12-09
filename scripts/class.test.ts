import { test } from 'node:test'
import assert from 'node:assert/strict'
import { challengeThemes, dailyChallenge } from '../src/data/challenges'
import { checkAnswer } from '../src/questions'
import { profileIdPattern, type Profile } from '../src/profiles'
import { dateKey, freshProgress, goalValue, parseProgress, updatePractice } from '../src/storage'
import { assignmentActivity, assignmentFromToken, assignmentQuestions, assignmentToken, classReport, newestReportsFirst, parseClassReport, type Assignment, type ClassReport } from '../src/classroom'
import { matchRosterReports, rosterStatus, updateRosterNames, type TeacherRoster } from '../src/teacher-roster'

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

test('a lista da turma segue o ID, distingue homónimos e compara a data dos resumos',()=>{
  const report:ClassReport={v:1,studentId:'tatiana',studentName:'Tatiana',exportedAt:+new Date(2026,11,9,12),
    a1:0,a2:0,lessons:0,minutes:0,daysThisWeek:0,scores:{},assignments:{}}
  const base:TeacherRoster={students:[{id:crypto.randomUUID(),name:'Tatiana'},{id:crypto.randomUUID(),name:'Ana B.'}],since:''}
  const other={...report,studentId:'ana1',studentName:'Ana B.',exportedAt:+new Date(2026,11,10,12)}
  const duplicate={...other,studentId:'ana2'}
  const linked=matchRosterReports(base,[report,other,duplicate])
  assert.equal(linked.students[0].reportId,'tatiana')
  assert.equal(linked.students[1].reportId,undefined)
  assert.deepEqual(rosterStatus(linked,[report,other,duplicate]).map(item=>item.status),['received','review'])
  const renamed={...report,studentName:'Tati'}
  assert.equal(rosterStatus({...linked,since:'2026-12-10'},[renamed])[0].status,'outdated')
  assert.equal(rosterStatus(linked,[renamed])[0].status,'received')
  assert.equal(updateRosterNames(linked,['Tatiana ','Ana B.']).students[0].reportId,'tatiana')
  assert.deepEqual(newestReportsFirst([renamed,other]).map(item=>item.studentId),['ana1','tatiana'])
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
  const {studentAvatar,...oldReport}=report
  assert.deepEqual(parseClassReport({...oldReport,studentId:'ana-borges'}),{...oldReport,studentId:'ana-borges'})
  assert.equal(parseClassReport({...report,studentId:'__proto__'}),null)
  assert.equal(parseClassReport({...report,assignments:{[id]:{correct:4,total:3}}}),null)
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
