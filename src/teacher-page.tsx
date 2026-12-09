import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, ClipboardList, Copy, GraduationCap, ListPlus, Search, Trash2, Upload, UsersRound } from 'lucide-react'
import { Avatar, avatarFor } from './avatars'
import { dueLabel } from './assigned-challenge'
import { Bar, Tag, href, useApp } from './components'
import { assignmentRoute, assignmentToken, classroomBank, customLimits, importClassReports, maxCustomQuestions, newestReportsFirst,
  parseClassReport, readAssignments, readClassReports, rememberAssignment, removeClassReport, validCustomQuestion,
  type Assignment, type ClassReport, type CustomQuestion, type SavedAssignment } from './classroom'
import { a2Units } from './data/a2'
import { localeTag, useLocale, useT } from './i18n'
import { TeacherRosterPanel } from './teacher-roster-panel'
import { loadTeacherRoster, matchRosterReports, matchStudentName, saveTeacherRoster, type TeacherRoster } from './teacher-roster'

const blankQuestion:CustomQuestion={prompt:'',promptLocale:'de',correct:'',wrong1:'',wrong2:'',why:''}
const fieldLabels:Record<keyof typeof customLimits,readonly [string,string]> = {
  prompt:['Pergunta','Frage'],
  correct:['Resposta certa','Richtige Antwort'],
  wrong1:['Primeira opção errada','Erste falsche Antwort'],
  wrong2:['Segunda opção errada','Zweite falsche Antwort'],
  why:['Explicação da resposta','Erklärung zur Antwort'],
}

export function TeacherPage() {
  const t=useT(),locale=useLocale()
  const {profile}=useApp()
  const [received,setReceived]=useState(readClassReports)
  const [roster,setRoster]=useState(loadTeacherRoster)
  const [assignments,setAssignments]=useState(()=>readAssignments().filter(item=>item.owned))
  const [tracked,setTracked]=useState(()=>assignments[0]?.value.id??'')
  const [query,setQuery]=useState('')
  const [tab,setTab]=useState<'progress'|'assignments'>('progress')
  const [reportStatus,setReportStatus]=useState('')
  const importButton=useRef<HTMLButtonElement>(null)
  const filePicker=useRef<HTMLInputElement>(null)

  const search=matchStudentName(query)
  const ordered=newestReportsFirst(received)
  const shown=ordered.filter(report=>matchStudentName(report.studentName).includes(search)||report.studentId.includes(search))
  const completed=tracked?received.filter(report=>report.assignments[tracked]).length:0
  const formatDate=(timestamp:number)=>new Date(timestamp).toLocaleDateString(localeTag(locale))

  function changeRoster(next:TeacherRoster) {
    try {saveTeacherRoster(next);setRoster(next);return true}
    catch {
      setReportStatus(t('O navegador não conseguiu guardar a lista da turma.','Der Browser konnte die Liste der Lerngruppe nicht speichern.'))
      return false
    }
  }

  async function importFiles(files:File[]) {
    const outcome=await Promise.all(files.map(async file=>{
      if(file.size>250_000)return null
      try{return parseClassReport(JSON.parse(await file.text()))}catch{return null}
    }))
    const valid=outcome.filter(report=>report!==null)
    try {
      const reports=valid.length?importClassReports(valid):received
      if(valid.length)setReceived(reports)
      const invalid=files.length-valid.length
      const readLabel=valid.length===1?t('1 resumo lido','1 Bericht gelesen'):t(`${valid.length} resumos lidos`,`${valid.length} Berichte gelesen`)
      const invalidLabel=invalid===1?t(' · 1 ficheiro inválido',' · 1 ungültige Datei'):t(` · ${invalid} ficheiros inválidos`,` · ${invalid} ungültige Dateien`)
      setReportStatus(readLabel+(invalid?invalidLabel:''))
      const currentRoster=loadTeacherRoster()
      const next=matchRosterReports(currentRoster,reports)
      if(next!==currentRoster)changeRoster(next)
      else setRoster(currentRoster)
    } catch {setReportStatus(t('O navegador não conseguiu guardar os resumos.','Der Browser konnte die Berichte nicht speichern.'))}
  }

  function removeReport(report:ClassReport) {
    try {
      setReceived(removeClassReport(report.studentId))
      setReportStatus(t(`Ficha de ${report.studentName} removida.`,`Der Bericht von ${report.studentName} wurde entfernt.`))
      importButton.current?.focus()
    } catch {
      setReportStatus(t('O navegador não conseguiu remover a ficha.','Der Browser konnte den Bericht nicht entfernen.'))
    }
  }

  return <div className="classroom">
    <header className="classroom-hero">
      <div>
        <h1>{t('Área da professora','Bereich für die Lehrkraft')}</h1>
        <p>{t('Acompanha o trabalho da turma e prepara o próximo desafio de alemão.','Verfolge den Lernfortschritt deiner Gruppe und bereite die nächste Deutschaufgabe vor.')}</p>
        <span><GraduationCap size={17}/> {profile.name}</span>
      </div>
      <Avatar id={avatarFor(profile.avatar).id}/>
    </header>
    <div className="classroom-nav" role="group" aria-label={t('Área da professora','Bereich für die Lehrkraft')}>
      <button className={'button '+(tab==='progress'?'primary':'outline')} aria-pressed={tab==='progress'} onClick={()=>setTab('progress')}><UsersRound size={17}/> {t('Progresso da turma','Lernfortschritt der Gruppe')}</button>
      <button className={'button '+(tab==='assignments'?'primary':'outline')} aria-pressed={tab==='assignments'} onClick={()=>setTab('assignments')}><ClipboardList size={17}/> {t('Gerir desafios','Aufgaben verwalten')}</button>
    </div>
    {tab==='assignments'?<div className="classroom-columns">
      <AssignmentBuilder created={assignment=>{
        setAssignments(old=>[assignment,...old])
        setTracked(assignment.value.id)
      }}/>
      <section className="panel standard-panel">
        <div className="panel-title"><span className="feature-icon amber"><ClipboardList size={22}/></span><h2>{t('Desafios criados','Erstellte Aufgaben')}</h2></div>
        <p>{t('Partilha o link com a turma. O link leva as perguntas e as soluções para o navegador corrigir o exercício. Os alunos enviam-te o resultado pelo resumo.',
          'Teile den Link mit deiner Gruppe. Der Link enthält die Fragen und Lösungen, damit der Browser die Antworten prüfen kann. Die Lernenden schicken dir ihre Ergebnisse im Kurzbericht.')}</p>
        {assignments.length?assignments.map(entry=><AssignmentShare key={entry.value.id} entry={entry} onTrack={()=>{setTracked(entry.value.id);setTab('progress')}}/>):
          <p>{t('O primeiro desafio aparece aqui depois de o criares.','Deine erste Aufgabe erscheint hier, sobald du sie erstellt hast.')}</p>}
      </section>
    </div>:<>
      <div className="classroom-stats">
        <div className="panel"><UsersRound size={21}/><span><b>{received.length}</b><small>{t('alunos com resumo','Lernende mit Bericht')}</small></span></div>
        <div className="panel"><BookOpen size={21}/><span><b>{received.reduce((total,report)=>total+report.lessons,0)}</b><small>{t('aulas concluídas nos resumos','abgeschlossene Lektionen laut Berichten')}</small></span></div>
        <div className="panel"><ClipboardList size={21}/><span><b>{tracked?completed:assignments.length}</b><small>{tracked?t('resultados do desafio selecionado','Ergebnisse zur ausgewählten Aufgabe'):t('desafios criados','erstellte Aufgaben')}</small></span></div>
      </div>
      <TeacherRosterPanel roster={roster} reports={ordered} onChange={next=>changeRoster(matchRosterReports(next,received))}/>
      <section className="panel standard-panel">
        <div className="heading-line">
          <div><h2>{t('Progresso por aluno','Fortschritt pro Person')}</h2>
            <p>{t('Importa os ficheiros JSON que os alunos te enviarem. O resumo com a data mais recente aparece primeiro.','Importiere die JSON-Dateien, die dir Lernende schicken. Der neueste Bericht steht oben.')}</p>
          </div>
          <button ref={importButton} type="button" className="button outline" onClick={()=>filePicker.current?.click()}><Upload size={17}/> {t('Importar resumos','Berichte importieren')}</button>
          <input ref={filePicker} type="file" accept=".json,application/json" multiple hidden onChange={event=>{
            const files=Array.from(event.currentTarget.files??[])
            event.currentTarget.value=''
            if(files.length)void importFiles(files)
          }}/>
        </div>
        <p role="status" hidden={!reportStatus}>{reportStatus}</p>
        <div className="field-grid">
          <label className="field">{t('Procurar aluno','Lernende suchen')}<div className="profile-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={t('Nome ou ID','Name oder ID')}/></div></label>
          {assignments.length>0&&<label className="field">{t('Acompanhar desafio','Aufgabe verfolgen')}<select aria-label={t('Acompanhar desafio','Aufgabe verfolgen')} value={tracked} onChange={event=>setTracked(event.target.value)}>
            <option value="">{t('Visão geral','Übersicht')}</option>
            {assignments.map(({value})=><option key={value.id} value={value.id}>{value.title}</option>)}
          </select></label>}
        </div>
        <div className="classroom-students">{shown.map(report=>{
          const score=tracked?report.assignments[tracked]:undefined
          return <details className="classroom-student" key={report.studentId} data-report-id={report.studentId}>
            <summary><Avatar id={avatarFor(report.studentAvatar).id}/><div className="classroom-student-name"><strong>{report.studentName}</strong>
              <small>{t('Atualizado em','Aktualisiert am')} <time dateTime={new Date(report.exportedAt).toISOString()}>{formatDate(report.exportedAt)}</time></small></div>
              {tracked?(score?<Tag tone="green">{score.correct}/{score.total}</Tag>:<small>{t('Sem resultado no resumo','Kein Ergebnis im Bericht')}</small>):
                <small>{t('Ver progresso','Fortschritt ansehen')}</small>}
            </summary>
            <div className="classroom-report-wrap">
              <StudentReport report={report} detail={new Date(report.exportedAt).toLocaleString(localeTag(locale),{dateStyle:'short',timeStyle:'short'})}
                onRemove={()=>removeReport(report)}/>
            </div>
          </details>
        })}</div>
        {!shown.length&&<p>{received.length?t('Nenhum aluno corresponde à pesquisa.','Keine Person passt zur Suche.'):
          t('Os alunos aparecem aqui quando importares os primeiros resumos.','Die Lernenden erscheinen hier, sobald du die ersten Berichte importierst.')}</p>}
      </section>
    </>}
  </div>
}

function StudentReport({report,detail,onRemove}:{report:ClassReport;detail:string;onRemove:()=>void}) {
  const t=useT()
  const [confirming,setConfirming]=useState(false)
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
  const kinds={days:t('dias nesta semana','Lerntage in dieser Woche'),answers:t('respostas certas nesta semana','richtige Antworten in dieser Woche'),lessons:t('aulas no total','Lektionen insgesamt')}
  return <div className="classroom-report">
    <h3>{t('Resumo recebido','Empfangener Bericht')}</h3>
    <small>{t('Gerado em','Erstellt am')} {detail}</small>
    <small className="report-id">{t('ID do perfil','Profil-ID')} · {report.studentId}</small>
    <p>{t(`${report.lessons} aulas concluídas · ${report.minutes} min de treino`,`${report.lessons} Lektionen abgeschlossen · ${report.minutes} Min. geübt`)}</p>
    <div>A1 · {report.a1}/12 <Bar value={report.a1/12*100} label="A1"/></div>
    <div>A2 · {report.a2}/{a2Units.length} <Bar value={report.a2/a2Units.length*100} label="A2"/></div>
    {report.goal&&<p>{t('Meta','Lernziel')} · {report.goal.value}/{report.goal.target} {kinds[report.goal.kind]}</p>}
    <p>{t(`${report.daysThisWeek} dias de estudo esta semana`,`${report.daysThisWeek} Lerntage in dieser Woche`)}</p>
    {Object.entries(report.scores).some(([skill,score])=>skill!=='pronúncia'&&score.total>0)&&<ul>
      {Object.entries(report.scores).filter(([skill,score])=>skill!=='pronúncia'&&score.total>0).map(([skill,score])=>
        <li key={skill}>{t(skill)} · {score.correct}/{score.total} {t('certas','richtig')}</li>)}
    </ul>}
    {confirming?<div className="classroom-remove-confirm">
      <p>{t(`Remover do painel a ficha de ${report.studentName}? Podes voltar a importar o ficheiro.`,
        `Den Bericht von ${report.studentName} aus der Übersicht entfernen? Du kannst die Datei später erneut importieren.`)}</p>
      <div className="actions">
        <button ref={cancelButton} type="button" className="button outline compact" onClick={()=>{restoreFocus.current=true;setConfirming(false)}}>
          {t('Cancelar','Abbrechen')}
        </button>
        <button type="button" className="button outline compact report-remove" onClick={onRemove}>
          <Trash2 size={16}/> {t('Confirmar remoção','Entfernen bestätigen')}
        </button>
      </div>
    </div>:<div className="actions">
      <button ref={removeButton} type="button" className="button outline compact report-remove" onClick={()=>setConfirming(true)}>
        <Trash2 size={16}/> {t('Remover ficha','Bericht entfernen')}
      </button>
    </div>}
  </div>
}

function AssignmentBuilder({created}:{created:(entry:SavedAssignment)=>void}) {
  const t=useT(),locale=useLocale()
  const [mode,setMode]=useState('bank')
  const [title,setTitle]=useState('')
  const [due,setDue]=useState('')
  const [bank,setBank]=useState(classroomBank[0].id)
  const [questions,setQuestions]=useState<CustomQuestion[]>([{...blankQuestion}])
  const [status,setStatus]=useState('')
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed=questions.map(question=>({
      ...question,prompt:question.prompt.trim(),correct:question.correct.trim(),wrong1:question.wrong1.trim(),wrong2:question.wrong2.trim(),why:question.why.trim(),
    }))
    if(mode==='custom'&&!title.trim()) {
      setStatus(t('Dá um título ao desafio.','Gib der Aufgabe einen Titel.'))
      return
    }
    if(mode==='custom'&&!trimmed.every(validCustomQuestion)){
      setStatus(t('Preenche todas as perguntas e usa três opções diferentes em cada uma.','Fülle alle Fragen aus und gib zu jeder Frage drei verschiedene Antworten ein.'))
      return
    }
    const selected=classroomBank.find(item=>item.id===bank)
    const value:Assignment={v:1,id:crypto.randomUUID(),title:title.trim()||selected?.title[locale==='de'?1:0]||t('Desafio da professora','Aufgabe der Lehrkraft'),
      due,...(mode==='bank'?{bank}:{questions:trimmed})}
    const token=assignmentToken(value)
    if(!rememberAssignment(token,true)){
      setStatus(t('Não foi possível guardar o desafio. Verifica o prazo e tenta novamente.','Die Aufgabe konnte nicht gespeichert werden. Prüfe das Datum und versuche es erneut.'))
      return
    }
    created({value,token,owned:true})
    setTitle('')
    setDue('')
    setQuestions([{...blankQuestion}])
    setStatus(t('Desafio criado. O link está pronto a partilhar.','Aufgabe erstellt. Der Link kann geteilt werden.'))
  }
  return <form className="panel standard-panel classroom-builder" onSubmit={submit}>
    <div className="panel-title"><span className="feature-icon green"><ListPlus size={23}/></span><h2>{t('Criar desafio','Aufgabe erstellen')}</h2></div>
    <label className="field">{t('Tipo de desafio','Art der Aufgabe')}<select aria-label={t('Tipo de desafio','Art der Aufgabe')} value={mode} onChange={event=>{setMode(event.target.value);setStatus('')}}>
      <option value="bank">{t('Usar exercícios da aplicação','Übungen aus der App verwenden')}</option>
      <option value="custom">{t('Escrever perguntas próprias','Eigene Fragen schreiben')}</option>
    </select></label>
    <label className="field">{t('Título do desafio','Titel der Aufgabe')}<input maxLength={80} required={mode==='custom'} value={title} onChange={event=>setTitle(event.target.value)}
      placeholder={mode==='bank'?t('Usa o título da atividade por omissão','Ohne Eingabe gilt der Titel der Übung'):t('Ex.: Um dia na estação','Z. B. Ein Tag am Bahnhof')}/></label>
    <label className="field">{t('Prazo (opcional)','Abgabedatum (optional)')}<input type="date" min="2000-01-01" max="2099-12-31" value={due} onChange={event=>setDue(event.target.value)}/></label>
    {mode==='bank'?<label className="field">{t('Atividade','Übung')}<select aria-label={t('Atividade','Übung')} value={bank} onChange={event=>setBank(event.target.value)}>
      {classroomBank.map(item=><option value={item.id} key={item.id}>{item.level} · {t(...item.title)}</option>)}
    </select></label>:<>
      {questions.map((question,index)=><fieldset className="classroom-question" key={index}>
        <legend>{t(`Pergunta ${index+1}`,`Frage ${index+1}`)}</legend>
        <label className="field">{t('Idioma da pergunta','Sprache der Frage')}
          <select aria-label={t('Idioma da pergunta','Sprache der Frage')} value={question.promptLocale??'de'} onChange={event=>{
            const promptLocale=event.target.value==='pt'?'pt':'de'
            setQuestions(old=>old.map((entry,i)=>i===index?{...entry,promptLocale}:entry))
          }}><option value="de" lang="de">Deutsch</option><option value="pt" lang="pt-PT">Português</option></select>
        </label>
        {Object.entries(fieldLabels).map(([field,label])=>{
          const key=field as keyof typeof customLimits
          const onChange=(value:string)=>setQuestions(old=>old.map((entry,i)=>i===index?{...entry,[key]:value}:entry))
          return <label className="field" key={field}>{t(...label)}
            {key==='why'?<textarea required rows={2} maxLength={customLimits[key]} value={question[key]} onChange={event=>onChange(event.target.value)}/>:
              <input lang={key==='prompt'?localeTag(question.promptLocale??'de'):'de'} required maxLength={customLimits[key]} value={question[key]} onChange={event=>onChange(event.target.value)}/>}
          </label>
        })}
        {questions.length>1&&<button type="button" className="button outline compact" onClick={()=>setQuestions(old=>old.filter((_,i)=>i!==index))}>
          <Trash2 size={16}/> {t('Retirar pergunta','Frage entfernen')}
        </button>}
      </fieldset>)}
      {questions.length<maxCustomQuestions&&<button type="button" className="button outline" onClick={()=>setQuestions(old=>[...old,{...blankQuestion}])}>
        <ListPlus size={17}/> {t('Acrescentar pergunta','Frage hinzufügen')}
      </button>}
    </>}
    <div className="actions"><button type="submit" className="button primary">{t('Criar desafio','Aufgabe erstellen')} <ArrowRight size={17}/></button></div>
    {status&&<p role="status">{status}</p>}
  </form>
}

function AssignmentShare({entry,onTrack}:{entry:SavedAssignment;onTrack:()=>void}) {
  const t=useT(),locale=useLocale()
  const input=useRef<HTMLInputElement>(null)
  const [copied,setCopied]=useState(false)
  const url=new URL(location.href)
  url.hash=href(assignmentRoute(entry.token))
  return <div className="classroom-share">
    <h3>{entry.value.title}</h3>
    {entry.value.due&&<p>{t('Prazo','Abgabe')}: {dueLabel(entry.value.due,locale)}</p>}
    <input ref={input} value={url.href} aria-label={t('Link do desafio','Link zur Aufgabe')} readOnly onFocus={event=>event.target.select()}/>
    <div className="actions">
      <button type="button" className="button outline compact" onClick={async()=>{
        try {await navigator.clipboard.writeText(url.href);setCopied(true)}
        catch {input.current?.focus();input.current?.select()}
      }}><Copy size={16}/> {t('Copiar link','Link kopieren')}</button>
      <button type="button" className="button outline compact" onClick={onTrack}>{t('Ver entregas','Abgaben ansehen')}</button>
      {copied&&<span role="status">{t('Link copiado.','Link kopiert.')}</span>}
    </div>
  </div>
}
