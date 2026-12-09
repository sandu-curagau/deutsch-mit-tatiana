import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AudioLines, BookCopy, BookOpen, ChartNoAxesCombined, CircleAlert, ClipboardCheck, Gamepad2, GraduationCap, Headphones, House, Languages, LibraryBig, Menu, MessageCircle, Mic, Moon, Settings, Sun, X, Hotel, UsersRound } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './styles.css'
import { Dashboard } from './dashboard'
import { Context, href, PageHeader, useApp } from './components'
import { updatePractice, loadPreferences, savePreferences, loadProgress, saveProgress, stageProgress, freshProgress, type Preferences, type Progress } from './storage'
import { lessons } from './data/courses'
import { TestCenter } from './quiz'
import { audioAssets, stopAudio } from './audio'
import { loadExtension } from './curriculum'
import { LanguageContext, localeTag, useT } from './i18n'
import { initialProfiles, loadActiveProfile, loadRoster, type Profile } from './profiles'
import { ProfilePage } from './profile-page'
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
    {key:'perfis',name:'Perfis da turma',icon:UsersRound},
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
  const [roster,setRoster]=useState(loadRoster)
  const [selected,setSelected]=useState(loadActiveProfile)
  const profile=roster.find(item=>item.id===selected)??initialProfiles[0]
  function choose(id:string) {
    const next=roster.find(person=>person.id===id)
    if(id===profile.id||!next)return
    stopAudio()
    try {localStorage.setItem('dmt-active-profile',id)}catch{}
    // Keep an assignment invitation open, but start a new session under the selected profile.
    const target=next.teacher?'sala-professora':getPath().startsWith('desafios/atribuido/')?getPath():'inicio'
    history.replaceState(null,'','#/'+target)
    setSelected(id)
    window.scrollTo(0,0)
  }
  function add(name:string){
    if(!name.trim()||name.trim().length>60)return false
    const person={id:'custom-'+crypto.randomUUID(),name:name.trim()}
    const next=[...roster,person]
    try {localStorage.setItem('dmt-class-profiles',JSON.stringify(next.filter(item=>item.id.startsWith('custom-'))))}
    catch{return false}
    setRoster(next)
    return true
  }
  return <ProfileApp key={profile.id} profile={profile} roster={roster} choose={choose} add={add}/>
}
type ClassProps={profile:Profile;roster:Profile[];choose:(id:string)=>void;add:(name:string)=>boolean}
function ProfileApp(props:ClassProps){
  const [prefs,setPrefsState]=useState(()=>loadPreferences(props.profile.id,props.profile.name))
  const latestPrefs=useRef(prefs)
  function setPrefs(patch:Partial<Preferences>){
    const next={...latestPrefs.current,...patch}
    latestPrefs.current=next
    savePreferences(next,props.profile.id)
    setPrefsState(next)
  }
  return <LanguageContext.Provider value={prefs.locale}><StudyApp {...props} prefs={prefs} setPrefs={setPrefs}/></LanguageContext.Provider>
}
function StudyApp({profile,roster,choose,add,prefs,setPrefs}:ClassProps&{prefs:Preferences;setPrefs:(patch:Partial<Preferences>)=>void}){
  const t=useT()
  const [path,setPath]=useState(getPath)
  const [ready,setReady]=useState(false)
  const [menu,setMenu]=useState(false)
  const [message,setMessage]=useState('')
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
  const name=prefs.name||profile.name
  const avatar=avatarFor(profile.id,prefs.avatar)
  return <Context.Provider value={{progress,prefs,profileName:profile.name,go,update,setPrefs,alert:setMessage,log:(id,skill,ok,label,correction,reasoning)=>update(old=>updatePractice(old,id,skill,ok,label,correction,undefined,reasoning))}}>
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
            <label className="toolbar-select profile-select"><UsersRound size={17}/><select aria-label={t('Escolher perfil','Profil auswählen')} value={profile.id} onChange={event=>choose(event.target.value)}>{roster.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
            <button type="button" className="icon-button plain theme-toggle" aria-label={prefs.dark?t('Ativar modo claro','Helles Design einschalten'):t('Ativar modo escuro','Dunkles Design einschalten')} onClick={()=>setPrefs({dark:!prefs.dark})}>{prefs.dark?<Sun size={20}/>:<Moon size={20}/>}</button>
            <a className="toolbar-avatar-link" href={href('perfis')} aria-label={t('Abrir perfil pessoal','Persönliches Profil öffnen')}><Avatar id={avatar.id}/></a>
          </div>
        </header>
        <main className="main-content" id="main" ref={main} tabIndex={-1}>
          <Suspense fallback={<div className="loading"><AudioLines size={25}/> {t('A carregar a secção…','Abschnitt wird geladen …')}</div>}>
            {ready?<Screen section={nowPage} parts={rest} key={path} profile={profile} roster={roster} choose={choose} add={add}/>:<div className="loading"><AudioLines size={25}/> {t('A carregar o teu espaço de estudo…','Dein Lernbereich wird geladen …')}</div>}
          </Suspense>
        </main>
      </div>
    </div>
    {message&&<div className="toast" role="status"><CircleAlert size={20}/><span>{t(message)}</span><button className="icon-button plain" aria-label={t('Fechar aviso','Hinweis schließen')} onClick={()=>setMessage('')}><X size={18}/></button></div>}
  </Context.Provider>
}
function Screen({section,parts,profile,roster,choose,add}:ClassProps&{section:string;parts:string[]}){
  const t=useT()
  const {progress}=useApp()
  const rest=decode(parts[0])
  if(profile.teacher&&(section==='inicio'||section==='sala-professora'))return <TeacherPage profile={profile} roster={roster}/>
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
  if(section==='desafios')return rest==='atribuido'?<AssignedChallenge token={parts[1]??''} profile={profile}/>:<Challenges target={rest}/>
  if(section==='perfis')return <ProfilePage profile={profile} roster={roster} choose={choose} add={add}/>
  if(section==='laboratorio')return <LearningTool name={rest} challenge={parts[1]==='desafio'}/>
  if(section==='testes')return <TestCenter daily={rest==='diario'} review={rest==='revisao'?Number(parts[1]):undefined} back={rest==='diario'?'inicio':'testes'}/>
  if(section==='erros')return <Mistakes/>
  if(section==='progresso')return <ProgressPage profile={profile}/>
  if(section==='biblioteca')return <Library target={rest}/>
  if(section==='definicoes')return <SettingsPage/>
  return <><PageHeader title={t("Página indisponível")} description={t("Abre uma secção no menu ou retoma a aula.")}/><a className="button primary" href={href('aula/'+progress.recent)}>{t("Retomar a aula")}</a></>
}

if(import.meta.env.PROD&&'serviceWorker' in navigator) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.info('Modo offline indisponível.',error)))
}
createRoot(document.getElementById('root')!).render(<App/>)
