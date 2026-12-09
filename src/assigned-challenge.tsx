import { useEffect, useState } from 'react'
import { ArrowRight, ClipboardList, Download, FileQuestion, GraduationCap } from 'lucide-react'
import { assignmentActivity, assignmentFromToken, assignmentQuestions, assignmentRoute, classReport, rememberAssignment, type SavedAssignment } from './classroom'
import { PageHeader, href, useApp } from './components'
import { localeTag, useLocale, useT } from './i18n'
import { shuffle } from './language'
import { Quiz } from './quiz'

export function dueLabel(date:string,locale:ReturnType<typeof useLocale>) {
  return new Date(date+'T12:00:00').toLocaleDateString(localeTag(locale))
}

export function ShareProgressButton({primary=false}:{primary?:boolean}) {
  const {profile,progress}=useApp()
  const t=useT()
  return <button type="button" className={'button '+(primary?'primary':'outline')} onClick={()=>{
    const report=classReport(profile,progress)
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url
    const name=profile.name.normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')
    link.download=`resumo-${name||'aluno'}-${profile.id}-${new Date(report.exportedAt).toISOString().slice(0,10)}.json`
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(url),1000)
  }}><Download size={17}/> {t('Descarregar resumo para a professora','Kurzbericht für die Lehrkraft herunterladen')}</button>
}

export function AssignedChallenge({token}:{token:string}) {
  const t=useT(),locale=useLocale()
  const {progress,profile}=useApp()
  const [assignment]=useState(()=>assignmentFromToken(token))
  const [items,setItems]=useState<ReturnType<typeof assignmentQuestions>|null>(null)
  const [round,setRound]=useState(0)
  useEffect(()=>{
    if(assignment)rememberAssignment(token)
  },[assignment,token])
  if(!assignment)return <PageHeader back="desafios" title={t('Desafio indisponível','Aufgabe nicht verfügbar')}
    description={t('Abre o link completo que a professora partilhou.','Öffne den vollständigen Link, den deine Lehrkraft geteilt hat.')}/>
  const questions=assignmentQuestions(assignment)
  const activity=assignmentActivity(assignment.id)
  const latest=progress.history.find(item=>item.activity===activity&&item.total===questions.length)
  function start() {
    setItems(questions.map(question=>question.options?{...question,options:shuffle(question.options)}:question))
    setRound(value=>value+1)
  }
  if(items)return <Quiz key={round} items={items} activity={activity} title={assignment.title}
    back="desafios" test onRestart={start} onBack={()=>setItems(null)}/>
  return <>
    <PageHeader back="desafios" title={assignment.title} description={t('Desafio da professora','Aufgabe deiner Lehrkraft')}/>
    <div className="panel standard-panel assigned-intro">
      <div className="panel-title"><span className="feature-icon green"><GraduationCap size={24}/></span><div>
        <h2>{t('Vais responder como','Du antwortest als')} {profile.name}</h2>
      </div></div>
      <p><ClipboardList size={17}/> {t(`${questions.length} perguntas`,`${questions.length} Aufgaben`)}{assignment.due&&` · ${t('Prazo','Abgabe')}: ${dueLabel(assignment.due,locale)}`}</p>
      {latest&&<p><strong>{t(`Último resultado: ${latest.correct}/${latest.total}`,`Letztes Ergebnis: ${latest.correct}/${latest.total}`)}</strong></p>}
      <div className="actions">
        <button className="button primary" onClick={start}>{latest?t('Repetir desafio','Aufgabe wiederholen'):t('Começar desafio','Aufgabe starten')} <ArrowRight size={17}/></button>
        {latest&&!profile.teacher&&<ShareProgressButton/>}
      </div>
      {latest&&!profile.teacher&&<p>{t('O resumo inclui as tuas respostas aos desafios da professora. Para ela as ver, descarrega o ficheiro e envia-lho.',
        'Dein Kurzbericht enthält deine Antworten auf die Aufgaben der Lehrkraft. Lade die Datei herunter und schick sie ihr, damit sie deine Antworten sehen kann.')}</p>}
    </div>
  </>
}

export function AssignmentsList({assignments}:{assignments:SavedAssignment[]}) {
  const {progress}=useApp()
  const t=useT(),locale=useLocale()
  if(!assignments.length)return null
  return <section className="panel standard-panel classroom-assignment-list">
    <div className="panel-title"><span className="feature-icon green"><FileQuestion size={22}/></span><h2>{t('Desafios da professora','Aufgaben deiner Lehrkraft')}</h2></div>
    {assignments.map(({value,token})=>{
      const done=progress.history.some(item=>item.total&&item.activity===assignmentActivity(value.id))
      return <a className="classroom-list-link" key={value.id} href={href(assignmentRoute(token))}>
        <div><strong>{value.title}</strong><small>{value.due&&`${t('Prazo','Abgabe')}: ${dueLabel(value.due,locale)} · `}{done?t('Já respondeste','Bearbeitet'):t('Por fazer','Offen')}</small></div>
        <ArrowRight size={17}/>
      </a>
    })}
  </section>
}
