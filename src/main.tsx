import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AudioLines, BookCopy, BookOpen, ChartNoAxesCombined, CircleAlert, ClipboardCheck, Gamepad2, GraduationCap, Headphones, House, Languages, LibraryBig, Menu, MessageCircle, Mic, Moon, Settings, Sun, X, Hotel, UsersRound } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './styles.css'
import { Dashboard } from './dashboard'
import { Context, href, PageHeader, useApp } from './components'
import { updatePractice, loadPreferences, savePreferences, loadProgress, saveProgress, stageProgress, freshProgress, defaultPrefs, type Locale, type Preferences, type Progress } from './storage'
import { lessons } from './data/courses'
import { TestCenter } from './quiz'
import { audioAssets, stopAudio } from './audio'
import { loadExtension } from './curriculum'
import { LanguageContext, localeTag, useT } from './i18n'
import { loadLegacyProfile, loadLocalProfile, localProfileKey, recoverLocalProfile, saveLocalProfile, saveProfileCopy, type LegacyProfile, type Profile, type ProfileBackup, type ProfileDraft } from './profiles'
import { ProfileSetup } from './profile-setup'
import { Avatar, avatarFor } from './avatars'

const GameCenter=lazy(()=>import('./tools').then(module=>({default:module.GameCenter})))
const GroupGames=lazy(()=>import('./group-games').then(module=>({default:module.GroupGames})))
const A2Course=lazy(()=>import('./a2-course').then(module=>({default:module.A2Course})))
const Challenges=lazy(()=>import('./challenges').then(module=>({default:module.Challenges})))
const AssignedChallenge=lazy(()=>import('./assigned-challenge').then(module=>({default:module.AssignedChallenge})))
const LearningTool=lazy(()=>import('./tools').then(module=>({default:module.LearningTool})))
const Course=lazy(()=>import('./study').then(module=>({default:module.Course})))
const LessonPage=lazy(()=>import('./study').then(module=>({default:module.LessonPage})))
const Dictionary=lazy(()=>import('./study').then(module=>({default:module.Dictionary})))
const GrammarPage=lazy(()=>import('./study').then(module=>({default:module.GrammarPage})))
const Pronunciation=lazy(()=>import('./study').then(module=>({default:module.Pronunciation})))
const Listening=lazy(()=>import('./study').then(module=>({default:module.Listening})))
const Conversation=lazy(()=>import('./study').then(module=>({default:module.Conversation})))
const Library=lazy(()=>import('./personal').then(module=>({default:module.Library})))
const Mistakes=lazy(()=>import('./personal').then(module=>({default:module.Mistakes})))
const ProgressPage=lazy(()=>import('./personal').then(module=>({default:module.ProgressPage})))
const ProfilePage=lazy(()=>import('./profile-page').then(module=>({default:module.ProfilePage})))
const TeacherPage=lazy(()=>import('./teacher-page').then(module=>({default:module.TeacherPage})))
const SettingsPage=lazy(()=>import('./personal').then(module=>({default:module.SettingsPage})))

const navigation=[
  {label:'Estudar',items:[
    {key:'inicio',name:'Início',icon:House},
    {key:'sala-professora',name:'Área da professora',de:'Bereich für die Lehrkraft',icon:GraduationCap},
    {key:'professora',name:'Matéria da professora',icon:BookOpen},
    {key:'curso',name:'Curso completo A1',icon:GraduationCap},
    {key:'a2',name:'Alemão A2',de:'Deutsch A2',icon:GraduationCap},
    {key:'falar',name:'Aprender a falar',icon:Mic},
    {key:'ouvir',name:'Aprender a ouvir',icon:Headphones},
    {key:'vocabulario',name:'Vocabulário',icon:Languages},
    {key:'gramatica',name:'Gramática',icon:BookCopy},
    {key:'conversa',name:'Conversação',icon:MessageCircle},
    {key:'jogos',name:'Jogos educativos',icon:Gamepad2},
    {key:'turma',name:'Jogos em equipa',de:'Teamspiele',icon:UsersRound},
    {key:'desafios',name:'Desafios da turma',icon:ClipboardCheck},
    {key:'hotelaria',name:'Alemão para hotelaria',icon:Hotel},
  ]},
  {label:'Acompanhar',items:[
    {key:'perfis',name:'O meu perfil',de:'Mein Profil',icon:UsersRound},
    {key:'testes',name:'Testes e avaliações',icon:ClipboardCheck},
    {key:'erros',name:'Os meus erros',icon:CircleAlert},
    {key:'progresso',name:'O meu progresso',icon:ChartNoAxesCombined},
    {key:'biblioteca',name:'Biblioteca',icon:LibraryBig},
    {key:'definicoes',name:'Definições',icon:Settings},
  ]},
]
function getPath(){return location.hash.replace(/^#\/?/,'')||'inicio'}
function decode(path:string|undefined){
  try{return decodeURIComponent(path??'')}catch{return ''}
}
let extensionReady:Promise<void>|undefined
function App(){
  const [profile,setProfile]=useState(loadLocalProfile)
  const [legacy,setLegacy]=useState<LegacyProfile|null|undefined>()
  const [backupRevision,setBackupRevision]=useState(0)
  useEffect(()=>{
    if(profile||legacy!==undefined)return
    let active=true
    void recoverLocalProfile().then(async recovered=>{
      if(!active)return
      if(recovered){setProfile(recovered);return}
      const previous=await loadLegacyProfile()
      if(active)setLegacy(previous)
    }).catch(()=>{if(active)setLegacy(null)})
    return ()=>{active=false}
  },[profile,legacy])
  useEffect(()=>{
    if(profile)void saveProfileCopy(profile)
  },[profile])
  useEffect(()=>{
    function sync(event:StorageEvent) {
      if(event.key!==localProfileKey&&event.key!==null)return
      const current=loadLocalProfile()
      if(current)setProfile(current)
      else void recoverLocalProfile().then(setProfile)
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  async function restoreProfile(backup:ProfileBackup,locale?:Locale) {
    const restored=backup.profile
    await saveProgress(backup.progress,restored.id,{replacePending:true})
    if(locale)savePreferences({...loadPreferences(restored.id),locale},restored.id)
    saveLocalProfile(restored)
    await saveProfileCopy(restored)
    setBackupRevision(revision=>revision+1)
    setProfile(restored)
  }
  if(profile) {
    const id=profile.id
    function editProfile(patch:Partial<ProfileDraft>) {
      const current=loadLocalProfile()??profile
      if(!current||current.id!==id)return false
      const next={...current,...patch}
      try {saveLocalProfile(next)}catch{return false}
      setProfile(next)
      return true
    }
    return <ProfileApp key={profile.id+':'+backupRevision} profile={profile} editProfile={editProfile}
      restoreProfile={restoreProfile} restored={backupRevision>0}/>
  }
  if(legacy===undefined)return <main className="profile-setup"><div className="loading"><AudioLines size={25}/> A carregar…</div></main>
  async function create(draft:ProfileDraft,locale:Locale,recover:boolean,imported?:Progress) {
    const pending={id:crypto.randomUUID(),...draft}
    const initial=imported??(recover?legacy?.progress:undefined)
    if(initial)await saveProgress(initial,pending.id)
    const existing=loadLocalProfile()
    if(existing){setProfile(existing);return}
    const prefs=recover&&legacy?legacy.prefs:defaultPrefs
    savePreferences({...prefs,locale},pending.id)
    saveLocalProfile(pending)
    await saveProfileCopy(pending)
    setProfile(pending)
  }
  return <ProfileSetup legacy={legacy} create={create} restoreProfile={restoreProfile}/>
}
type ClassProps={profile:Profile;editProfile:(patch:Partial<ProfileDraft>)=>boolean;restoreProfile:(backup:ProfileBackup)=>Promise<void>;restored:boolean}
function ProfileApp(props:ClassProps){
  const [prefs,setPrefsState]=useState(()=>loadPreferences(props.profile.id))
  const latestPrefs=useRef(prefs)
  function setPrefs(patch:Partial<Preferences>){
    const next={...latestPrefs.current,...patch}
    latestPrefs.current=next
    savePreferences(next,props.profile.id)
    setPrefsState(next)
  }
  return <LanguageContext.Provider value={prefs.locale}><StudyApp {...props} prefs={prefs} setPrefs={setPrefs}/></LanguageContext.Provider>
}
function StudyApp({profile,editProfile,restoreProfile,restored,prefs,setPrefs}:ClassProps&{prefs:Preferences;setPrefs:(patch:Partial<Preferences>)=>void}){
  const t=useT()
  const [path,setPath]=useState(getPath)
  const [ready,setReady]=useState(false)
  const [menu,setMenu]=useState(false)
  const [message,setMessage]=useState(()=>restored?t('Perfil e progresso restaurados.','Profil und Lernfortschritt wurden wiederhergestellt.'):'')
  const [progress,setProgress]=useState(freshProgress)
  const latestProgress=useRef(progress)
  const persistence=useRef(Promise.resolve())
  const main=useRef<HTMLElement>(null)
  const [nowPage,...rest]=path.split('/')
  function go(to:string){location.hash='/'+to}
  const update=useCallback((edit:(value:Progress)=>Progress)=>{
    const next=edit(latestProgress.current)
    if(next===latestProgress.current)return
    latestProgress.current=next
    stageProgress(next,profile.id)
    setProgress(next)
    persistence.current=persistence.current.catch(()=>{}).then(()=>saveProgress(next,profile.id)).catch(()=>setMessage('O navegador não conseguiu guardar o progresso. Podes exportá-lo nas Definições.'))
  },[profile.id])
  useEffect(()=>{
    let active=true
    void audioAssets()
    extensionReady??=loadExtension().catch(()=>{})
    Promise.all([loadProgress(profile.id),extensionReady]).then(([p])=>{if(active){latestProgress.current=p;setProgress(p);setReady(true)}})
    return ()=>{active=false}
  },[profile.id])
  useEffect(()=>{
    const change=()=>{stopAudio();setPath(getPath());setMenu(false);setMessage('');window.scrollTo(0,0);main.current?.focus({preventScroll:true})}
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  useEffect(()=>{
    if(!menu)return
    const esc=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenu(false)}
    window.addEventListener('keydown',esc)
    return ()=>window.removeEventListener('keydown',esc)
  },[menu])
  useEffect(()=>{
    document.documentElement.dataset.theme=prefs.dark?'dark':'light'
    document.documentElement.lang=localeTag(prefs.locale)
  },[prefs.dark,prefs.locale])
  useEffect(()=>{
    if(!message)return
    const timer=setTimeout(()=>setMessage(''),8500)
    return ()=>clearTimeout(timer)
  },[message])
  const activeLesson=nowPage==='aula'?lessons.find(lesson=>lesson.id===rest[0]):undefined
  const active=activeLesson?{a1:'curso',teacher:'professora',hotel:'hotelaria'}[activeLesson.track]:
    nowPage==='inicio'&&profile.teacher?'sala-professora':nowPage
  const navItem=navigation.flatMap(group=>group.items).find(item=>item.key===active)
  const navLabel=t(navItem?.name??'Centro de estudo',navItem?.de)
  useEffect(()=>{document.title=navLabel+' · Deutsch mit Tatiana'},[navLabel])
  const name=profile.name
  const avatar=avatarFor(profile.avatar)
  return <Context.Provider value={{progress,prefs,profile,editProfile,go,update,setPrefs,alert:setMessage,restoreProfile:async backup=>{
    await persistence.current
    await restoreProfile(backup)
  },log:(id,skill,ok,label,correction,reasoning)=>update(old=>updatePractice(old,id,skill,ok,label,correction,undefined,reasoning))}}>
    <a className="skip" href="#main" onClick={event=>{event.preventDefault();main.current?.focus()}}>{t('Saltar para o conteúdo','Zum Inhalt springen')}</a>
    <div className={'app-shell'+(profile.teacher?' teacher-shell':'')}>
      {menu&&<button className="menu-shade" aria-label={t('Fechar menu','Menü schließen')} onClick={()=>setMenu(false)}/>}
      <aside className={'sidebar '+(menu?'open':'')} id="navigation">
        <a href={href('inicio')} className="brand" onClick={()=>setMenu(false)}><img src="./icon.svg" width="39" height="39" alt=""/><span><b>Deutsch</b><small>mit Tatiana</small></span></a>
        <nav aria-label={t('Navegação principal','Hauptnavigation')}>
          {navigation.map(group=><div className="nav-group" key={group.label}>
            <p>{t(group.label)}</p>
            {group.items.filter(({key})=>key==='sala-professora'?profile.teacher:key!=='inicio'||!profile.teacher)
              .map(({key,name,de,icon:Icon})=><a key={key} href={href(key)} aria-current={active===key?'page':undefined} onClick={()=>setMenu(false)}><Icon size={18}/><span>{t(name,de)}</span></a>)}
          </div>)}
        </nav>
        <a className="sidebar-bottom" href={href('perfis')}><Avatar id={avatar.id}/><div><b>{name}</b><small>{profile.teacher?t('Professora','Lehrerin'):t('Perfil pessoal','Persönliches Profil')}</small></div></a>
      </aside>
      <div className="main-shell">
        <header className="toolbar">
          <div className="toolbar-left"><button className="icon-button plain menu-toggle" aria-label={menu?t('Fechar menu','Menü schließen'):t('Abrir menu','Menü öffnen')} aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{menu?<X size={23}/>:<Menu size={23}/>}</button>
            <span className="toolbar-location">{navLabel}</span>
          </div>
          <div className="toolbar-right">
            <label className="toolbar-select"><Languages size={17}/><select aria-label={t('Idioma da página','Sprache der Oberfläche')} value={prefs.locale} onChange={event=>setPrefs({locale:event.target.value==='de'?'de':'pt'})}><option value="pt" lang="pt-PT">Português</option><option value="de" lang="de">Deutsch</option></select></label>
            <button type="button" className="icon-button plain theme-toggle" aria-label={prefs.dark?t('Ativar modo claro','Helles Design einschalten'):t('Ativar modo escuro','Dunkles Design einschalten')} onClick={()=>setPrefs({dark:!prefs.dark})}>{prefs.dark?<Sun size={20}/>:<Moon size={20}/>}</button>
            <a className="toolbar-avatar-link" href={href('perfis')} title={name} aria-label={t('Abrir perfil pessoal','Persönliches Profil öffnen')}><Avatar id={avatar.id}/></a>
          </div>
        </header>
        <main className="main-content" id="main" ref={main} tabIndex={-1}>
          <Suspense fallback={<div className="loading"><AudioLines size={25}/> {t('A carregar a secção…','Abschnitt wird geladen …')}</div>}>
            {ready?<Screen section={nowPage} parts={rest} key={nowPage==='sala-professora'?nowPage:path}/>:<div className="loading"><AudioLines size={25}/> {t('A carregar o teu espaço de estudo…','Dein Lernbereich wird geladen …')}</div>}
          </Suspense>
        </main>
      </div>
    </div>
    {message&&<div className="toast" role="status"><CircleAlert size={20}/><span>{t(message)}</span><button className="icon-button plain" aria-label={t('Fechar aviso','Hinweis schließen')} onClick={()=>setMessage('')}><X size={18}/></button></div>}
  </Context.Provider>
}
function Screen({section,parts}:{section:string;parts:string[]}){
  const t=useT()
  const {progress,profile}=useApp()
  const rest=decode(parts[0])
  if(profile.teacher&&(section==='inicio'||section==='sala-professora'))return <TeacherPage studentId={rest==='aluno'?decode(parts[1]):undefined}/>
  if(section==='inicio'||section==='sala-professora')return <Dashboard/>
  if(section==='professora'||section==='curso'||section==='hotelaria')return <Course track={section==='professora'?'teacher':section==='curso'?'a1':'hotel'}/>
  if(section==='aula'){
    const lesson=lessons.find(l=>l.id===rest)
    if(lesson)return <LessonPage lesson={lesson} start={parts[1]}/>
  }
  if(section==='falar')return <Pronunciation target={rest}/>
  if(section==='ouvir')return <Listening target={rest}/>
  if(section==='vocabulario')return <Dictionary target={rest}/>
  if(section==='gramatica')return <GrammarPage target={rest}/>
  if(section==='conversa')return <Conversation target={rest}/>
  if(section==='jogos')return <GameCenter target={rest}/>
  if(section==='turma')return <GroupGames mode={rest}/>
  if(section==='a2')return <A2Course unitId={rest} practice={parts[1]==='pratica'}/>
  if(section==='desafios')return rest==='atribuido'?<AssignedChallenge token={parts[1]??''}/>:<Challenges target={rest}/>
  if(section==='perfis')return <ProfilePage/>
  if(section==='laboratorio')return <LearningTool name={rest} challenge={parts[1]==='desafio'}/>
  if(section==='testes')return <TestCenter daily={rest==='diario'} review={rest==='revisao'?Number(parts[1]):undefined} back={rest==='diario'?'inicio':'testes'}/>
  if(section==='erros')return <Mistakes/>
  if(section==='progresso')return <ProgressPage/>
  if(section==='biblioteca')return <Library target={rest}/>
  if(section==='definicoes')return <SettingsPage/>
  return <><PageHeader title={t("Página indisponível")} description={t("Abre uma secção no menu ou retoma a aula.")}/><a className="button primary" href={href('aula/'+progress.recent)}>{t("Retomar a aula")}</a></>
}

if(import.meta.env.PROD&&'serviceWorker' in navigator) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.info('Modo offline indisponível.',error)))
}
createRoot(document.getElementById('root')!).render(<App/>)
