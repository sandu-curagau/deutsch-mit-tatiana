import { useEffect, useRef, useState } from 'react'
import { BookOpen, ClipboardList, LayoutList, Trash2 } from 'lucide-react'
import { Avatar, avatarFor } from './avatars'
import { assignmentId, siteActivity, type ClassAttempt, type ClassReport, type ClassResult, type SavedAssignment } from './classroom'
import { Bar, PageHeader, Tag } from './components'
import { a2Units } from './data/a2'
import { lessons } from './data/courses'
import { localeTag, useLocale, useT } from './i18n'

const a1Units=lessons.filter(lesson=>lesson.track==='a1')

function groupAttempts(attempts:ClassAttempt[],keyFor:(attempt:ClassAttempt)=>string) {
  const grouped=new Map<string,ClassAttempt[]>()
  for(const attempt of attempts){
    const key=keyFor(attempt)
    const group=grouped.get(key)
    if(group)group.push(attempt)
    else grouped.set(key,[attempt])
  }
  return grouped
}

function ReportDate({date}:{date:number}) {
  const locale=useLocale()
  return <time dateTime={new Date(date).toISOString()}>
    {new Date(date).toLocaleString(localeTag(locale),{dateStyle:'short',timeStyle:'short'})}
  </time>
}

function Score({result}:{result:ClassResult}) {
  return <Tag tone={result.correct===result.total?'green':'blue'}>{result.correct}/{result.total} · {Math.round(result.correct/result.total*100)}%</Tag>
}

export function StudentReport({report,tracked,assignments,onRemove}:{
  report:ClassReport;tracked:string;assignments:SavedAssignment[];onRemove:()=>Promise<boolean>
}) {
  const t=useT()
  const [view,setView]=useState<'overview'|'assigned'|'site'>('overview')
  const history=[...(report.activityHistory??[])].sort((a,b)=>b.date-a.date)
  const assigned=history.filter(item=>assignmentId(item.activity))
  const site=history.filter(item=>siteActivity(item.activity))
  return <div className="student-page">
    <PageHeader back="sala-professora" title={report.studentName}
      description={t('Ficha de progresso individual','Individueller Lernbericht')}
      action={<Avatar id={avatarFor(report.studentAvatar).id} className="avatar-current"/>}/>
    <div className="student-report-meta">
      <span>{t('Resumo de','Stand des Berichts')} <ReportDate date={report.exportedAt}/></span>
      <span>{t('ID do perfil','Profil-ID')} · {report.studentId}</span>
    </div>
    <div className="classroom-nav" role="group" aria-label={t('Secções da ficha','Abschnitte des Lernberichts')}>
      <button className={'button '+(view==='overview'?'primary':'outline')} aria-pressed={view==='overview'} onClick={()=>setView('overview')}>
        <LayoutList size={17}/> {t('Visão geral','Übersicht')}
      </button>
      <button className={'button '+(view==='assigned'?'primary':'outline')} aria-pressed={view==='assigned'} onClick={()=>setView('assigned')}>
        <ClipboardList size={17}/> {t('Desafios da professora','Aufgaben der Lehrkraft')}
      </button>
      <button className={'button '+(view==='site'?'primary':'outline')} aria-pressed={view==='site'} onClick={()=>setView('site')}>
        <BookOpen size={17}/> {t('Atividades A1 e A2','Übungen auf A1 und A2')}
      </button>
    </div>
    {view==='overview'&&<StudentOverview report={report} assigned={assigned.length} site={site.length} onRemove={onRemove}/>}
    {view==='assigned'&&<AssignedHistory report={report} attempts={assigned} tracked={tracked} assignments={assignments}/>}
    {view==='site'&&<SiteHistory report={report} attempts={site}/>}
  </div>
}

function StudentOverview({report,assigned,site,onRemove}:{
  report:ClassReport;assigned:number;site:number;onRemove:()=>Promise<boolean>
}) {
  const t=useT()
  const kinds={days:t('dias nesta semana','Lerntage in dieser Woche'),answers:t('respostas certas nesta semana','richtige Antworten in dieser Woche'),lessons:t('aulas no total','Lektionen insgesamt')}
  const scores=Object.entries(report.scores).filter(([skill,score])=>skill!=='pronúncia'&&score.total>0)
  return <>
    <div className="classroom-stats">
      <div className="panel"><BookOpen size={21}/><span><b>{report.lessons}</b><small>{t('Aulas concluídas','Abgeschlossene Lektionen')}</small></span></div>
      <div className="panel"><ClipboardList size={21}/><span><b>{Object.keys(report.assignments).length}</b><small>{t('Desafios da professora respondidos','Bearbeitete Aufgaben der Lehrkraft')}</small></span></div>
      <div className="panel"><LayoutList size={21}/><span><b>{report.minutes}</b><small>{t('Minutos de prática','Minuten Übungszeit')}</small></span></div>
    </div>
    <div className="classroom-columns">
      <section className="panel standard-panel">
        <h2>{t('Progresso no curso','Fortschritt im Kurs')}</h2>
        <div className="student-metric"><strong>A1</strong><span>{report.a1}/{a1Units.length}</span><Bar value={report.a1/a1Units.length*100} label="A1"/></div>
        <div className="student-metric"><strong>A2</strong><span>{report.a2}/{a2Units.length}</span><Bar value={report.a2/a2Units.length*100} label="A2"/></div>
        {report.goal&&<p>{t('Meta','Lernziel')} · {report.goal.value}/{report.goal.target} {kinds[report.goal.kind]}</p>}
        <p>{t(`${report.daysThisWeek} dias de estudo esta semana`,`${report.daysThisWeek} Lerntage in dieser Woche`)}</p>
        {report.activityHistory&&<p>{t(`${assigned} tentativas em desafios da professora · ${site} em atividades da aplicação`,
          `${assigned} Versuche bei Aufgaben der Lehrkraft · ${site} bei Übungen in der App`)}</p>}
      </section>
      <section className="panel standard-panel">
        <h2>{t('Desempenho por competência','Ergebnisse nach Kompetenz')}</h2>
        {scores.length?scores.map(([skill,score])=><div key={skill} className="student-metric">
          <strong>{t(skill)}</strong><span>{score.correct}/{score.total} {t('certas','richtig')}</span>
          <Bar value={score.correct/score.total*100} label={t(skill)}/>
        </div>):<p>{t('O resumo ainda não tem resultados de prática.','Der Bericht enthält noch keine Übungsergebnisse.')}</p>}
      </section>
    </div>
    <RemoveReport report={report} onRemove={onRemove}/>
  </>
}

function RemoveReport({report,onRemove}:{report:ClassReport;onRemove:()=>Promise<boolean>}) {
  const t=useT()
  const [confirming,setConfirming]=useState(false)
  const [busy,setBusy]=useState(false)
  const [failed,setFailed]=useState(false)
  const cancelButton=useRef<HTMLButtonElement>(null)
  const removeButton=useRef<HTMLButtonElement>(null)
  const restoreFocus=useRef(false)
  useEffect(()=>{
    if(confirming)cancelButton.current?.focus()
    else if(restoreFocus.current){
      restoreFocus.current=false
      removeButton.current?.focus()
    }
  },[confirming])
  return confirming?<div className="classroom-remove-confirm">
    <p>{t(`Remover do painel a ficha de ${report.studentName}? Podes voltar a importar o ficheiro.`,
      `Den Bericht von ${report.studentName} aus der Übersicht entfernen? Du kannst die Datei später erneut importieren.`)}</p>
    {failed&&<p role="alert">{t('O navegador não conseguiu remover a ficha.','Der Browser konnte den Bericht nicht entfernen.')}</p>}
    <div className="actions">
      <button ref={cancelButton} type="button" className="button outline compact" disabled={busy} onClick={()=>{restoreFocus.current=true;setConfirming(false)}}>
        {t('Cancelar','Abbrechen')}
      </button>
      <button type="button" className="button outline compact report-remove" disabled={busy} onClick={async()=>{
        setBusy(true)
        if(!await onRemove()){setFailed(true);setBusy(false)}
      }}><Trash2 size={16}/> {t('Confirmar remoção','Entfernen bestätigen')}</button>
    </div>
  </div>:<div className="actions">
    <button ref={removeButton} type="button" className="button outline compact report-remove" onClick={()=>{setFailed(false);setConfirming(true)}}>
      <Trash2 size={16}/> {t('Remover ficha','Bericht entfernen')}
    </button>
  </div>
}

function AssignedHistory({report,attempts,tracked,assignments}:{
  report:ClassReport;attempts:ClassAttempt[];tracked:string;assignments:SavedAssignment[]
}) {
  const t=useT()
  const groups=groupAttempts(attempts,item=>assignmentId(item.activity)!)
  const ids=[...new Set([...groups.keys(),...Object.keys(report.assignments)])]
  const [selected,setSelected]=useState(ids.includes(tracked)?tracked:'')
  const titles=new Map(assignments.map(({value})=>[value.id,value.title]))
  const title=(id:string)=>titles.get(id)??groups.get(id)?.[0]?.title??t('Desafio da professora','Aufgabe der Lehrkraft')
  return <div className="student-section">
    <div className="heading-line">
      <h2>{t('Histórico de desafios','Aufgabenverlauf')}</h2>
      {ids.length>1&&<label className="field">{t('Filtrar por desafio','Nach Aufgabe filtern')}
        <select value={selected} onChange={event=>setSelected(event.target.value)}>
          <option value="">{t('Todos os desafios','Alle Aufgaben')}</option>
          {ids.map(id=><option key={id} value={id}>{title(id)}</option>)}
        </select>
      </label>}
    </div>
    {!ids.length&&<p>{t('Este resumo ainda não inclui desafios respondidos.','Dieser Bericht enthält noch keine bearbeiteten Aufgaben.')}</p>}
    {ids.filter(id=>!selected||selected===id).map(id=>{
      const entries=groups.get(id)??[]
      const best=report.assignments[id]
      return <section className="panel standard-panel student-attempts" key={id}>
        <div className="heading-line"><div><h3>{title(id)}</h3>
          {!!entries.length&&<small>{entries.length===1?t('1 tentativa','1 Versuch'):t(`${entries.length} tentativas`,`${entries.length} Versuche`)}</small>}
        </div>{best&&<div className="actions"><small>{t('Melhor resultado','Bestes Ergebnis')}</small><Score result={best}/></div>}</div>
        {entries.length?entries.map((attempt,index)=><Attempt key={attempt.id} attempt={attempt} number={entries.length-index}/>)
          :<p>{t('O ficheiro antigo só inclui a pontuação. Importa um resumo novo para veres o histórico disponível.',
            'Die ältere Datei enthält nur das Ergebnis. Importiere einen neuen Bericht, um den verfügbaren Verlauf zu sehen.')}</p>}
      </section>
    })}
  </div>
}

function Attempt({attempt,number}:{attempt:ClassAttempt;number:number}) {
  const t=useT(),locale=useLocale()
  const rows=attempt.answers??attempt.legacyErrors??[]
  return <details className="student-attempt">
    <summary><span><strong>{t(`Tentativa ${number}`,`Versuch ${number}`)}</strong><ReportDate date={attempt.date}/></span><Score result={attempt}/></summary>
    <div className="student-attempt-body">
      {!attempt.answers&&<p>{rows.length?t('Desta tentativa antiga só estão disponíveis as respostas erradas que ficaram guardadas.',
        'Von diesem älteren Versuch sind nur die damals gespeicherten falschen Antworten verfügbar.'):
        t('Desta tentativa antiga só está disponível a pontuação.','Von diesem älteren Versuch ist nur das Ergebnis verfügbar.')}</p>}
      {!!rows.length&&<ol className="student-answer-list">
        {rows.map((row,index)=><li className="student-answer" key={index}>
          <div className="heading-line"><strong lang={row.promptLocale&&localeTag(row.promptLocale)}>
            {row.promptLocale?row.prompt:t(row.prompt)}</strong>
            <Tag tone={row.correct?'green':'amber'}>{row.correct?t('Certa','Richtig'):t('Errada','Falsch')}</Tag></div>
          {row.stem&&<p lang="de">{row.stem}</p>}
          {row.audio&&<p>{t('Áudio','Hörtext')} · <span lang="de">{row.audio}</span></p>}
          <dl><div><dt>{t('Resposta do aluno','Gegebene Antwort')}</dt><dd>{row.localizeChoices?t(row.answer):row.answer}</dd></div>
            <div><dt>{t('Resposta modelo','Musterlösung')}</dt><dd>{row.localizeChoices?t(row.expected):row.expected}</dd></div></dl>
          <p lang={locale==='de'&&row.explanationDE?'de':undefined}>{t(row.explanation,row.explanationDE)}</p>
        </li>)}
      </ol>}
    </div>
  </details>
}

function SiteHistory({report,attempts}:{report:ClassReport;attempts:ClassAttempt[]}) {
  const t=useT()
  const [level,setLevel]=useState<'A1'|'A2'>('A1')
  const units=(level==='A1'?a1Units.map(item=>({id:item.id,title:t(item.title)})):a2Units.map(item=>({id:item.id,title:t(...item.title)})))
    .filter(unit=>report.completedUnits?.includes(unit.id))
  const games=groupAttempts(attempts.filter(item=>siteActivity(item.activity)?.level===level),
    item=>item.activity.startsWith('tagesrunde-')?'daily':item.activity)
  return <div className="student-section">
    <div className="heading-line">
      <h2>{t('Atividades da aplicação','Übungen in der App')}</h2>
      <div className="actions" role="group" aria-label={t('Nível','Niveau')}>
        {(['A1','A2'] as const).map(item=><button key={item} className={'button compact '+(level===item?'primary':'outline')}
          aria-pressed={level===item} onClick={()=>setLevel(item)}>{item}</button>)}
      </div>
    </div>
    {!report.activityHistory&&<p>{t('Este ficheiro foi exportado antes de o resumo incluir as atividades. Importa um novo resumo para veres os resultados disponíveis.',
      'Diese Datei wurde exportiert, bevor Übungen im Bericht enthalten waren. Importiere einen neuen Bericht, um die verfügbaren Ergebnisse zu sehen.')}</p>}
    <section className="panel standard-panel">
      <div className="heading-line"><h3>{t('Aulas concluídas','Abgeschlossene Lektionen')}</h3>
        <Tag>{level==='A1'?`${report.a1}/${a1Units.length}`:`${report.a2}/${a2Units.length}`}</Tag></div>
      {!!units.length&&<ul className="student-unit-list">{units.map(unit=><li key={unit.id}>{unit.title}</li>)}</ul>}
    </section>
    {report.activityHistory&&!games.size&&<p>{t(`Ainda não há resultados de atividades ${level} no resumo.`,`Der Bericht enthält noch keine Ergebnisse für Übungen auf ${level}.`)}</p>}
    {[...games].map(([key,entries])=>{
      const best=entries.reduce((first,next)=>next.correct/next.total>first.correct/first.total?next:first)
      const activity=siteActivity(entries[0].activity)!
      return <section key={key} className="panel standard-panel student-attempts">
        <div className="heading-line"><div><h3>{t(...activity.title)}</h3>
          <small>{entries.length===1?t('1 tentativa','1 Versuch'):t(`${entries.length} tentativas`,`${entries.length} Versuche`)}</small></div>
          <div className="actions"><small>{t('Melhor resultado','Bestes Ergebnis')}</small><Score result={best}/></div></div>
        <ul className="student-site-results">{entries.map(item=><li key={item.id}><ReportDate date={item.date}/><Score result={item}/></li>)}</ul>
      </section>
    })}
  </div>
}
