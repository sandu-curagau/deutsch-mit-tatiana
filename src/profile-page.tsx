import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { PageHeader, href, useApp } from './components'
import { useT } from './i18n'
import { goalLimits, type Goal } from './storage'
import { maxProfileNameLength } from './profiles'
import { Avatar, AvatarPicker, avatarFor } from './avatars'
import { ShareProgressButton } from './assigned-challenge'
import { localDataMessage } from './profile-setup'
import { GoalProgress } from './goal-progress'
const shortMeasures={
  days:['Dias de estudo por semana','Lerntage pro Woche'],
  answers:['Respostas certas por semana','Richtige Antworten pro Woche'],
  lessons:['Total de aulas concluídas','Abgeschlossene Lektionen insgesamt'],
} as const
export function ProfilePage(){
  const {profile,progress,update,editProfile,go,alert}=useApp()
  const t=useT()
  const [kind,setKind]=useState<Goal['kind']>(progress.goal?.kind??'days')
  const [target,setTarget]=useState(String(progress.goal?.target??3))
  const [title,setTitle]=useState(progress.goal?.title??'')
  const [name,setName]=useState(profile.name)
  const [savedName,setSavedName]=useState(false)
  const [saved,setSaved]=useState(false)
  const targetNumber=Number(target)
  const valid=Number.isInteger(targetNumber)&&targetNumber>=1&&targetNumber<=goalLimits[kind]
  const currentAvatar=avatarFor(profile.avatar)
  const storageError=()=>alert(t('O navegador não conseguiu guardar o perfil.','Der Browser konnte das Profil nicht speichern.'))
  return <>
    <PageHeader title={t('O meu perfil','Mein Profil')}
      description={profile.teacher?t('A professora recebe os resumos que os alunos lhe enviam.','Die Lehrkraft erhält die Berichte, die ihr die Lernenden schicken.'):
        t('O ficheiro inclui o teu progresso, os resultados A1 e A2 e as tuas respostas aos desafios da professora. Ela só o vê se lho enviares.',
          'Die Datei enthält deinen Lernfortschritt, deine Ergebnisse auf A1 und A2 und deine Antworten auf die Aufgaben der Lehrkraft. Deine Lehrkraft sieht den Bericht erst, wenn du ihr die Datei schickst.')}
      action={profile.teacher?<a href={href('sala-professora')} className="button primary">{t('Abrir área da professora','Bereich für die Lehrkraft öffnen')} <ArrowRight size={17}/></a>:
        <ShareProgressButton primary/>}/>
    <div className="profile-layout">
      <section className="panel standard-panel">
        <div className="panel-title">
          <Avatar id={currentAvatar.id} className="avatar-current"/>
          <div><h2>{profile.name}</h2><p>{profile.teacher?t('Área da professora','Bereich für die Lehrkraft'):t('Perfil neste navegador','Profil in diesem Browser')}</p></div>
        </div>
        <form onSubmit={event=>{
          event.preventDefault()
          if(!name.trim())return
          if(editProfile({name:name.trim()})){setName(name.trim());setSavedName(true)}
          else storageError()
        }}>
          <label className="field">{t('O teu nome','Dein Name')}<input required maxLength={maxProfileNameLength} value={name}
            onChange={event=>{setName(event.target.value);setSavedName(false)}}/></label>
          <div className="actions"><button type="submit" className="button outline" disabled={!name.trim()||name.trim()===profile.name}>{t('Guardar nome','Namen speichern')}</button>
            {savedName&&<span role="status">{t('Nome guardado.','Name gespeichert.')}</span>}</div>
        </form>
        <h3 id="avatar-heading">{t('O meu avatar','Mein Avatar')}</h3>
        <p aria-live="polite">{t(currentAvatar.pt,currentAvatar.de)}</p>
        <AvatarPicker selected={currentAvatar.id} heading="avatar-heading" onSelect={id=>{if(!editProfile({avatar:id}))storageError()}}/>
        <p>{t(...localDataMessage)}</p>
        <a href={href('definicoes')} className="text-button">{t('Cópia de segurança nas Definições','Sicherung in den Einstellungen')} <ArrowRight size={17}/></a>
        <details className="classroom-roster-edit">
          <summary>{t('Área da professora','Bereich für die Lehrkraft')}</summary>
          <p>{t('Muda as ferramentas disponíveis neste perfil. Os dados continuam guardados neste navegador.','Wechsle die Funktionen dieses Profils. Die Daten bleiben in diesem Browser gespeichert.')}</p>
          <button type="button" className="button outline" onClick={()=>{
            const teacher=!profile.teacher
            if(!editProfile({teacher})){storageError();return}
            if(teacher)go('sala-professora')
          }}>
            {profile.teacher?t('Voltar ao modo de aluno','Zur Ansicht für Lernende zurückkehren'):t('Ativar área da professora','Bereich für die Lehrkraft aktivieren')}
          </button>
        </details>
      </section>
      <div>
        <GoalProgress/>
        <section className="panel standard-panel goal-form">
          <h2>{t('Personalizar a minha meta','Mein Lernziel festlegen')}</h2>
          <form onSubmit={event=>{
            event.preventDefault()
            if(!valid)return
            const goal={kind,target:targetNumber,title:title.trim()}
            update(old=>({...old,goal}))
            setSaved(true)
          }} onChange={()=>setSaved(false)}>
            <label className="field">{t('Nome da meta (opcional)','Name des Lernziels (optional)')}<input maxLength={90} value={title} onChange={event=>setTitle(event.target.value)} placeholder={t('Praticar mais antes da aula','Vor dem Unterricht mehr üben')}/></label>
            <div className="field-grid">
              <label className="field">{t('O que queres medir?','Was möchtest du messen?')}<select aria-label={t('O que queres medir?','Was möchtest du messen?')} value={kind} onChange={event=>{const value=event.target.value as Goal['kind'];setKind(value);setTarget(value==='days'?'3':value==='answers'?'20':'5')}}>
                {Object.entries(shortMeasures).map(([id,[pt,de]])=><option key={id} value={id}>{t(pt,de)}</option>)}
              </select></label>
              <label className="field">{t('Alvo','Zielwert')}<input type="number" min={1} max={goalLimits[kind]} step={1} required value={target} onChange={event=>setTarget(event.target.value)}/></label>
            </div>
            {kind!=='lessons'&&<small>{t('A semana de estudo começa à segunda-feira.','Die Lernwoche beginnt am Montag.')}</small>}
            <div className="actions"><button type="submit" className="button primary" disabled={!valid}>{t('Guardar meta','Lernziel speichern')}</button>{saved&&<span role="status">{t('Meta guardada.','Lernziel gespeichert.')}</span>}</div>
          </form>
        </section>
      </div>
    </div>
  </>
}
