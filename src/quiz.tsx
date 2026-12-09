import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronRight, ClipboardList, RotateCcw, Timer, Trophy } from 'lucide-react'
import { Bar, Feedback, PageHeader, Sound, Tag, href, useApp } from './components'
import { buildQuestions, checkAnswer, modes, type Mode, type Question } from './questions'
import { byId } from './curriculum'
import { lessons, revisions, trackNames, type Lesson } from './data/courses'
import { MINUTE } from './language'
import { isAssignedActivity, type QuizAnswer, type Result } from './storage'
import { localeTag, useLocale, useT } from './i18n'

type QuizOptions={items:Question[];title:string;back:string;minutes?:number;lesson?:string;test?:boolean;activity?:string;historyActivity?:string;onRestart?:()=>void;onBack?:()=>void}
export function Quiz({items,title,back,minutes,lesson,test,activity,historyActivity,onRestart,onBack}:QuizOptions){
  const {update,log}=useApp()
  const t=useT(),locale=useLocale()
  const [index,setIndex]=useState(0)
  const [input,setInput]=useState('')
  const [arranged,setArranged]=useState<number[]>([])
  const [checked,setChecked]=useState<{correct:boolean;note:string}|null>(null)
  const [correct,setCorrect]=useState(0)
  const [corrections,setCorrections]=useState<Result['corrections']>([])
  const [answers,setAnswers]=useState<QuizAnswer[]>([])
  const [finished,setFinished]=useState<Result|null>(null)
  const start=useRef(Date.now())
  const saved=useRef(false)
  const advance=useRef<HTMLButtonElement>(null)
  const nextHeading=useRef<HTMLHeadingElement>(null)
  const [remaining,setRemaining]=useState(minutes?minutes*60:0)
  const q=items[index]
  const a2=activity==='a2-practice'||activity==='a2-review'
  const assigned=isAssignedActivity(activity)
  const choiceText=(text:string)=>q?.id.startsWith('ler-')?t(text):text
  const response=q?.order?arranged.map(i=>q.order![i]).join(' '):input.trim()
  useEffect(()=>{
    if(!minutes||finished)return
    const timer=window.setInterval(()=>setRemaining(Math.max(0,minutes*60-Math.floor((Date.now()-start.current)/1000))),1000)
    return ()=>window.clearInterval(timer)
  },[minutes,finished])
  useEffect(()=>{if(checked)advance.current?.focus()},[checked])
  useEffect(()=>{if(index)nextHeading.current?.focus()},[index])
  function finish(){
    if(saved.current)return
    saved.current=true
    const total=index+(checked?1:0)
    const recordedActivity=historyActivity??activity
    const result:Result={id:crypto.randomUUID(),title,...(recordedActivity?{activity:recordedActivity}:{}),date:Date.now(),correct,total,corrections,...(assigned?{answers}:{})}
    setFinished(result)
    if(!total)return
    update(p=>{
      let history=p.history
      if(test||historyActivity){
        let remainingResults=100
        history=[result,...history].filter(item=>isAssignedActivity(item.activity)||remainingResults-- > 0)
      }
      return {...p,history,minutes:p.minutes+Math.max(1,Math.round((Date.now()-start.current)/MINUTE)),
        lessons:lesson&&total===items.length&&correct/total>=0.65?[...new Set([...p.lessons,lesson])]:p.lessons}
    })
  }
  function check(value:string) {
    if(checked||!value.trim())return
    setInput(value)
    const verdict=checkAnswer(q,value)
    setChecked(verdict)
    log(q.id,q.skill,verdict.correct,q.stem??q.reveal??q.prompt,q.answer,{pt:q.explanation,...(q.explanationDE?{de:q.explanationDE}:{})})
    if(assigned)setAnswers(items=>[...items,{prompt:q.prompt,answer:value,expected:q.answer,correct:verdict.correct,
      explanation:q.explanation,explanationDE:q.explanationDE,promptLocale:q.promptLocale??'de',stem:q.stem,audio:q.audio}])
    if(verdict.correct)setCorrect(n=>n+1)
    else setCorrections(lines=>[...lines,{prompt:q.stem??q.reveal??q.prompt,answer:value,expected:q.answer,explanation:q.explanation,...(q.explanationDE?{explanationDE:q.explanationDE}:{}),...(q.id.startsWith('ler-')?{localizeChoices:true}:{})}])
  }
  if(finished) {
    const percent=finished.total?Math.round(finished.correct/finished.total*100):0
    return <><PageHeader back={back} title={title} description={t("Resumo da sessão")}/><div className="panel quiz-result">
      <span className="feature-icon amber big"><Trophy size={30}/></span>
      <h2>{finished.total?t("Sessão terminada"):t("Sessão interrompida")}</h2>
      <p>{t(`${finished.correct} de ${finished.total} respostas certas`,`${finished.correct} von ${finished.total} Antworten richtig`)}</p>
      <div className="score"><strong>{percent}%</strong>{test&&<><span>·</span><strong>{(finished.total?finished.correct/finished.total*20:0).toLocaleString(localeTag(locale),{maximumFractionDigits:1})} / 20</strong></>}</div>
      {lesson&&<p>{finished.total===items.length&&percent>=65?t("Aula concluída."):t("Completa a sessão com pelo menos 65% de respostas certas para concluir a aula.")}</p>}
      <div className="actions">{onRestart&&<button className="button outline" onClick={onRestart}><RotateCcw size={17}/>{' '}{t("Novo treino")}</button>}
        {onBack?<button className="button primary" onClick={onBack}>{t("Voltar")} <ArrowRight size={17}/></button>:<a className="button primary" href={href(back)}>{t("Voltar")}{' '}<ArrowRight size={17}/></a>}
      </div>
    </div>
    {!!corrections.length&&<section className="panel standard-panel"><h2>{t("Matéria a rever")}</h2>{corrections.map((item,i)=><div className="correction" key={i}><strong>{t(item.prompt)}</strong><p>{t('A tua resposta','Deine Antwort')} · {item.localizeChoices?t(item.answer):item.answer}</p><p>{t('Resposta modelo','Musterlösung')} · <b>{item.localizeChoices?t(item.expected):item.expected}</b></p><p>{t(item.explanation,item.explanationDE)}</p></div>)}</section>}</>
  }
  if(!q)return <><PageHeader back={back} title={title} description={t("Escolhe outro tipo de exercício ou inclui mais matéria.")}/><a className="button primary" href={href(back)}>{t("Voltar")}</a></>
  return <><PageHeader back={back} label={test?t("AVALIAÇÃO"):t("TREINO")} title={title} description={t("Responde e vê a correção de cada exercício.")}/>
    <section className="panel quiz-card">
      <div className="quiz-meta"><Tag>{t(q.skill)}</Tag><span>{index+1} {t('de','von')} {items.length}</span>{minutes&&<span className="timer"><Timer size={17}/>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}</div>
      <Bar value={100*(index+Number(!!checked))/items.length} label={t("Exercícios respondidos")}/>
      <h2 ref={nextHeading} tabIndex={-1} lang={q.promptLocale?localeTag(q.promptLocale):activity?'de':undefined}>{q.promptLocale?q.prompt:t(q.prompt)}</h2>
      {q.stem&&<p className="quiz-stem" lang={a2?'de':undefined}>{t(q.stem)}</p>}
      {q.audio&&<div className="actions"><Sound text={q.audio} label={t("Ouvir o enunciado")}/><Sound text={q.audio} rate={0.65} label={t("Ouvir devagar")}/></div>}
      {q.options?<div className="quiz-options">{q.options.map((option,i)=><button key={option} lang={a2?'de':undefined} disabled={!!checked} className={'choice '+(checked?option===q.answer?'right':option===input?'incorrect':'':'')} onClick={()=>check(option)}><span className="choice-key">{String.fromCharCode(65+i)}</span>{choiceText(option)}{checked&&option===q.answer&&<Check size={19}/>}</button>)}</div>
        :<form onSubmit={event=>{event.preventDefault();check(response)}}>
          {q.order?<><div className="word-order" aria-label={t("Palavras ordenadas")}>{arranged.map(i=><button type="button" className="button outline compact" key={i} disabled={!!checked} onClick={()=>setArranged(prev=>prev.filter(item=>item!==i))}>{q.order![i]}</button>)}</div>
            <div className="actions order-bank">{q.order.map((word,i)=><button type="button" className="button outline compact" key={i} disabled={!!checked||arranged.includes(i)} onClick={()=>setArranged(prev=>[...prev,i])}>{word}</button>)}</div></>
            :<label className="field">{q.skill==='compreensão oral'?t("O que ouviste?"):t("A tua resposta")}<input lang="de" autoComplete="off" disabled={!!checked} value={input} onChange={event=>setInput(event.target.value)} placeholder={t("Escreve aqui…")}/></label>}
          {!checked&&<button className="button primary" disabled={!response||(q.order&&arranged.length!==q.order.length)}>{t("Verificar")}{' '}<Check size={17}/></button>}
        </form>}
      {checked&&<><Feedback ok={checked.correct}><strong>{checked.correct?t("Muito bem!"):t("Compara com a resposta modelo")}</strong><p>{t(q.explanation,q.explanationDE)}</p>{(!checked.correct||activity)&&<p>{t('Resposta certa','Richtige Antwort')} · <b lang={activity?'de':undefined}>{choiceText(q.answer)}</b></p>}{checked.note&&<p>{t(checked.note)}</p>}</Feedback>
        {a2&&q.reveal&&q.reveal!==q.answer&&<p lang="de" className="a2-quiz-model">{q.reveal}</p>}
        {q.reveal&&(activity||q.skill!=='vocabulário')&&<Sound text={q.reveal} label={t("Ouvir a resposta modelo")}/>}
        <button ref={advance} className="button primary quiz-next" onClick={()=>{if(index===items.length-1||minutes&&remaining===0)finish();else{setIndex(i=>i+1);setChecked(null);setInput('');setArranged([])}}}>{index===items.length-1||minutes&&remaining===0?t("Ver resultado"):t("Avançar")} <ArrowRight size={18}/></button>
      </>}
      {minutes&&!finished&&<div className="end-session"><button className="text-button" onClick={finish}>{t("Terminar a sessão")}</button></div>}
    </section></>
}

export function TestCenter({daily=false,review,initialMode,preselected,sessionTitle,back='testes'}:{daily?:boolean;review?:number;initialMode?:Mode;preselected?:Lesson[];sessionTitle?:string;back?:string}){
  const t=useT()
  const {progress,prefs}=useApp()
  const setForReview=review===undefined?undefined:revisions[review]
  const preset=preselected??(setForReview?lessons.filter(lesson=>setForReview.ids.includes(lesson.id)):undefined)
  const [selected,setSelected]=useState<string[]>(preset?.map(item=>item.id)??[])
  const [mode,setMode]=useState<Mode>(initialMode??'mixed')
  const [count,setCount]=useState(12)
  const [run,setRun]=useState<{items:Question[];id:number}|null>(null)
  const title=sessionTitle??(daily?t('Treino diário'):setForReview?t('Revisão A1 ·')+' '+t(setForReview.label):t('Testes e avaliações'))
  const preferred=Object.values(progress.practice).filter(x=>x.next<=Date.now()||x.streak===0).sort((a,b)=>a.next-b.next||b.wrong-a.wrong).flatMap(x=>{const e=byId.get(x.id);return e?[e]:[]})
  const start=()=>setRun({items:buildQuestions(daily?lessons:selected.length?lessons.filter(lesson=>selected.includes(lesson.id)):lessons.filter(l=>l.track==='a1'),mode,daily?Math.min(90,prefs.duration*3):count,preferred),id:Date.now()})
  if(run)return <Quiz key={run.id} items={run.items} title={title} back={back} test={!daily&&!initialMode} minutes={daily?prefs.duration:undefined} onRestart={()=>setRun(null)}/>
  return <><PageHeader title={title} description={daily?t("Revê primeiro as palavras em que tiveste mais dificuldade."):preset?t("Escolhe o formato e começa quando estiveres pronta."):t("Escolhe a matéria e pratica a compreensão oral, a leitura e a escrita.")}/>
    <div className="panel standard-panel">
      <div className="panel-title"><span className="feature-icon blue"><ClipboardList size={23}/></span><div><h2>{daily?t(`${prefs.duration} minutos de prática`,`${prefs.duration} Minuten Übung`):t("Preparar a sessão")}</h2><p>{daily?t(`${new Set(preferred.map(e=>e.id)).size} entradas prioritárias para rever`,`${new Set(preferred.map(e=>e.id)).size} Einträge zur vorrangigen Wiederholung`):t("Sem módulos selecionados, o teste abrange o percurso A1.")}</p></div></div>
      <div className="field-grid"><label className="field">{t("Tipo de exercício")}<select value={mode} onChange={event=>setMode(event.target.value as Mode)}>{Object.entries(modes).map(([id,label])=><option key={id} value={id}>{t(label)}</option>)}</select></label>
      {!daily&&<label className="field">{t("Número máximo de perguntas")}<select value={count} onChange={event=>setCount(Number(event.target.value))}>{[6,12,20,30].map(n=><option key={n}>{n}</option>)}</select></label>}</div>
      {!daily&&<details className="lesson-picker" open={!!preset}>
        <summary>{t("Selecionar matéria")}{' '}{selected.length>0&&`(${selected.length})`}</summary>
        {Object.entries(trackNames).map(([track,name])=><fieldset key={track}><legend>{t(name)}</legend>{lessons.filter(l=>l.track===track).map(l=><label key={l.id}><input type="checkbox" checked={selected.includes(l.id)} onChange={()=>setSelected(old=>old.includes(l.id)?old.filter(id=>id!==l.id):[...old,l.id])}/>{t(l.title)}</label>)}</fieldset>)}
      </details>}
      <button className="button primary" onClick={start}>{t("Começar")}{' '}<ArrowRight size={18}/></button>
      {daily&&<a href={href('definicoes')} className="text-button">{t("Ajustar duração")}{' '}<ChevronRight size={16}/></a>}
    </div>
    {!daily&&!preset&&<section className="panel standard-panel"><h2>{t("Simulações A1")}</h2><p>{t("Exercícios originais inspirados nos objetivos de Start Deutsch 1.")}</p><div className="link-list">{revisions.map((item,i)=><a key={item.review} href={href('testes/revisao/'+i)}>{t("Revisão")}{' '}{i+1} · {t(item.label)}<ChevronRight size={18}/></a>)}<a href={href('falar')}>{t("Simulação oral com autoavaliação")}{' '}<ChevronRight size={18}/></a></div></section>}
  </>
}
