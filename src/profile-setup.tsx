import { useEffect, useState } from 'react'
import { ArrowRight, GraduationCap, Languages } from 'lucide-react'
import { AvatarPicker, avatars } from './avatars'
import { LanguageContext, localeTag, useT } from './i18n'
import { maxProfileNameLength, type LegacyProfile, type ProfileDraft } from './profiles'
import type { Locale } from './storage'

export const localDataMessage=[
  'A aplicação funciona sem servidor nem base de dados online. O teu progresso fica neste navegador e está associado ao endereço do site. A versão local e a publicada guardam perfis separados. Se mudares de navegador ou dispositivo, ou apagares os dados do site, precisas de uma cópia de segurança para recuperares o progresso.',
  'Die App kommt ohne Server und Online-Datenbank aus. Dein Lernfortschritt bleibt in diesem Browser und ist an die Website-Adresse gebunden. Die lokale und die veröffentlichte Version speichern getrennte Profile. Wenn du den Browser oder das Gerät wechselst oder die Websitedaten löschst, brauchst du eine Sicherung, um deinen Lernfortschritt wiederherzustellen.',
] as const

export const shareDataMessage=[
  'A professora só vê o teu progresso se descarregares o resumo no teu perfil e lhe enviares o ficheiro.',
  'Deine Lehrkraft sieht deinen Lernfortschritt erst, wenn du den Kurzbericht aus deinem Profil herunterlädst und ihr die Datei schickst.',
] as const

type Props={legacy:LegacyProfile|null;create:(draft:ProfileDraft,locale:Locale,recover:boolean)=>Promise<void>}

export function ProfileSetup(props:Props) {
  const [locale,setLocale]=useState<Locale>(props.legacy?.prefs.locale??'pt')
  useEffect(()=>{
    document.documentElement.lang=localeTag(locale)
    document.documentElement.dataset.theme='light'
    document.title='Deutsch mit Tatiana'
  },[locale])
  return <LanguageContext.Provider value={locale}><SetupForm {...props} locale={locale} setLocale={setLocale}/></LanguageContext.Provider>
}

function SetupForm({legacy,create,locale,setLocale}:Props&{locale:Locale;setLocale:(locale:Locale)=>void}) {
  const t=useT()
  const [name,setName]=useState(legacy?.draft.name??'')
  const [avatar,setAvatar]=useState<string>(()=>avatars.find(item=>item.id===legacy?.draft.avatar)?.id??'')
  const [teacher,setTeacher]=useState(legacy?.draft.teacher??false)
  const [recover,setRecover]=useState(!!legacy)
  const [busy,setBusy]=useState(false)
  const [failed,setFailed]=useState(false)
  const valid=!!name.trim()&&!!avatar

  return <main className="profile-setup">
    <header className="profile-setup-header">
      <span className="brand"><img src="./icon.svg" width="38" height="38" alt=""/><span><b>Deutsch</b><small>mit Tatiana</small></span></span>
      <label className="toolbar-select"><Languages size={17}/><select aria-label={t('Idioma da página','Sprache der Oberfläche')} value={locale}
        onChange={event=>setLocale(event.target.value==='de'?'de':'pt')}><option value="pt" lang="pt-PT">Português</option><option value="de" lang="de">Deutsch</option></select></label>
    </header>
    <form className="panel standard-panel profile-setup-form" onSubmit={async event=>{
      event.preventDefault()
      if(!valid||busy)return
      setBusy(true)
      setFailed(false)
      try {await create({name:name.trim(),avatar,teacher},locale,recover)}
      catch {setFailed(true);setBusy(false)}
    }}>
      <div><h1>{t('Cria o teu perfil','Erstelle dein Profil')}</h1><p>{t('Um perfil por navegador.','Ein Profil pro Browser.')}</p></div>
      <label className="field">{t('O teu nome','Dein Name')}<input autoComplete="nickname" required maxLength={maxProfileNameLength} value={name}
        onChange={event=>setName(event.target.value)}/></label>
      <h2 id="setup-avatar-title">{t('Escolhe o teu avatar','Wähle deinen Avatar')}</h2>
      <AvatarPicker selected={avatar} onSelect={setAvatar} heading="setup-avatar-title"/>
      <div className="profile-data-note">
        <p>{t(...localDataMessage)}</p>
        <p>{t(...shareDataMessage)}</p>
      </div>
      {legacy&&<label className="setup-check"><input type="checkbox" checked={recover} onChange={event=>setRecover(event.target.checked)}/>
        {legacy.draft.name?t(`Recuperar as metas e o progresso de ${legacy.draft.name} neste navegador`,`Lernziele und Fortschritt von ${legacy.draft.name} in diesem Browser übernehmen`):
          t('Recuperar as metas e o progresso do perfil anterior','Lernziele und Fortschritt des bisherigen Profils übernehmen')}</label>}
      <label className="setup-check"><input type="checkbox" checked={teacher} onChange={event=>setTeacher(event.target.checked)}/>
        <GraduationCap size={18}/>{t('Usar a área da professora','Bereich für die Lehrkraft nutzen')}</label>
      <button className="button primary" disabled={!valid||busy}>{busy?t('A guardar…','Wird gespeichert …'):t('Começar','Starten')} <ArrowRight size={17}/></button>
      {failed&&<p role="alert">{t('O navegador não conseguiu guardar o perfil. Tenta novamente.','Der Browser konnte das Profil nicht speichern. Versuch es noch einmal.')}</p>}
    </form>
  </main>
}
