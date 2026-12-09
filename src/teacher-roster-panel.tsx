import { useState } from 'react'
import { useLocale, useT, localeTag } from './i18n'
import { rosterStatus, updateRosterNames, type TeacherRoster } from './teacher-roster'
import { maxProfileNameLength } from './profiles'
import type { ClassReport } from './classroom'

export function TeacherRosterPanel({roster,reports,onChange}:{roster:TeacherRoster;reports:ClassReport[];onChange:(next:TeacherRoster)=>boolean}) {
  const t=useT(),locale=useLocale()
  const [names,setNames]=useState(()=>roster.students.map(student=>student.name).join('\n'))
  const [status,setStatus]=useState('')
  const pending=rosterStatus(roster,reports).filter(item=>item.status!=='received')
  const formatDate=(timestamp:number)=>new Date(timestamp).toLocaleDateString(localeTag(locale))
  const usedBy=new Map(roster.students.flatMap(student=>student.reportId?[[student.reportId,student.id]]:[]))

  return <section className="panel standard-panel">
    <h2>{t('Quem falta enviar','Von wem fehlt ein Bericht?')}</h2>
    {!roster.students.length?<p>{t('Guarda a lista da turma para saber de quem ainda falta um resumo.','Speichere die Namen deiner Lerngruppe, um zu sehen, von wem noch ein Bericht fehlt.')}</p>:
      <>
        <label className="field">{t('Contar resumos gerados desde (opcional)','Berichte ab diesem Datum berücksichtigen (optional)')}
          <input type="date" value={roster.since} onChange={event=>onChange({...roster,since:event.target.value})}/>
        </label>
        <p>{t(`${roster.students.length-pending.length} de ${roster.students.length} alunos com resumo no período escolhido.`,
          `${roster.students.length-pending.length} von ${roster.students.length} Lernenden haben einen Bericht für den gewählten Zeitraum.`)}</p>
        {pending.length?<ul className="classroom-pending">
          {pending.map(({student,report,status:itemStatus})=><li key={student.id}><strong>{student.name}</strong>
            <small>{itemStatus==='review'?t('Verifica a associação do resumo','Zuordnung prüfen'):itemStatus==='outdated'&&report?
              t(`Último resumo em ${formatDate(report.exportedAt)}`,`Letzter Bericht vom ${formatDate(report.exportedAt)}`):
              t('Ainda sem resumo','Noch kein Bericht')}</small></li>)}
        </ul>:<p>{t('Todos os alunos da lista têm resumo no período escolhido.','Für den gewählten Zeitraum liegt ein Bericht von allen Personen auf der Liste vor.')}</p>}
      </>}
    <details className="classroom-roster-edit">
      <summary>{t('Editar lista da turma','Liste der Lerngruppe bearbeiten')}</summary>
      <form onSubmit={event=>{
        event.preventDefault()
        const next=names.split(/\r?\n/).map(name=>name.trim()).filter(Boolean)
        if(next.some(name=>name.length>maxProfileNameLength)){
          setStatus(t(`Cada nome pode ter até ${maxProfileNameLength} caracteres.`,`Jeder Name darf höchstens ${maxProfileNameLength} Zeichen lang sein.`))
          return
        }
        if(onChange(updateRosterNames(roster,next))){
          setNames(next.join('\n'))
          setStatus(t('Lista da turma guardada.','Liste gespeichert.'))
        }
      }}>
        <label className="field">{t('Nomes da turma (um por linha)','Namen der Lerngruppe (einer pro Zeile)')}
          <textarea rows={5} value={names} onChange={event=>{setNames(event.target.value);setStatus('')}}/>
        </label>
        <button type="submit" className="button outline">{t('Guardar lista','Liste speichern')}</button>
        {status&&<p role="status">{status}</p>}
      </form>
    </details>
    {roster.students.length>0&&reports.length>0&&<details className="classroom-roster-edit">
      <summary>{t('Associar resumos a alunos','Berichte Lernenden zuordnen')}</summary>
      <p>{t('Usa esta opção se um nome for diferente no ficheiro ou se houver nomes repetidos.','Nutze diese Option, wenn ein Name in der Datei abweicht oder mehrfach vorkommt.')}</p>
      <div className="classroom-pending">
        {roster.students.map(student=><label className="field" key={student.id}>{student.name}
          <select aria-label={t(`Resumo de ${student.name}`,`Bericht von ${student.name}`)}
              value={reports.some(report=>report.studentId===student.reportId)?student.reportId??'':''}
              onChange={event=>{
                const reportId=event.target.value||null
                onChange({...roster,students:roster.students.map(item=>item.id===student.id?{...item,reportId}:item)})
              }}>
            <option value="">{t('Sem resumo associado','Kein Bericht zugeordnet')}</option>
            {reports.filter(report=>!usedBy.has(report.studentId)||usedBy.get(report.studentId)===student.id).map(report=>
              <option key={report.studentId} value={report.studentId}>
                {report.studentName} · {formatDate(report.exportedAt)} · {report.studentId.slice(-8)}
              </option>)}
          </select>
        </label>)}
      </div>
    </details>}
  </section>
}
