import { useState } from 'react'
import { MessageCircle, PencilLine } from 'lucide-react'
import { type EverydayTask } from './data/everyday'
import { useT } from './i18n'

export function EverydayPractice({task}:{task:EverydayTask}) {
  const t=useT()
  const [values,setValues]=useState<Record<string,string>>({})
  const [checked,setChecked]=useState(false)
  const Icon=task.kind==='pair'?MessageCircle:PencilLine
  const compare=(value:string)=>/^[-()/.\d\s]+$/.test(value)?value.replace(/\D/g,''):value.trim().normalize('NFC')
  return <section className="panel standard-panel everyday-practice">
    <div className="panel-title"><span className="feature-icon lilac"><Icon size={22}/></span><h2>{t(...task.title)}</h2></div>
    <p>{t(...task.prompt)}</p>
    {task.kind==='form'?<>
      <p className="everyday-text" lang="de">{task.model}</p>
      <form onSubmit={event=>{event.preventDefault();setChecked(true)}}>
        <div className="field-grid">{task.fields.map(({label,answer})=>{
          const value=values[label]??''
          const right=compare(value)===compare(answer)
          return <div key={label}>
            <label className="field"><span lang="de">{label}</span>
              <input lang="de" autoComplete="off" inputMode={label==='Telefonnummer'?'tel':undefined} value={value}
                onChange={event=>{setValues({...values,[label]:event.target.value});setChecked(false)}}/>
            </label>
            {checked&&<small role="status">{right?t('Certo','Richtig'):
              <>{t('Resposta modelo','Musterlösung')} · <strong lang="de">{answer}</strong></>}</small>}
          </div>
        })}</div>
        <button className="button outline">{t('Verificar ficha','Formular prüfen')}</button>
      </form>
      {checked&&<p>{t(...task.review)}</p>}
    </>:<>
      {task.source&&<p className="everyday-text" lang="de">{task.source}</p>}
      {task.kind==='writing'&&<label className="field">{t('Escreve a tua resposta em alemão','Schreib deine Antwort auf Deutsch')}
        <textarea rows={4} lang="de" className="everyday-draft"/>
      </label>}
      <details>
        <summary>{task.kind==='pair'?t('Ver diálogo modelo','Beispieldialog ansehen'):
          t('Comparar com a resposta modelo','Mit der Musterlösung vergleichen')}</summary>
        <p className="everyday-text" lang="de">{task.model}</p>
        <p>{t(...task.review)}</p>
      </details>
    </>}
  </section>
}
