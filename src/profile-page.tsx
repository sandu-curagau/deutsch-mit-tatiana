import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, Search, Target, UserRoundPlus, UsersRound } from 'lucide-react'
import { Bar, PageHeader, Tag, href, useApp } from './components'
import { useT } from './i18n'
import { goalLimits, goalValue, loadPreferences, type Goal } from './storage'
import type { Profile } from './profiles'
import { Avatar, avatarFor, avatars } from './avatars'

const measures={
  days:['dias de estudo esta semana','Lerntage diese Woche'],
  answers:['respostas certas esta semana','richtige Antworten diese Woche'],
  lessons:['aulas concluídas no total','abgeschlossene Lektionen insgesamt'],
} as const
const shortMeasures={
  days:['Dias de estudo por semana','Lerntage pro Woche'],
  answers:['Respostas certas por semana','Richtige Antworten pro Woche'],
  lessons:['Total de aulas concluídas','Abgeschlossene Lektionen insgesamt'],
} as const
export function GoalProgress({link=false}:{link?:boolean}){
  const {progress}=useApp()
  const t=useT()
  const goal=progress.goal
  const count=goal?goalValue(progress,goal.kind):0
  return <section className="panel goal-summary">
    <span className="feature-icon green"><Target size={23}/></span>
    <div className="goal-copy">
      <h2>{goal?.title||t('A minha meta','Mein Lernziel')}</h2>
      {goal?<><p>{count} / {goal.target} {t(measures[goal.kind][0],measures[goal.kind][1])}</p>
        <Bar value={count/goal.target*100} label={t('Progresso da meta','Fortschritt beim Lernziel')}/>
        {count>=goal.target&&<Tag tone="green">{t('Meta atingida','Ziel erreicht')}</Tag>}</>:<p>{t('Escolhe o que queres alcançar e acompanha a tua evolução.','Setze dir ein Ziel und verfolge deinen Fortschritt.')}</p>}
    </div>
    {link&&<a href={href('perfis')} className="button outline compact">{goal?t('Editar meta','Lernziel bearbeiten'):t('Criar meta','Lernziel festlegen')} <ChevronRight size={16}/></a>}
  </section>
}

export function ProfilePage({profile,roster,choose,add}:{profile:Profile;roster:Profile[];choose:(id:string)=>void;add:(name:string)=>boolean}){
  const {progress,update,prefs,setPrefs,alert}=useApp()
  const t=useT()
  const [kind,setKind]=useState<Goal['kind']>(progress.goal?.kind??'days')
  const [target,setTarget]=useState(String(progress.goal?.target??3))
  const [title,setTitle]=useState(progress.goal?.title??'')
  const [query,setQuery]=useState('')
  const [newName,setNewName]=useState('')
  const [saved,setSaved]=useState(false)
  const filter=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase()
  const shown=roster.filter(person=>filter(person.name).includes(filter(query.trim())))
  const targetNumber=Number(target)
  const valid=Number.isInteger(targetNumber)&&targetNumber>=1&&targetNumber<=goalLimits[kind]
  const currentAvatar=avatarFor(profile.id,prefs.avatar)
  return <>
    <PageHeader title={t('Perfis da turma','Profile der Lerngruppe')}
      description={t('Cada perfil tem as suas metas, os seus favoritos e o seu progresso neste navegador.','Jedes Profil hat in diesem Browser eigene Lernziele, Favoriten und Lernfortschritte.')}
      action={<a href={href('progresso')} className="button primary">{t('Ver o meu progresso','Meinen Fortschritt ansehen')}<ArrowRight size={17}/></a>}/>
    <div className="profile-layout">
      <section className="panel standard-panel">
        <div className="panel-title"><span className="feature-icon blue"><UsersRound size={23}/></span>
          <div><h2>{t('Escolher o teu perfil','Dein Profil auswählen')}</h2><p>{roster.length} {t('perfis','Profile')}</p></div>
        </div>
        <label className="field">{t('Procurar pelo nome','Nach Namen suchen')}<div className="profile-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={t('Nome','Name')} /></div></label>
        <div className="profile-grid">
          {shown.map(person=><button type="button" className={'profile-item'+(profile.id===person.id?' current':'')} key={person.id} aria-pressed={profile.id===person.id} onClick={()=>choose(person.id)}>
            <Avatar id={person.id===profile.id?currentAvatar.id:avatarFor(person.id,loadPreferences(person.id,person.name).avatar).id}/>
            <span>{person.name}{person.teacher?<small className="profile-teacher-label">{t('Área da professora','Bereich für die Lehrkraft')}</small>:profile.id===person.id&&<small>{t('Perfil ativo','Aktives Profil')}</small>}</span>
            {profile.id===person.id&&<Check size={16}/>}
          </button>)}
        </div>
        {!shown.length&&<p>{t('Não encontrei esse nome.','Kein Profil mit diesem Namen gefunden.')}</p>}
        <details><summary><UserRoundPlus size={16}/> {t('Criar outro perfil','Weiteres Profil anlegen')}</summary>
          <form onSubmit={event=>{
            event.preventDefault()
            if(add(newName)){setNewName('');setQuery('')}
            else alert(t('Não foi possível guardar o novo perfil.','Das neue Profil konnte nicht gespeichert werden.'))
          }}>
            <label className="field">{t('Nome do novo perfil','Name des neuen Profils')}<input required maxLength={60} value={newName} onChange={event=>setNewName(event.target.value)}/></label>
            <button type="submit" className="button outline" disabled={!newName.trim()}>{t('Criar perfil','Profil anlegen')}</button>
          </form>
        </details>
      </section>
      <div>
        <section className="panel standard-panel avatar-panel">
          <div className="panel-title">
            <Avatar id={currentAvatar.id} className="avatar-current"/>
            <div><h2 id="avatar-heading">{t('O meu avatar','Mein Avatar')}</h2><p aria-live="polite">{t(currentAvatar.pt,currentAvatar.de)}</p></div>
          </div>
          <div className="avatar-options" role="group" aria-labelledby="avatar-heading">
            {avatars.map(item=><button type="button" className="avatar-option" key={item.id} aria-label={t(item.pt,item.de)}
              title={t(item.pt,item.de)} aria-pressed={currentAvatar.id===item.id} onClick={()=>setPrefs({avatar:item.id})}>
              <Avatar id={item.id}/>
              {currentAvatar.id===item.id&&<span className="avatar-check"><Check size={12}/></span>}
            </button>)}
          </div>
        </section>
        <GoalProgress/>
        <section className="panel standard-panel goal-form">
          <h2>{t('Personalizar a minha meta','Mein Lernziel festlegen')}</h2>
          <p>{t(`Meta de ${prefs.name||profile.name}`,`Lernziel von ${prefs.name||profile.name}`)}</p>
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
