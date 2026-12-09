import { localeTag, useLocale, useT } from './i18n'
import { useState, type PointerEvent } from 'react'
import { ArrowRight, AudioLines, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudSnow, CloudSun, Gamepad2, Globe2, Hotel, Languages, MapPin, Mic, Puzzle, RotateCcw, Sun, Wind } from 'lucide-react'
import { Back, Feedback, PageHeader, Recorder, Sound, Tag, href, useApp } from './components'
import { dateDE, displayTime, monthNames, normalise, numberChunks, numberDE, ordinalDE, shuffle, timeDE } from './language'
import { alphabet } from './data/phonetics'
import { countries, countryOrigin, neighbours, states } from './data/geography'
import maps from './data/map-paths.json'
import { byId } from './curriculum'
import { TestCenter } from './quiz'

const rand=(max:number)=>Math.floor(Math.random()*max)
const steps=Array.from({length:12},(_,i)=>i*5)
const minutesFormat=(minute:number)=>String(minute).padStart(2,'0')
const labNames:Record<string,[string,string]> = {
  numbers:['Os números em alemão','Ouve números de zero a um milhão. Experimenta escrever e repetir o que ouves.'],
  clock:['Relógio alemão','Move os ponteiros, ouve as horas e compara a forma formal com a forma informal.'],
  calendar:['Calendário e datas','Explora datas e dias da semana, ou descobre no calendário a data que ouviste.'],
  weather:['Estações e meteorologia','Ouve como se descreve o tempo e identifica o cenário certo.'],
  countries:['Países, nacionalidades e línguas','Explora as bandeiras e ouve os nomes e as nacionalidades em alemão.'],
  germany:['Mapa da Alemanha','Seleciona um estado federado para ouvir o seu nome, a capital e outras cidades.'],
  sounds:['Alfabeto e soletração','Ouve as 26 letras, Ä, Ö, Ü e ß em separado e em palavras.'],
  profile:['A minha apresentação','Prepara uma apresentação oral com os dados que quiseres partilhar.'],
}

export function LearningTool({name,challenge=false}:{name:string;challenge?:boolean}){
  const t=useT()
  const tool=labNames[name]
  if(!tool)return <><PageHeader title={t("Ferramenta indisponível")} description={t("Escolhe outro exercício no menu de jogos.")}/><Back to="jogos"/></>
  const content={
    numbers:<Numbers challenge={challenge}/>,clock:<ClockTool challenge={challenge}/>,calendar:<Calendar challenge={challenge}/>,
    weather:<Weather/>,countries:<Countries initialGame={challenge}/>,germany:<Germany/>,sounds:<Alphabet/>,profile:<Profile/>,
  }[name]
  return <><PageHeader back={challenge?'jogos':'professora'} title={tool[0]} description={tool[1]}/>{content}</>
}

function Numbers({challenge}:{challenge:boolean}){
  const t=useT()
  const locale=localeTag(useLocale())
  const {log}=useApp()
  const [scale,setScale]=useState(100)
  const [num,setNum]=useState(21)
  const [mode,setMode]=useState(challenge?'identificar':'explorar')
  const [answer,setAnswer]=useState('')
  const [done,setDone]=useState<boolean|null>(null)
  const [score,setScore]=useState(0)
  const [attempts,setAttempts]=useState(0)
  const choicesFor=(n:number,max:number)=>shuffle([n,...shuffle(Array.from({length:Math.min(max+1,60)},(_,i)=>(n+i-28+max+1)%(max+1)).filter(x=>x!==n)).slice(0,3)])
  const [choices,setChoices]=useState(()=>choicesFor(num,100))
  const [tableStart,setTableStart]=useState(0)
  function newNumber(max=scale){
    const candidate=rand(max+1)
    const n=candidate===num?(candidate+1)%(max+1):candidate
    setNum(n);setChoices(choicesFor(n,max));setDone(null);setAnswer('')
  }
  function verify(value:string){
    const expected=mode==='escrever'?numberDE(num):String(num)
    const numeric=mode==='identificar'&&Number(value)===num
    const ok=numeric||normalise(value)===normalise(expected)
    setDone(ok);setScore(old=>old+Number(ok));setAttempts(old=>old+1)
    log(numberDE(num),'compreensão oral',ok,numberDE(num),expected)
  }
  const utterance=numberDE(num)
  return <><div className="panel standard-panel">
    <div className="field-grid"><label className="field">{t("Atividade")}<select value={mode} onChange={event=>{setMode(event.target.value);newNumber()}}><option value="explorar">{t("Explorar")}</option><option value="identificar">{t("Ouvir e identificar")}</option><option value="escrever">{t("Ouvir e escrever")}</option><option value="repetir">{t("Ouvir e repetir")}</option></select></label>
      <label className="field">{t("Intervalo")}<select value={scale} onChange={event=>{const n=Number(event.target.value);setScale(n);newNumber(n)}}>{[20,100,200,1000,10000,1000000].map(n=><option key={n} value={n}>0 {t('a','bis')} {n.toLocaleString(locale)}</option>)}</select></label></div>
    <div className="learning-display">
      {mode==='explorar'||mode==='repetir'?<><label className="field local-field">{t("Número")}<input type="number" value={num} min={0} max={1_000_000} step={1} onChange={event=>{const n=Math.max(0,Math.min(1_000_000,Math.floor(Number(event.target.value))));setNum(n);setChoices(choicesFor(n,Math.max(scale,n)));setDone(null)}}/></label><h2 lang="de">{utterance}</h2></>:<h2>{t("Que número ouves?")}</h2>}
      <div className="actions"><Sound text={utterance} chunks={numberChunks(num)} label={t("Ouvir o número")}/><Sound text={utterance} chunks={numberChunks(num)} rate={0.65} label={t("Ouvir devagar")}/></div>
    </div>
    {mode==='repetir'&&<Recorder key={num} id={utterance} text={utterance}/>}
    {mode==='identificar'&&<div className="quiz-options">{choices.map(n=><button className={'choice '+(done!==null&&n===num?'right':'')} disabled={done!==null} key={n} onClick={()=>verify(String(n))}>{n.toLocaleString(locale)}</button>)}</div>}
    {mode==='escrever'&&<form onSubmit={event=>{event.preventDefault();verify(answer)}}><label className="field">{t("Em palavras")}<input lang="de" value={answer} disabled={done!==null} onChange={event=>setAnswer(event.target.value)}/></label><button className="button primary" disabled={!answer.trim()||done!==null}>{t("Verificar")}</button></form>}
    {done!==null&&<Feedback ok={done}><p>{num.toLocaleString(locale)} — <strong lang="de">{utterance}</strong></p><p>{num>20&&num<100?t("Nos compostos, a unidade vem antes da dezena."):t("Ouve novamente e compara os sons.")}</p></Feedback>}
    <div className="actions"><button className="button outline" onClick={()=>newNumber()}><RotateCcw size={17}/>{' '}{t("Novo número")}</button>{attempts>0&&<Tag tone="green">{score}/{attempts}{' '}{t("certas")}</Tag>}</div>
  </div>
    <div className="panel standard-panel"><h2>{t("De 0 a 200, um a um")}</h2><p>{t("Em 21, a unidade vem antes da dezena. Repara também em")}{' '}<span lang="de">sechzehn, siebzehn, dreißig, sechzig</span>{' '}{t('e','und')}{' '}<span lang="de">siebzig</span>.</p>
      <div className="number-list">{Array.from({length:Math.min(20,201-tableStart)},(_,i)=>{
        const n=tableStart+i
        return <div key={n}><b>{n}</b><span lang="de">{numberDE(n)}</span><Sound small text={numberDE(n)} label={t("Ouvir ")+n}/></div>
      })}</div>
      <div className="pagination"><button className="button outline compact" disabled={tableStart===0} onClick={()=>setTableStart(n=>n-20)}><ChevronLeft size={17}/>{' '}{t("Anteriores")}</button><span>{tableStart}–{Math.min(200,tableStart+19)}</span><button className="button outline compact" disabled={tableStart>=200} onClick={()=>setTableStart(n=>n+20)}>{t("Seguintes")}{' '}<ChevronRight size={17}/></button></div>
      <div className="example"><strong>{t("Ordinais e medidas")}</strong><p><span lang="de">{ordinalDE(1)}, {ordinalDE(2)}, {ordinalDE(3)}, {ordinalDE(21)}</span>{' '}{t("marcam ordem. Para quantidades, usa expressões como")}{' '}<span lang="de">ein Kilo Äpfel</span>.</p><div className="actions"><Sound text="Ein Kilo Äpfel, bitte."/><Sound text="Das kostet zwölf Euro fünfzig." label={t("Ouvir um preço")}/></div></div>
    </div>
  </>
}

function ClockTool({challenge}:{challenge:boolean}){
  const t=useT()
  const {log}=useApp()
  const [h,setH]=useState(8)
  const [m,setM]=useState(30)
  const [game,setGame]=useState(challenge)
  const [target,setTarget]=useState<[number,number]>(()=>[8,45])
  const [verdict,setVerdict]=useState<boolean|null>(null)
  const [informal,setInformal]=useState(true)
  const [hand,setHand]=useState<'h'|'m'>('m')
  const [drag,setDrag]=useState(false)
  function point(event:PointerEvent<SVGSVGElement>,which=hand){
    const box=event.currentTarget.getBoundingClientRect()
    const angle=(Math.atan2(event.clientX-box.left-box.width/2,-(event.clientY-box.top-box.height/2))*180/Math.PI+360)%360
    if(which==='m')setM(Math.round(angle/30)%12*5)
    else setH(previous=>previous-previous%12+Math.round(angle/30)%12)
    setVerdict(null)
  }
  const pick=(hour:number,minute:number)=>{setH(hour);setM(minute);setVerdict(null)}
  const solution=timeDE(target[0],target[1],informal)
  function validate(){
    const ok=(informal?h%12===target[0]%12:h===target[0])&&m===target[1]
    setVerdict(ok);log('hora-'+displayTime(...target),'compreensão oral',ok,solution,displayTime(...target))
  }
  return <div className="panel standard-panel">
    <div className="switch-row"><label><input type="checkbox" checked={game} onChange={event=>{setGame(event.target.checked);setVerdict(null)}}/>{' '}{t("Ouvir e acertar a hora")}</label>
      {game&&<label><input type="checkbox" checked={informal} onChange={event=>{setInformal(event.target.checked);setVerdict(null)}}/>{' '}{t("Forma informal")}</label>}</div>
    <div className="clock-layout">
      <div className="clock-area">
        <svg className="clock" viewBox="0 0 220 220" role="img" aria-label={t('Relógio analógico','Analoge Uhr')+' '+displayTime(h,m)} onPointerDown={event=>{setDrag(true);event.currentTarget.setPointerCapture(event.pointerId);point(event)}} onPointerMove={event=>{if(drag)point(event)}} onPointerUp={()=>setDrag(false)} onPointerCancel={()=>setDrag(false)}>
          <circle cx="110" cy="110" r="104" className="clock-face"/>
          {Array.from({length:12},(_,i)=>{
            const a=i/12*Math.PI*2
            return <text key={i} x={110+83*Math.sin(a)} y={110-83*Math.cos(a)} dominantBaseline="central" textAnchor="middle">{i||12}</text>
          })}
          <line className={'hour-hand '+(hand==='h'?'selected':'')} x1="110" y1="110" x2="110" y2="59" strokeLinecap="round" transform={`rotate(${(h%12)*30+m/2} 110 110)`}/>
          <line className={'minute-hand '+(hand==='m'?'selected':'')} x1="110" y1="112" x2="110" y2="40" strokeLinecap="round" transform={`rotate(${m*6} 110 110)`}/>
          <circle cx="110" cy="110" r="5" className="clock-center"/>
        </svg>
        <div className="actions centered"><button className={'button compact '+(hand==='h'?'primary':'outline')} onClick={()=>setHand('h')}>{t("Mover horas")}</button><button className={'button compact '+(hand==='m'?'primary':'outline')} onClick={()=>setHand('m')}>{t("Mover minutos")}</button></div>
      </div>
      <div className="clock-help">
        <output className="digital" aria-label={t("Relógio digital")}>{displayTime(h,m)}</output>
        <div className="field-grid"><label className="field">{t("Horas")}<select aria-label={t("Horas")} value={h} onChange={event=>pick(Number(event.target.value),m)}>{Array.from({length:24},(_,i)=><option key={i} value={i}>{minutesFormat(i)}</option>)}</select></label><label className="field">{t("Minutos")}<select aria-label={t("Minutos")} value={m} onChange={event=>pick(h,Number(event.target.value))}>{steps.map(i=><option key={i} value={i}>{minutesFormat(i)}</option>)}</select></label></div>
        {!game?<><div className="inline-sound"><div><small>{t("Formal")}</small><strong lang="de">{timeDE(h,m)}</strong></div><Sound text={timeDE(h,m)} small label={t("Ouvir hora formal")}/></div><div className="inline-sound"><div><small>{t("Informal")}</small><strong lang="de">{timeDE(h,m,true)}</strong></div><Sound text={timeDE(h,m,true)} small label={t("Ouvir hora informal")}/></div></>:<>
          <div className="actions"><Sound text={solution} label={t("Ouvir a hora para acertar")}/><button className="button primary" disabled={verdict!==null} onClick={validate}>{t("Verificar")}{' '}<Check size={17}/></button><button className="button outline" onClick={()=>{setTarget([rand(24),steps[rand(12)]]);setVerdict(null)}}>{t("Nova hora")}</button></div>
          {verdict!==null&&<Feedback ok={verdict}><p><strong lang="de">{solution}</strong> — {displayTime(...target)}{informal?t(" (no formato de 12 horas)"):''}.</p></Feedback>}
        </>}
      </div>
    </div>
    <div className="example"><strong lang="de">Halb neun</strong>{' '}{t("corresponde às 08:30. O alemão indica a metade até à próxima hora.")}
      <div className="actions">{([[9,0],[8,30],[8,45],[9,15],[8,55],[9,10]] as const).map(([hour,minute])=><button key={hour+'-'+minute} className="button outline compact" onClick={()=>{setGame(false);pick(hour,minute)}}>{displayTime(hour,minute)}</button>)}</div>
    </div>
  </div>
}

function Calendar({challenge}:{challenge:boolean}){
  const t=useT()
  const locale=localeTag(useLocale())
  const now=new Date()
  const [year,setYear]=useState(now.getFullYear())
  const [month,setMonth]=useState(now.getMonth())
  const [chosen,setChosen]=useState(now.getDate())
  const [game,setGame]=useState(challenge)
  const [target,setTarget]=useState<[number,number]>([9,month])
  const [result,setResult]=useState<boolean|null>(null)
  const {log}=useApp()
  const count=new Date(year,month+1,0).getDate()
  const first=(new Date(year,month,1).getDay()+6)%7
  const label=new Date(year,month,1).toLocaleDateString(locale,{month:'long',year:'numeric'})
  const solution=dateDE(target[0],target[1])
  function move(delta:number){
    const next=new Date(year,month+delta,1)
    setYear(next.getFullYear());setMonth(next.getMonth());setChosen(1)
  }
  function randomDate(){
    const targetMonth=rand(12)
    setTarget([rand(new Date(year,targetMonth+1,0).getDate())+1,targetMonth])
    setResult(null)
  }
  const select=(day:number)=>{
    setChosen(day)
    if(!game||result!==null)return
    const ok=day===target[0]&&month===target[1]
    setResult(ok);log('data-'+solution,'compreensão oral',ok,solution)
  }
  return <div className="panel standard-panel">
    <div className="switch-row"><label><input type="checkbox" checked={game} onChange={e=>{setGame(e.target.checked);if(e.target.checked)randomDate()}}/>{' '}{t("Ouvir e selecionar a data")}</label>
      {game&&<div className="actions"><Sound text={solution} label={t("Ouvir a data")}/><button className="button outline compact" onClick={randomDate}>{t("Nova data")}</button></div>}</div>
    <div className="calendar-layout"><div className="calendar">
      <div className="calendar-head"><button className="icon-button plain" aria-label={t("Mês anterior")} onClick={()=>move(-1)}><ChevronLeft size={19}/></button><strong>{label}</strong><button className="icon-button plain" aria-label={t("Mês seguinte")} onClick={()=>move(1)}><ChevronRight size={19}/></button></div>
      <div className="calendar-grid">{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(day=><small key={day}>{day}</small>)}
      {Array.from({length:first},(_,i)=><span key={'blank'+i}/>)}
      {Array.from({length:count},(_,i)=><button key={i} type="button" className={chosen===i+1?'picked':''} aria-label={t(`${i+1} de ${label}`,`${i+1}. ${label}`)} aria-pressed={chosen===i+1} onClick={()=>select(i+1)}>{i+1}</button>)}</div>
    </div>
    <div><h3 lang="de">{monthNames[month]}</h3><div className="actions"><Sound small text={monthNames[month]} label={t("Ouvir o mês")}/></div>
      {!game&&<div className="example"><b lang="de">{dateDE(chosen,month)}</b><p>{new Date(year,month,chosen).toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'})}</p><Sound text={dateDE(chosen,month)} label={t("Ouvir o dia escolhido")}/></div>}
      {game&&result!==null&&<Feedback ok={result}><p><strong lang="de">{solution}</strong> — {target[0]} / {target[1]+1}.</p></Feedback>}
      <p className="muted">{t("O ponto em")}{' '}<span lang="de">3. Mai</span>{' '}{t("indica um ordinal. Numa frase, usa")}{' '}<span lang="de">am dritten Mai</span>.</p>
    </div></div>
  </div>
}

const weathers=[
  {name:'Sol',text:'Die Sonne scheint.',pt:'Está sol.',icon:Sun,tone:'amber',temp:26,season:'der Sommer'},
  {name:'Chuva',text:'Es regnet.',pt:'Está a chover.',icon:CloudDrizzle,tone:'blue',temp:12,season:'der Herbst'},
  {name:'Neve',text:'Es schneit.',pt:'Está a nevar.',icon:CloudSnow,tone:'blue',temp:0,season:'der Winter'},
  {name:'Trovoada',text:'Es gibt ein Gewitter.',pt:'Há uma trovoada.',icon:CloudLightning,tone:'lilac',temp:18,season:'der Sommer'},
  {name:'Nevoeiro',text:'Es ist neblig.',pt:'Há nevoeiro.',icon:CloudFog,tone:'blue',temp:8,season:'der Herbst'},
  {name:'Vento',text:'Es ist windig.',pt:'Está vento.',icon:Wind,tone:'green',temp:15,season:'der Frühling'},
  {name:'Nuvens',text:'Es ist bewölkt.',pt:'Está nublado.',icon:Cloud,tone:'blue',temp:19,season:'der Frühling'},
  {name:'Sol e nuvens',text:'Es ist warm.',pt:'Está calor.',icon:CloudSun,tone:'amber',temp:24,season:'der Sommer'},
]
function Weather(){
  const t=useT()
  const {log}=useApp()
  const [shown,setShown]=useState(0)
  const [game,setGame]=useState(false)
  const [target,setTarget]=useState(0)
  const [result,setResult]=useState<boolean|null>(null)
  const scenario=weathers[shown]
  const mystery=weathers[target]
  const Icon=scenario.icon
  function pick(i:number){
    setShown(i)
    if(!game||result!==null)return
    const ok=i===target
    setResult(ok);log(mystery.text.toLowerCase(),'compreensão oral',ok,mystery.text,mystery.pt)
  }
  const next=()=>{setTarget((target+rand(weathers.length-1)+1)%weathers.length);setResult(null)}
  const degrees='Es sind '+numberDE(scenario.temp)+' Grad.'
  return <div className="panel standard-panel">
    <div className="switch-row"><label><input type="checkbox" checked={game} onChange={e=>{setGame(e.target.checked);next()}}/>{' '}{t("Identificar o tempo pelo áudio")}</label>
      {game&&<div className="actions"><Sound text={mystery.text} label={t("Ouvir a previsão")}/><button className="button outline compact" onClick={next}>{t("Nova previsão")}</button></div>}</div>
    {(!game||result!==null)&&<div className={'weather-display '+scenario.tone}><Icon size={64}/><div><strong>{scenario.temp} °C</strong><h2 lang="de">{scenario.text}</h2><p>{t(scenario.pt)} · <span lang="de">{scenario.season}</span></p><div className="actions"><Sound text={scenario.text}/><Sound text={degrees} label={t("Ouvir temperatura")}/></div></div></div>}
    <div className="weather-grid">{weathers.map(({name,icon:WeatherIcon},i)=><button className={'button outline '+(shown===i&&!game?'selected':'')} key={name} onClick={()=>pick(i)}><WeatherIcon size={21}/>{t(name)}</button>)}</div>
    {game&&result!==null&&<Feedback ok={result}><p><strong lang="de">{mystery.text}</strong> — {t(mystery.pt)}</p></Feedback>}
  </div>
}

function Flag({code}:{code:string}){return <img width="23" height="17" alt="" className="flag" src={`./flags/${code}.svg`}/>}
function Countries({initialGame}:{initialGame:boolean}){
  const t=useT()
  const {log}=useApp()
  const [game,setGame]=useState(initialGame)
  const [chosen,setChosen]=useState('pt')
  const europeCodes=new Set(maps.europe.map(item=>item.id))
  const european=countries.filter(c=>c.iso&&europeCodes.has(c.iso))
  const eligible=countries.map((country,i)=>({country,i})).filter(({country,i})=>initialGame?europeCodes.has(country.iso):i<20).map(({i})=>i)
  const [target,setTarget]=useState(()=>eligible[rand(eligible.length)])
  const [answer,setAnswer]=useState<boolean|null>(null)
  const [kind,setKind]=useState('nome')
  const [choiceIndices,setChoiceIndices]=useState<number[]>([])
  const selected=countries.find(c=>c.code===chosen)!
  const find=countries[target]
  const options=choiceIndices.length?choiceIndices:[target,...eligible.filter(i=>i!==target).slice(0,3)].sort((a,b)=>a-b)
  const mystery=kind==='nacionalidade'?'Ich bin '+find.female+'.':find.de
  function next(){
    const remaining=eligible.filter(i=>i!==target)
    const n=remaining[rand(remaining.length)]
    setTarget(n)
    setChoiceIndices(shuffle([n,...shuffle(eligible.filter(i=>i!==n)).slice(0,3)]))
    setAnswer(null)
  }
  function choose(code:string){
    setChosen(code)
    if(game&&answer===null){const ok=code===find.code;setAnswer(ok);log('país-'+find.code,'compreensão oral',ok,mystery,find.pt)}
  }
  const map=<svg className="geo-map" viewBox="0 0 637 540" role="group" aria-label={t("Mapa interativo da Europa")}>
    {maps.europe.map(path=>{
      const country=european.find(c=>c.iso===path.id)
      const enabled=country&&(!game||answer===null)
      return enabled?<path key={path.id} className={!game&&country.code===chosen?'selected':''} d={path.d} tabIndex={0} role="button" aria-label={country.pt} aria-pressed={!game&&country.code===chosen} onClick={()=>choose(country.code)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(country.code)}}}/>:<path key={path.id} d={path.d} className={game&&answer!==null&&country?.code===find.code?'selected':'context-region'}/>
    })}
  </svg>
  return <>
    <div className="panel standard-panel">
      <div className="switch-row"><label><input type="checkbox" checked={game} onChange={e=>{setGame(e.target.checked);next()}}/>{' '}{t("Identificar pelo áudio")}</label>
        {game&&<div className="actions"><select aria-label={t("Tipo de pergunta")} value={kind} onChange={e=>{setKind(e.target.value);next()}}><option value="nome">{t("Nome do país")}</option><option value="nacionalidade">{t("Nacionalidade")}</option></select><Sound text={mystery} label={t("Ouvir a pista")}/><button className="button outline compact" onClick={next}>{t("Novo país")}</button></div>}</div>
      {game?<>{initialGame&&<div className="map-challenge">{map}</div>}<div className="country-buttons">{options.map(i=><button className="button outline" key={i} disabled={answer!==null} onClick={()=>choose(countries[i].code)}><Flag code={countries[i].code}/>{countries[i].pt}</button>)}</div>
        {answer!==null&&<Feedback ok={answer}><p><strong lang="de">{mystery}</strong> · {find.pt}.</p></Feedback>}</>:
        <div className="map-layout">
          {map}
          <div><h2><Flag code={selected.code}/> <span lang="de">{selected.de}</span></h2><p>{selected.pt}</p>
            <div className="inline-sound"><div><small>{t("Origem")}</small><strong lang="de">Ich komme aus {selected.origin}.</strong></div><Sound text={'Ich komme aus '+selected.origin+'.'} small/></div>
            <div className="inline-sound"><div><small>{t("Nacionalidade")}</small><strong lang="de">{selected.male} · {selected.female}</strong></div><Sound text={'Ich bin '+selected.female+'.'} small/></div>
            <p><b>{t("Línguas.")}</b> {selected.languages}</p>
            {selected.code==='nl'&&<p>{t('Na ficha aparecem «Holländer» e «Holländerin». Para designar pessoas de qualquer região dos Países Baixos, usa «Niederländer» e «Niederländerin».',
              'Im Arbeitsblatt stehen „Holländer“ und „Holländerin“. Für Personen aus allen Regionen der Niederlande verwendest du „Niederländer“ und „Niederländerin“.')}</p>}
          </div>
        </div>}
    </div>
    {!game&&<div className="panel standard-panel"><h2>{t("Países e bandeiras")}</h2><div className="country-buttons">{countries.map(c=><button key={c.code} className={'button compact '+(c.code===chosen?'primary':'outline')} onClick={()=>choose(c.code)}><Flag code={c.code}/>{c.pt}</button>)}</div></div>}
  </>
}

function Germany(){
  const t=useT()
  const [index,setIndex]=useState(2)
  const [name,capital,cities]=states[index]
  return <div className="panel standard-panel">
    <div className="map-layout">
      <svg className="geo-map germany" viewBox="0 0 475 535" role="group" aria-label={t("Estados federados alemães")}>
        <text x="34" y="46">Nordsee</text><text x="335" y="43">Ostsee</text>
        {maps.german.map(region=>{
          const i=states.findIndex(state=>state[0]===region.name)
          return <path key={region.name} d={region.d} role="button" tabIndex={0} aria-label={region.name} aria-pressed={i===index} className={index===i?'selected':''} onClick={()=>setIndex(i)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setIndex(i)}}}/>
        })}
      </svg>
      <div><label className="field">{t("Estado federado")}<select value={index} onChange={e=>setIndex(Number(e.target.value))}>{states.map(([state],i)=><option value={i} key={state}>{state}</option>)}</select></label>
        <div className="inline-sound"><h2 lang="de">{name}</h2><Sound small text={name}/></div>
        <div className="inline-sound"><div><small>{t("Capital")}</small><strong lang="de">{capital}</strong></div><Sound text={capital} small label={t("Ouvir ")+capital}/></div>
        {cities&&<><h3>{t("Outras cidades")}</h3><div className="actions">{cities.split(', ').map(city=><Sound text={city} key={city} label={city}/>)}</div></>}
        <p>{t("Fonte temática: mapa da ficha")}{' '}<b>1DEUTS_1</b>{t(", p. 1, datado de 2007.")}</p>
        <small>{t("Limites cartográficos de")}{' '}<a href="https://www.bkg.bund.de" target="_blank" rel="noreferrer">GeoBasis-DE / BKG</a> via geoBoundaries · <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noreferrer">dl-de/by-2-0</a>{t(". Geometria simplificada.")}</small>
      </div>
    </div>
    <h3>{t("Países vizinhos e mares")}</h3>
    <div className="actions">{[...neighbours,'die Nordsee','die Ostsee'].map(name=><Sound text={name} key={name} label={name}/>)}</div>
    <p>{t("Entre os países de língua alemã encontram-se a Alemanha, a Áustria, a Suíça e o Listenstaine. O alemão também tem estatuto oficial no Luxemburgo e na Bélgica.")}</p>
  </div>
}

function Alphabet(){
  const t=useT()
  const {log}=useApp()
  const [index,setIndex]=useState(0)
  const [task,setTask]=useState<'explorar'|'escutar'|'soletrar'>('explorar')
  const [target,setTarget]=useState(()=>rand(alphabet.length))
  const [solution,setSolution]=useState('')
  const [verdict,setVerdict]=useState<boolean|null>(null)
  const [letter,ipa,ex,tip,ex2]=alphabet[index]
  const [secret]=alphabet[target]
  const names=['ANNA','TAT IANA'.replace(' ',''),'BERLIN','SINTRA','HOTEL','PORTUGAL']
  const word=names[target%names.length]
  const makeNew=()=>{setTarget((target+1+rand(alphabet.length-1))%alphabet.length);setSolution('');setVerdict(null)}
  function check(){
    const expected=task==='soletrar'?word:secret
    const ok=normalise(solution).replace(/[-\s]/g,'')===normalise(expected)
    setVerdict(ok);log('alfabeto-'+expected,'compreensão oral',ok,expected)
  }
  return <div className="panel standard-panel">
    <div className="tabs" role="group" aria-label={t("Exercício do alfabeto")}>{(['explorar','escutar','soletrar'] as const).map(mode=><button className={task===mode?'active':''} key={mode} onClick={()=>{setTask(mode);makeNew()}}>{mode==='escutar'?t("Reconhecer a letra"):mode==='soletrar'?t("Soletração"):t("Explorar letras")}</button>)}</div>
    {task==='explorar'?<>
      <div className="alphabet">{alphabet.map(([char],i)=><button className={i===index?'picked':''} key={char} onClick={()=>setIndex(i)} aria-pressed={i===index}>{char}</button>)}</div>
      <div className="learning-display"><h2>{letter} <small>/{ipa}/</small></h2><p>{tip}</p><div className="actions"><Sound text={letter} label={t("Ouvir a letra")}/><Sound text={ex} label={t("Ouvir ")+ex}/>{ex2&&<Sound text={ex2} label={t("Ouvir ")+ex2}/>}</div></div>
      <a className="text-button" href={href('falar')}>{t("Comparar vogais e consoantes")}{' '}<ChevronRight size={16}/></a>
    </>:<><div className="actions">{task==='soletrar'?<Sound text={word.split('').join(' ')} chunks={word.split('')} label={t("Ouvir as letras")}/>:<Sound text={secret} label={t("Ouvir a letra secreta")}/>}</div>
      <form onSubmit={event=>{event.preventDefault();check()}}><label className="field">{task==='soletrar'?t("Escreve a palavra soletrada"):t("Escreve a letra que ouviste")}<input value={solution} onChange={e=>setSolution(e.target.value)} disabled={verdict!==null}/></label><button className="button primary" disabled={!solution.trim()||verdict!==null}>{t("Verificar")}</button></form>
      {verdict!==null&&<><Feedback ok={verdict}><p>{t("Resposta:")}{' '}<b>{task==='soletrar'?word:secret}</b></p></Feedback><button type="button" className="button outline" onClick={makeNew}>{t("Continuar")}{' '}<ArrowRight size={17}/></button></>}
    </>}
  </div>
}

function Profile(){
  const t=useT()
  const {prefs,profileName}=useApp()
  const [fields,setFields]=useState({name:prefs.name||profileName,country:'',city:'',language:'',surname:'',age:'',work:'',address:'',phone:'',email:''})
  const data=[
    ['name','Nome próprio'],['surname','Apelido'],['age','Idade'],['country','País de origem (em alemão)'],['city','Localidade'],
    ['language','Língua (em alemão)'],['work','Profissão (em alemão)'],['address','Morada'],['phone','Telefone'],['email','Correio eletrónico'],
  ] as const
  const origin=countryOrigin(fields.country)
  const lines=[
    fields.name&&'Ich heiße '+[fields.name,fields.surname].filter(Boolean).join(' ')+'.',
    fields.age&&'Ich bin '+numberDE(Number(fields.age))+' Jahre alt.',
    origin&&'Ich komme aus '+origin+'.',
    fields.city&&'Ich wohne in '+fields.city+'.',
    fields.language&&'Ich spreche '+fields.language+'.',
    fields.work&&'Ich arbeite als '+fields.work+'.',
    fields.address&&'Meine Adresse ist '+fields.address+'.',
    fields.phone&&'Meine Telefonnummer lautet '+fields.phone.split('').map(char=>/\d/.test(char)?numberDE(Number(char)):char).join(' ')+'.',
    fields.email&&'Meine E-Mail-Adresse lautet '+fields.email+'.',
    'Ich lerne Deutsch.',
  ].filter(Boolean)
  const [record,setRecord]=useState(false)
  const presentation=lines.join(' ')
  return <div className="panel standard-panel">
    <div className="field-grid">{data.map(([key,label])=><label key={key} className="field">{t(label)}
      <input value={fields[key]} type={key==='age'?'number':key==='email'?'email':key==='phone'?'tel':'text'} min={0} max={120} maxLength={150} onChange={event=>{const value=event.target.value;setFields(prev=>({...prev,[key]:key==='age'&&value?String(Math.min(120,Math.max(0,Math.floor(Number(value))))):value}));setRecord(false)}} placeholder={['name','country','city','language'].includes(key)?undefined:t("Opcional")} autoComplete="off"/>
    </label>)}</div>
    <p>{t("Os campos são opcionais e mantêm-se nesta página durante o exercício.")}</p>
    <div className="example"><h3>{t("A tua apresentação")}</h3>{lines.map(line=><p key={line} lang="de">{line}</p>)}</div>
    <div className="actions"><Sound text="Guten Tag! Ich heiße Tatiana. Ich komme aus Portugal. Ich wohne in Sintra. Ich spreche Portugiesisch. Ich lerne Deutsch." label={t("Ouvir modelo")}/><Sound text={presentation} privateText label={t("Ouvir versão pessoal")}/><button className="button primary" onClick={()=>setRecord(!record)}><Mic size={17}/> {record?t("Fechar gravação"):t("Ensaiar apresentação")}</button></div>
    {record&&<Recorder id="apresentacao-oral" text="Apresentação oral" localOnly tip={t("Confirma se disseste o nome, a origem e a língua. Escuta de novo e verifica se fizeste uma pausa curta entre as frases.")}/>}
  </div>
}

function Memory(){
  const t=useT()
  const {log}=useApp()
  const create=()=>shuffle(shuffle(['hallo!','bitte!','guten morgen!','tschüss!','vielen dank!','bis morgen!','bis später!']).slice(0,6).flatMap(id=>[id+'|de',id+'|pt']))
  const [deck,setDeck]=useState(create)
  const [flipped,setFlipped]=useState<number[]>([])
  const [matched,setMatched]=useState<string[]>([])
  const [count,setCount]=useState(0)
  function flip(i:number){
    if(flipped.includes(i)||flipped.length===2)return
    if(!flipped.length){setFlipped([i]);return}
    const first=deck[flipped[0]].split('|')[0]
    const second=deck[i].split('|')[0]
    setCount(n=>n+1)
    setFlipped([flipped[0],i])
    if(first===second){setMatched(prev=>[...prev,first]);setFlipped([]);log(first,'vocabulário',true,byId.get(first)?.de??first)}
  }
  return <><PageHeader back="jogos" title={t("Memória alemã")} description={t("Encontra os pares entre cada expressão e a sua tradução.")}/>
    <div className="panel standard-panel"><div className="quiz-meta"><Tag>{matched.length}{t("/6 pares")}</Tag><span>{count}{' '}{t("tentativas")}</span><button className="text-button" onClick={()=>{setDeck(create());setMatched([]);setFlipped([]);setCount(0)}}><RotateCcw size={16}/>{' '}{t("Recomeçar")}</button></div>
      <div className="memory-grid">{deck.map((token,i)=>{
        const [id,kind]=token.split('|')
        const item=byId.get(id)!
        const found=matched.includes(id)
        const opened=found||flipped.includes(i)
        return <button key={i} className={'memory-card '+(found?'matched':opened?'flipped':'')} aria-label={opened?kind==='de'?item.de:item.pt:t("Virar cartão ")+(i+1)} disabled={found||flipped.length===2} onClick={()=>flip(i)}>{opened?kind==='de'?item.de:item.pt:<span aria-hidden="true">?</span>}</button>
      })}</div>
      {flipped.length===2&&<button className="button primary" onClick={()=>setFlipped([])}>{t("Virar de novo")}{' '}<RotateCcw size={16}/></button>}
      {matched.length===6&&<Feedback ok><strong>{t("Encontraste todos os pares.")}</strong></Feedback>}
    </div>
  </>
}

const games=[
  {title:'Corrida dos números',copy:'Ouve um número e identifica-o.',icon:AudioLines,to:'laboratorio/numbers/desafio',tone:'blue'},
  {title:'Relógio alemão',copy:'Ouve as horas e posiciona os ponteiros.',icon:Clock3,to:'laboratorio/clock/desafio',tone:'lilac'},
  {title:'Memória alemã',copy:'Associa cada expressão à sua tradução.',icon:Puzzle,to:'jogos/memoria',tone:'amber'},
  {title:'Detetive de áudio',copy:'Encontra o significado da frase que ouviste.',icon:Mic,to:'jogos/detetive',tone:'lilac'},
  {title:'Mapa da Europa',copy:'Identifica países ou nacionalidades pelo áudio.',icon:Globe2,to:'laboratorio/countries/desafio',tone:'green'},
  {title:'Desafio dos artigos',copy:'Escolhe der, die ou das com o substantivo.',icon:Languages,to:'jogos/artigos',tone:'blue'},
  {title:'Construtor de frases',copy:'Ouve a frase e reconstrói-a com as palavras.',icon:Puzzle,to:'jogos/frases',tone:'amber'},
  {title:'Desafio da pronúncia',copy:'Ouve o modelo e compara com a tua voz.',icon:Mic,to:'falar',tone:'lilac'},
  {title:'Receção do hotel',copy:'Ouve e responde a hóspedes virtuais.',icon:Hotel,to:'conversa/hotel-atender',tone:'green'},
  {title:'Datas no calendário',copy:'Encontra a data que ouviste em alemão.',icon:CalendarDays,to:'laboratorio/calendar/desafio',tone:'blue'},
] as const
export function GameCenter({target}:{target:string}){
  const t=useT()
  if(target==='memoria')return <Memory/>
  if(target==='artigos')return <TestCenter initialMode="articles" sessionTitle="Desafio dos artigos" back="jogos"/>
  if(target==='frases')return <TestCenter initialMode="order" sessionTitle="Construtor de frases" back="jogos"/>
  if(target==='detetive')return <TestCenter initialMode="listen" sessionTitle="Detetive de áudio" back="jogos"/>
  return <><PageHeader title={t("Jogos educativos")} description={t("Usa o que aprendeste em desafios de escuta, vocabulário e gramática.")}
    action={<a className="button outline" href={href('turma')}>{t('Jogos em equipa','Teamspiele')} <ChevronRight size={17}/></a>}/><div className="tile-grid">{games.map(({title,copy,icon:Icon,to,tone})=><a href={href(to)} key={title} className="panel topic-tile"><span className={'feature-icon '+tone}><Icon size={23}/></span><h3>{t(title)}</h3><p>{t(copy)}</p><ChevronRight size={18}/></a>)}</div></>
}
