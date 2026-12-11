import { useT } from './i18n'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Accessibility, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheck, Clock3, Coffee, CreditCard, GraduationCap, Headphones, Hotel, Info, MapPin, MessageCircle, Mic, Play, Search, Sparkles, Star, Volume2 } from 'lucide-react'
import { Back, Bar, Feedback, Notice, PageHeader, Recorder, SectionHeader, Sound, Tag, WordCard, href, useApp } from './components'
import { byId, entriesFor, vocabulary, wordsForLesson } from './curriculum'
import { lessons, revisions, trackNames, type Lesson, type Track } from './data/courses'
import { dialogues } from './data/dialogues'
import { grammar } from './data/grammar'
import { everydayTasks } from './data/everyday'
import { EverydayPractice } from './everyday-practice'
import { alphabet, soundGuides } from './data/phonetics'
import { Quiz, TestCenter } from './quiz'
import { buildQuestions, grammarQuestion } from './questions'
import { speak, stopAudio } from './audio'
import { shuffle } from './language'

const route:Record<Track,string>={teacher:'professora',a1:'curso',hotel:'hotelaria'}
const toolNames:Record<string,string>={profile:'Preparar apresentação oral',sounds:'Explorar o alfabeto e os sons',numbers:'Praticar números',clock:'Experimentar o relógio',calendar:'Abrir calendário',weather:'Explorar cenários meteorológicos',countries:'Explorar países e nacionalidades',germany:'Explorar o mapa da Alemanha'}
const topicDocs:Record<string,string>={
  t1:'EINHEI_1 · p. 1 · vídeos de apoio',t2:'EINHEI_1 · pp. 1–2 · vídeos de apoio',t3:'2KURSS_1 · p. 1',
  t4:'EINHEI_2 · p. 2 · vídeos de apoio',t5:'EINHEI_1 · pp. 1–3 · vídeos de apoio',t6:'2KURSS_1 · p. 1',
  t7:'3DIEMO_1 · p. 1',t8:'3DIEMO_1 · p. 1',t9:'3DIEMO_1 · p. 2',t10:'3DIEMO_1 · p. 2',
  t11:'4LNDER_1 · p. 1',t12:'1DEUTS_1 · p. 1',
}
const focus:Record<number,string>={
  1:'Entoação das afirmações e das perguntas, acento, vogais, ditongos, h, sch, st e sp.',
  2:'Pausas, perguntas de confirmação, ch e -ig, p/t/k, z e as terminações -r e -er.',
  3:'Vogais longas e curtas, ch/f/w e acento em palavras compostas.',
  4:'Acento em verbos separáveis e em palavras terminadas em -ion e -ei.',
  5:'Vogais dos grupos ü e ö.',
  6:'Sons de -er e -ern no fim das palavras e da partícula ver-.',
  7:'Contrastes entre p/t/k e b/d/g.',
  8:'Contrastes entre sons sonoros e surdos, incluindo w, f/v e s.',
  9:'H inicial e início de vogal com ataque glotal.',
  10:'CH de ich e de Bach e contraste com sch.',
  11:'As variantes do som r.',
  12:'Consoantes juntas, incluindo z, x, pf e st.',
}
export function Course({track}:{track:Track}){
  const t=useT()
  const {progress}=useApp()
  const list=lessons.filter(lesson=>lesson.track===track)
  const done=list.filter(lesson=>progress.lessons.includes(lesson.id)).length
  const descriptions={teacher:'As fichas e vídeos da professora, com explicações e exercícios originais.',a1:'Segue os 12 capítulos de Berliner Platz 1 NEU e pratica a matéria de cada unidade.',hotel:'Pratica o alemão profissional para receber, informar e ajudar hóspedes.'}
  return <><PageHeader label={track==='hotel'?t("CONTEÚDO COMPLEMENTAR"):track==='teacher'?t("PERCURSO PRIORITÁRIO"):'BERLINER PLATZ 1 NEU'} title={trackNames[track]} description={descriptions[track]}/>
    <div className="course-banner panel"><div><span className={'feature-icon '+(track==='hotel'?'green':'blue')}>{track==='hotel'?<Hotel size={24}/>:<GraduationCap size={24}/>}</span><div><h2>{t(`${done} de ${list.length}`,`${done} von ${list.length}`)} {track==='a1'?t("capítulos"):t("módulos")}{' '}{t("concluídos")}</h2><p>{done===list.length?t("Continua a praticar nas revisões."):t("Podes abrir qualquer aula e voltar quando quiseres.")}</p></div></div><Bar value={done/list.length*100} label={t("Aulas concluídas")}/></div>
    {track==='hotel'&&<div className="panel strip"><span className="feature-icon green"><MessageCircle size={23}/></span><div><h3>{t("Simulador de receção")}</h3><p>{t("Ouve o hóspede e escolhe uma resposta profissional.")}</p></div><a className="button primary" href={href('conversa/hotel-atender')}>{t("Atender hóspede")}{' '}<ArrowRight size={17}/></a></div>}
    <div className="lesson-list">{list.map((lesson,index)=>{
      const completed=progress.lessons.includes(lesson.id)
      return <div key={lesson.id}>
        <a href={href('aula/'+lesson.id)} className="panel lesson-row">
          <span className={'lesson-number '+(completed?'completed':'')}>{completed?<Check size={20}/>:String(index+1).padStart(2,'0')}</span>
          <div><h3>{t(lesson.title)}</h3><p>{t(lesson.summary)}</p><small lang="de">{lesson.german}</small></div>
          <div className="lesson-meta"><span><Clock3 size={15}/>{lesson.minutes} min</span>{lesson.pages&&<small>pp. {lesson.pages}</small>}</div><ChevronRight size={20}/>
        </a>
        {track==='a1'&&(index+1)%3===0&&<a href={href('testes/revisao/'+Math.floor(index/3))} className="review-row"><Sparkles size={18}/><span><b>Raststätte {Math.floor(index/3)+1}{' '}{t("· Revisão e teste")}</b><small>p. {revisions[Math.floor(index/3)].review}{' '}{t("· Testtraining p.")}{' '}{revisions[Math.floor(index/3)].test}</small></span><ChevronRight size={18}/></a>}
      </div>
    })}</div>
  </>
}

export function LessonPage({lesson,start}:{lesson:Lesson;start?:string}){
  const t=useT()
  const {update,progress}=useApp()
  const entries=useMemo(()=>wordsForLesson(lesson),[lesson])
  const [offset,setOffset]=useState(0)
  const session=start==='praticar'
  const chapter=lesson.track==='a1'?Number(lesson.id.split('-')[1]):undefined
  const rules=chapter?grammar.filter(item=>item.chapter===chapter):[]
  const [questions]=useState(()=>buildQuestions([lesson],'mixed',8))
  const back='aula/'+lesson.id
  const done=progress.lessons.includes(lesson.id)
  const everyday=everydayTasks[lesson.id]
  useEffect(()=>{update(p=>({...p,recent:lesson.id}))},[lesson.id,update])
  if(session)return <Quiz items={questions} title={lesson.title} back={back} lesson={lesson.id}/>
  return <><PageHeader back={route[lesson.track]} label={t(trackNames[lesson.track]).toUpperCase()} title={lesson.title} description={lesson.summary}
      action={<a className="button primary" href={href(back+'/praticar')}>{t("Praticar")}{' '}<ArrowRight size={18}/></a>}/>
    <div className="panel standard-panel lesson-intro">
      <div className="actions"><Tag tone={lesson.track==='hotel'?'green':'blue'}>{lesson.track==='a1'?t(`Capítulo ${chapter}`,`Kapitel ${chapter}`):lesson.track==='hotel'?t("Complementar"):t("Módulo da professora")}</Tag>{done&&<Tag tone="green">{t("Concluída")}</Tag>}<span className="muted"><Clock3 size={15}/> {lesson.minutes} min</span></div>
      <h2 lang="de">{lesson.german}</h2><p>{t(lesson.guide)}</p>
      {chapter&&<p><b>{t("Pronúncia do capítulo.")}</b> {t(focus[chapter])}</p>}
      {lesson.pages&&<small>{t("Berliner Platz 1 NEU · Manual pp.")}{' '}{lesson.pages.split(' / ')[0]}{' '}{t("· Exercícios pp.")}{' '}{lesson.pages.split(' / ')[1]}</small>}
      {chapter===5&&<p><a className="text-button" href="https://www.klett-sprachen.de/berliner-platz-1-neu/t-1/NP01160602701" target="_blank" rel="noreferrer">{t("Faixa oficial de amostra · Abertura da loja, exercício 8 (faixa 45)")}{' '}<ChevronRight size={16}/></a></p>}
      {topicDocs[lesson.id]&&<small>{t("Referência ·")}{' '}{topicDocs[lesson.id]}</small>}
      <div className="actions">
        {lesson.tool&&<a className="button outline" href={href('laboratorio/'+lesson.tool)}>{t(toolNames[lesson.tool])} <ChevronRight size={17}/></a>}
        <a className="button outline" href={href('ouvir/'+lesson.id)}><Headphones size={17}/>{' '}{t("Compreensão oral")}</a>
        {lesson.track==='hotel'&&<a className="button outline" href={href('conversa/hotel-atender')}><Hotel size={17}/>{' '}{t("Simular atendimento")}</a>}
      </div>
    </div>
    {everyday&&<EverydayPractice task={everyday}/>}
    {rules.length>0&&<section><SectionHeader title={t("Gramática deste capítulo")}/><div className="chip-list">{rules.map(rule=><a href={href('gramatica/'+rule.id)} className="button outline compact" key={rule.id}>{t(rule.title)}<ChevronRight size={15}/></a>)}</div></section>}
    {entries.length>0&&<section>
      <SectionHeader title={t("Cartões da aula")}/>
      <div className="card-grid">{entries.slice(offset,offset+6).map(entry=><WordCard key={entry.id} entry={entry} detail/>)}</div>
      {entries.length>6&&<Pagination offset={offset} total={entries.length} size={6} move={setOffset}/>}
    </section>}
    <div className="panel strip bottom-strip"><span className="feature-icon blue"><CircleCheck size={23}/></span><div><h3>{t("Verifica o que aprendeste")}</h3><p>{t("Treina a compreensão oral, a escrita e o vocabulário da aula.")}</p></div><a className="button primary" href={href(back+'/praticar')}>{t("Começar exercícios")}{' '}<ArrowRight size={17}/></a></div>
  </>
}
function Pagination({offset,total,size,move}:{offset:number;total:number;size:number;move:(n:number)=>void}){
  const t=useT()
  return <div className="pagination">
    <button className="button outline compact" disabled={offset===0} onClick={()=>move(Math.max(0,offset-size))}><ChevronLeft size={17}/>{' '}{t("Anteriores")}</button>
    <span>{offset+1}–{Math.min(offset+size,total)} {t('de','von')} {total}</span>
    <button className="button outline compact" disabled={offset+size>=total} onClick={()=>move(offset+size)}>{t("Seguintes")}{' '}<ChevronRight size={17}/></button>
  </div>
}

export function Dictionary({target}:{target:string}){
  const t=useT()
  const {progress,update,alert}=useApp()
  const item=byId.get(target)
  const [query,setQuery]=useState('')
  const [topic,setTopic]=useState('')
  const [list,setList]=useState('')
  const [newName,setNewName]=useState('')
  const [offset,setOffset]=useState(0)
  const filter=(str:string)=>str.toLocaleLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/\p{Diacritic}/gu,'')
  const topics=[...new Set(vocabulary.map(entry=>entry.topic))].sort((a,b)=>a.localeCompare(b,'pt'))
  const result=vocabulary.filter(entry=>(!topic||entry.topic===topic)&&(!list||progress.favorites[list]?.includes(entry.id))&&filter(entry.de+' '+entry.pt+' '+(entry.plural??'')).includes(filter(query.trim())))
  if(item)return <><PageHeader back="vocabulario" title={t("Vocabulário")} description={t("Estuda a expressão e pratica a pronúncia.")}/><div className="single"><WordCard entry={item} detail/></div></>
  return <><PageHeader title={t("Vocabulário")} description={t("Procura em alemão ou português e guarda as palavras que queres rever.")}/>
    <div className="panel search-panel"><label className="searchbox"><Search size={20}/><input aria-label={t("Pesquisar vocabulário")} value={query} onChange={event=>{setQuery(event.target.value);setOffset(0)}} placeholder={t("Pesquisar palavras ou expressões…")}/></label>
      <select aria-label={t("Filtrar por tema")} value={topic} onChange={event=>{setTopic(event.target.value);setOffset(0)}}><option value="">{t("Todos os temas")}</option>{topics.map(name=><option key={name} value={name}>{t(name)}</option>)}</select>
      <select aria-label={t("Filtrar por lista de favoritos")} value={list} onChange={event=>{setList(event.target.value);setOffset(0)}}><option value="">{t("Todas as entradas")}</option>{Object.keys(progress.favorites).map(name=><option key={name} value={name}>{name==='Favoritos'?t(name):name}</option>)}</select>
    </div>
    <details className="panel favorite-tools"><summary><Star size={16}/>{' '}{t("Criar uma lista de favoritos")}</summary><form onSubmit={event=>{
      event.preventDefault()
      const name=newName.trim()
      if(!name||Object.hasOwn(progress.favorites,name)){alert('Escolhe um nome diferente para a lista.');return}
      update(p=>({...p,favorites:{...p.favorites,[name]:[]}}));setNewName('');setList(name);setOffset(0)
    }} className="actions"><input aria-label={t("Nome da lista")} placeholder={t("Palavras difíceis")} maxLength={70} value={newName} onChange={e=>setNewName(e.target.value)}/><button className="button primary">{t("Criar lista")}</button></form></details>
    <p className="muted">{result.length} {result.length===1?t('entrada','Eintrag'):t('entradas','Einträge')}</p>
    {result.length?<div className="card-grid">{result.slice(offset,offset+12).map(entry=><WordCard key={entry.id} entry={entry} detail/>)}</div>:<div className="panel standard-panel"><h2>{t("Sem entradas")}</h2><p>{list?t("Abre um cartão, escolhe a lista e carrega na estrela para o guardar."):t("Tenta outra pesquisa ou remove um filtro.")}</p></div>}
    {result.length>12&&<Pagination offset={offset} total={result.length} size={12} move={setOffset}/>}
  </>
}

export function GrammarPage({target}:{target:string}){
  const t=useT()
  const rule=grammar.find(item=>item.id===target)
  const [training,setTraining]=useState(false)
  const [chapter,setChapter]=useState(0)
  if(rule){
    if(training)return <Quiz items={[grammarQuestion(rule)]} title={rule.title} back="gramatica" onRestart={()=>setTraining(false)}/>
    return <><PageHeader back="gramatica" label={t(`CAPÍTULO ${rule.chapter} · A1`,`KAPITEL ${rule.chapter} · A1`)} title={rule.title} description={t("Lê a explicação, ouve um exemplo e aplica a regra.")}/>
      <div className="panel standard-panel"><p className="rule-copy">{t(rule.explanation)}</p><div className="example"><strong lang="de">{rule.example}</strong><p lang="pt-PT">{rule.translation}</p><Sound text={rule.example}/></div>
      <button className="button primary" onClick={()=>setTraining(true)}>{t("Experimentar")}{' '}<ArrowRight size={17}/></button></div></>
  }
  return <><PageHeader title={t("Gramática")} description={t("Regras em português com exemplos áudio e prática, pela ordem do percurso A1.")}/>
    <label className="field small-field">{t("Capítulo")}<select value={chapter} onChange={event=>setChapter(Number(event.target.value))}><option value={0}>{t("Todos os capítulos")}</option>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{t("Capítulo")}{' '}{i+1}</option>)}</select></label>
    <div className="tile-grid">{grammar.filter(item=>!chapter||item.chapter===chapter).map(item=><a key={item.id} className="panel topic-tile" href={href('gramatica/'+item.id)}><Tag>{t("Capítulo")}{' '}{item.chapter}</Tag><h3>{t(item.title)}</h3><p lang="de">{item.example}</p><ChevronRight size={18}/></a>)}</div>
  </>
}

export function Pronunciation({target}:{target:string}){
  const t=useT()
  const {prefs,alert,log}=useApp()
  const supplied=byId.get(target)
  const [topic,setTopic]=useState('cumprimentos')
  const options=useMemo(()=>supplied?[supplied,...entriesFor([supplied.topic]).filter(e=>e.id!==supplied.id)]:entriesFor([topic]),[supplied,topic])
  const [step,setStep]=useState(0)
  const [continuous,setContinuous]=useState(false)
  const [activeSound,setActiveSound]=useState(0)
  const run=useRef(false)
  const delay=useRef<number>(0)
  const wake=useRef<()=>void>(()=>{})
  const item=options[step%options.length]
  function stop(){
    run.current=false
    clearTimeout(delay.current)
    wake.current()
    stopAudio()
  }
  useEffect(()=>()=>stop(),[])
  async function sequence(){
    setContinuous(true);run.current=true
    try {
      for(let i=step;i<options.length&&run.current;i++){
        setStep(i)
        await speak(options[i].de,{rate:prefs.rate})
        if(!run.current)break
        await new Promise<void>(resolve=>{wake.current=resolve;delay.current=window.setTimeout(resolve,3000)})
      }
    }catch(error){if((error as Error).name!=='AbortError')alert((error as Error).message)}
    finally{run.current=false;setContinuous(false)}
  }
  if(!item)return null
  const guide=soundGuides[activeSound]
  return <><PageHeader label={t("OUVE, REPETE, COMPARA")} title={t("Aprender a falar")} description={t("Pratica ao teu ritmo com um modelo alemão e gravações locais.")}/>
    <div className="panel practice-panel">
      <div className="practice-head"><span className="feature-icon lilac"><Mic size={24}/></span><div><h2>{t("Treino com a Anna")}</h2><p>{step+1} {t('de','von')} {options.length} · {t(item.topic)}</p></div>
        {!supplied&&<select aria-label={t("Selecionar tema de pronúncia")} value={topic} disabled={continuous} onChange={event=>{stopAudio();setTopic(event.target.value);setStep(0)}}>{['cumprimentos','apresentação','aula','sons','horas','países','receção','serviços'].map(name=><option key={name} value={name}>{t(name)}</option>)}</select>}
      </div>
      <div className="model-expression"><h2 lang="de">{item.de}</h2>{prefs.translation&&<p lang="pt-PT">{item.pt}</p>}{prefs.ipa&&item.ipa&&<span className="phonetic">/{item.ipa}/{item.hint&&` · ${item.hint}`}</span>}
        <div className="actions"><Sound text={item.de} label={t("Ouvir o modelo")}/><Sound text={item.de} rate={0.65} label={t("Ouvir devagar")}/>{item.example&&<Sound text={item.example} label={t("Ouvir na frase")}/>}</div>
        {continuous&&<p className="muted" role="status">{t("Ouve e repete durante a pausa.")}</p>}
      </div>
      <Recorder key={item.id} id={item.id} text={item.de} tip={item.note}/>
      <div className="practice-controls actions">
        <button className="button outline" disabled={!step||continuous} onClick={()=>{stopAudio();setStep(step-1)}}><ChevronLeft size={17}/>{' '}{t("Anterior")}</button>
        <button className="button outline" onClick={()=>continuous?stop():void sequence()}><Play size={16}/>{continuous?t("Parar sequência"):t("Reprodução contínua")}</button>
        <button className="button primary" disabled={continuous} onClick={()=>{stopAudio();setStep((step+1)%options.length)}}>{t("Seguinte")}{' '}<ChevronRight size={18}/></button>
      </div>
    </div>
    <section className="panel standard-panel"><h2>{t("Sons que merecem atenção")}</h2>
      <div className="chip-list">{soundGuides.map((item,i)=><button type="button" className={'button compact '+(i===activeSound?'primary':'outline')} key={item.label} onClick={()=>{stopAudio();setActiveSound(i)}}>{item.label}</button>)}</div>
      <div className="sound-guide">
        <div className="articulation"><MouthDiagram label={guide.label} variant={activeSound}/><b>{guide.ipa}</b></div>
        <div>
          <h3>{t(guide.label)}</h3><p>{t(guide.tip)}</p>
          <div className="actions">
            {'vowelModels' in guide?guide.vowelModels.map(({letters,word,sound})=>
              <span className="vowel-example" key={word}><small>{letters} · [{sound}]</small><Sound text={word} label={word}/></span>):
              guide.words.map(word=><Sound key={word} text={word} label={word}/>)}
          </div>
        </div>
      </div>
      {activeSound===2&&<SoundContrast onResult={(ok)=>log('sons-ch','compreensão oral',ok,'CH de ich e de Bach')}/>}
      <a href={href('laboratorio/sounds')} className="text-button">{t("Explorar o alfabeto e soletrar")}{' '}<ChevronRight size={17}/></a>
    </section>
  </>
}
function MouthDiagram({label,variant,back=false}:{label:string;variant:number;back?:boolean}){
  const t=useT()
  const raisedFront=variant===2&&!back||variant===4
  const raisedBack=variant===2&&back
  const tongue=raisedBack?'M22 58C43 63 56 50 65 34Q82 22 92 44L95 62H26Z':
    raisedFront?'M22 60C35 60 38 38 49 34Q61 31 69 47L95 60L90 67H29Z':
      'M22 58Q42 47 62 53Q77 57 95 59L90 67H29Z'
  return <svg viewBox="0 0 128 90" role="img" aria-label={t(`Esquema da posição da boca · ${label}`,`Skizze zur Mundstellung · ${label}`)}>
    <path d="M22 34Q39 17 58 21Q73 22 82 32Q92 39 103 36L104 64 92 68H26L22 59 12 55 18 48 10 41Z" fill="#ffffff85"/>
    <path d="M22 34Q39 17 58 21Q73 22 82 32Q92 39 103 36M103 64Q95 76 80 74H38Q23 70 21 59" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d={tongue} fill="#b68de0" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M10 41L22 35M12 55L22 59M24 37L24 44M25 51L25 56" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
    <circle cx={raisedBack?76:raisedFront?51:20} cy={raisedBack?30:raisedFront?30:47} r="3.5" fill="#9d541e"/>
    <path d="M37 46H17M17 46l5-3M17 46l5 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
}
function SoundContrast({onResult}:{onResult:(ok:boolean)=>void}){
  const t=useT()
  const [word,setWord]=useState(()=>shuffle(['ich','Bach','Licht','Nacht'])[0])
  const [answer,setAnswer]=useState<boolean|null>(null)
  return <div className="example"><h3>{t("Que tipo de CH ouves?")}</h3>
    <div className="articulation-pair">
      <div className="articulation"><MouthDiagram label={t("CH de ich, língua mais à frente")} variant={2}/><small>{t("[ç] · língua à frente")}</small></div>
      <div className="articulation"><MouthDiagram label={t("CH de Bach, dorso da língua mais atrás")} variant={2} back/><small>{t("[x] · língua atrás")}</small></div>
    </div>
    <div className="actions"><Sound text={word} label={t("Ouvir o som")}/>{['CH de ich','CH de Bach'].map((type,i)=><button key={type} className="button outline compact" disabled={answer!==null} onClick={()=>{const ok=(i===0)===['ich','Licht'].includes(word);setAnswer(ok);onResult(ok)}}>{type}</button>)}</div>
    {answer!==null&&<><Feedback ok={answer}><p>{t("A palavra era")}{' '}<b lang="de">{word}</b>. O {['ich','Licht'].includes(word)?t("ich-Laut [ç] forma-se mais à frente."):t("ach-Laut [x] forma-se mais atrás.")}</p></Feedback><button className="text-button" onClick={()=>{setWord(shuffle(['ich','Bach','Licht','Nacht'].filter(item=>item!==word))[0]);setAnswer(null)}}>{t("Experimentar outro som")}{' '}<ArrowRight size={16}/></button></>}
  </div>
}

export function Listening({target}:{target:string}){
  const t=useT()
  const lesson=lessons.find(item=>item.id===target)
  if(lesson)return <TestCenter preselected={[lesson]} initialMode="listen" sessionTitle={t('Escuta ·')+' '+t(lesson.title)} back="ouvir"/>
  if(target==='ditado')return <TestCenter initialMode="dictation" sessionTitle="Ditado em alemão" back="ouvir"/>
  return <><PageHeader label={t("COMPREENSÃO ORAL")} title={t("Aprender a ouvir")} description={t("Começa por reconhecer instruções e expressões. Depois, passa para diálogos e ditados.")}/>
    <div className="tile-grid">
      <a href={href('ouvir/t3')} className="panel topic-tile"><span className="feature-icon blue"><GraduationCap size={23}/></span><h3>{t("Instruções da professora")}</h3><p>{t("Ouve e escolhe a instrução correspondente.")}</p></a>
      <a href={href('ouvir/ditado')} className="panel topic-tile"><span className="feature-icon lilac"><AudioLines size={23}/></span><h3>{t("Ditado em alemão")}</h3><p>{t("Ouve e escreve o que percebeste.")}</p></a>
      <a href={href('ouvir/h1')} className="panel topic-tile"><span className="feature-icon green"><Hotel size={23}/></span><h3>{t("Escuta na receção")}</h3><p>{t("Treina perguntas e pedidos de hóspedes.")}</p></a>
    </div>
    <SectionHeader title={t("Ouvir por capítulo")}/>
    <div className="panel link-list padded">{lessons.filter(item=>item.track==='a1').map(item=><a href={href('ouvir/'+item.id)} key={item.id}><Headphones size={19}/><span><b>{t(item.title)}</b><small>{t(item.summary)}</small></span><ChevronRight size={17}/></a>)}</div>
    <Notice title={t("Áudio oficial do manual")}>{t("O pacote do livro do aluno é vendido pela Klett. O áudio do caderno de exercícios pode exigir o código do manual. Encontras os recursos oficiais na")}{' '}<a href={href('biblioteca')}>{t("biblioteca")}</a>.</Notice>
  </>
}

export function Conversation({target}:{target:string}){
  const t=useT()
  const {prefs,setPrefs,progress,update,log}=useApp()
  const scene=dialogues.find(item=>item.id===target)
  const [idx,setIdx]=useState(0)
  const [answer,setAnswer]=useState('')
  const [done,setDone]=useState(false)
  const [help,setHelp]=useState(false)
  const [oral,setOral]=useState(false)
  const [choices,setChoices]=useState(()=>scene?shuffle([scene.turns[0].reply,scene.turns[0].distractor]):[])
  const levelNames=['Principiante absoluto','A1 em aprendizagem','A1 avançado']
  if(!scene)return <><PageHeader title={t("Conversação com a Anna")} description={t("Ouve as duas vozes e pratica uma resposta adequada a cada situação.")}/>
    <label className="field small-field">{t("Nível de ajuda")}<select value={prefs.level} onChange={e=>setPrefs({level:Number(e.target.value)})}>{levelNames.map((name,i)=><option key={name} value={i}>{t(name)}</option>)}</select></label>
    <div className="tile-grid">{dialogues.map((item,i)=><a className="panel topic-tile" key={item.id} href={href('conversa/'+item.id)}><span className={'feature-icon '+(item.hotel?'green':'lilac')}>{item.hotel?<Hotel size={22}/>:i===5?<Coffee size={22}/>:i===6?<CreditCard size={22}/>:i===8?<MapPin size={22}/>:<MessageCircle size={22}/>}</span><h3>{t(item.title)}</h3><small>{progress.conversations.includes(item.id)?t("Praticado"):item.hotel?t("Hotelaria · formal"):t("A1 · diálogo guiado")}</small><ChevronRight size={18}/></a>)}</div>
  </>
  const turn=scene.turns[idx]
  const host=scene.hotel&&['hotel-atender','hotel-pedido','hotel-reclamação','hotel-pagamento','hotel-acesso'].includes(scene.id)
  function next(){
    if(idx===scene!.turns.length-1){
      setDone(true);update(p=>({...p,conversations:[...new Set([...p.conversations,scene!.id])]}))
    }else{
      const following=scene!.turns[idx+1]
      setChoices(shuffle([following.reply,following.distractor]));setIdx(idx+1);setAnswer('');setHelp(false);setOral(false)
    }
  }
  return <><PageHeader back="conversa" label={scene.hotel?t("SIMULAÇÃO DE HOTELARIA"):t("DIÁLOGO GUIADO")} title={scene.title} description={scene.hotel?t("Usa o tratamento formal e ouve o que o interlocutor precisa."):t('Pratica uma conversa simples com a Anna.','Übe ein einfaches Gespräch mit Anna.')+' '+t(levelNames[prefs.level]??levelNames[0])+'.'}/>
    <div className="panel standard-panel dialogue">
      {done?<div className="dialogue-end"><CircleCheck size={38}/><h2>{t("Diálogo concluído")}</h2><p>{t("Podes repeti-lo com menos ajuda ou escolher outra situação.")}</p><div className="actions"><a className="button primary" href={href('conversa')}>{t("Escolher outro diálogo")}</a><button className="button outline" onClick={()=>{setIdx(0);setAnswer('');setChoices(shuffle([scene.turns[0].reply,scene.turns[0].distractor]));setDone(false)}}>{t("Repetir")}</button></div></div>:<>
        <div className="quiz-meta"><Tag>{host?t("Hóspede e receção"):t('Anna e tu','Anna und du')}</Tag><span>{idx+1} {t('de','von')} {scene.turns.length}</span></div>
        <Bar value={idx/scene.turns.length*100} label={t("Passos do diálogo")}/>
        <div className="speech-bubble"><span className="feature-icon blue"><MessageCircle size={22}/></span><div><span className="eyebrow">{host?t("HÓSPEDE"):'ANNA'}</span>
          {(prefs.level<2||help||answer)&&<h3 lang="de">{turn.cue}</h3>}{(prefs.level===0||help)&&<p lang="pt-PT">{turn.cuePt}</p>}
          <div className="actions"><Sound text={turn.cue} label={t("Ouvir")}/>{prefs.level>0&&<button className="text-button" onClick={()=>setHelp(!help)}>{help?t("Esconder ajuda"):t("Mostrar ajuda")}</button>}</div>
        </div></div>
        <h3>{t("Como respondes?")}</h3>
        <div className="quiz-options">{choices.map(choice=><button key={choice} disabled={!!answer} className={'choice '+(answer?choice===turn.reply?'right':choice===answer?'incorrect':'':'')} onClick={()=>{
          setAnswer(choice);log(scene.id+'-'+idx,'compreensão oral',choice===turn.reply,turn.cue,turn.reply,{pt:turn.tip})
        }}><span lang="de">{choice}</span></button>)}</div>
        {answer&&<><Feedback ok={answer===turn.reply}><strong>{answer===turn.reply?t("Boa escolha"):t("Ouve a resposta modelo")}</strong><p>{t(turn.tip)}</p><p lang="de">{turn.reply}</p><p lang="pt-PT">{turn.replyPt}</p></Feedback>
          <div className="actions"><Sound text={turn.reply} voice="gast" label={t("Ouvir a resposta")}/><button className="button outline" onClick={()=>setOral(!oral)}><Mic size={17}/>{' '}{t("Responder em voz alta")}</button><button className="button primary" onClick={next}>{idx===scene.turns.length-1?t("Concluir diálogo"):t("Continuar")} <ArrowRight size={17}/></button></div>
          {oral&&<Recorder key={idx} id={scene.id+'-'+idx} text={turn.reply} tip={t(turn.tip)}/>}
        </>}
      </>}
    </div>
    {scene.hotel&&<a className="text-button" href={href('hotelaria')}><Hotel size={18}/>{' '}{t("Ver aulas de hotelaria")}{' '}<ChevronRight size={18}/></a>}
  </>
}
