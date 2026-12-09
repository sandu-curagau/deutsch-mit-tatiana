import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Drama, Eye, EyeOff, Hotel, RotateCcw, Swords, Timer, Trophy, UsersRound, X } from 'lucide-react'
import { duelCards, hotelScenes, mimeCards } from './data/group-games'
import { Avatar } from './avatars'
import { Feedback, PageHeader, Sound, href } from './components'
import { useLocale, useT } from './i18n'
import { shuffle } from './language'

const games=[
  {id:'duelo',title:['Duelo da Brezel','Brezel-Duell'],avatar:'pretzel',icon:Swords,
    pt:'Duas equipas, oito perguntas. Escolham a frase certa para resolver os disparates do hotel.',
    de:'Zwei Teams, acht Fragen. Wählt den richtigen Satz, um das Chaos im Hotel zu lösen.'},
  {id:'mimica',title:['Mímica em alemão','Pantomime auf Deutsch'],avatar:'frog',icon:Drama,
    pt:'Vê a carta em segredo e representa a cena. A tua equipa adivinha a palavra em alemão.',
    de:'Schau dir die Karte heimlich an und spiele die Szene vor. Dein Team errät das Wort auf Deutsch.'},
  {id:'hotel',title:['Hotel dos disparates','Hotel Kunterbunt'],avatar:'penguin',icon:Hotel,
    pt:'Façam de hóspede e rececionista. Cada pessoa tem uma missão secreta e improvisa em alemão.',
    de:'Spielt einen Gast und eine Person an der Rezeption. Jede Person hat einen geheimen Auftrag und improvisiert auf Deutsch.'},
] as const

export function GroupGames({mode}:{mode:string}) {
  const t=useT()
  const game=games.find(item=>item.id===mode)
  if(game)return <>
    <PageHeader back="turma" title={t(game.title[0],game.title[1])} description={t(game.pt,game.de)}/>
    {game.id==='hotel'?<HotelGame/>:<TeamGame mode={game.id}/>}
  </>
  return <>
    <PageHeader title={t('Jogos em equipa','Teamspiele')}
      description={t('Juntem-se à volta de um ecrã e joguem em alemão. Usem um telemóvel ou computador para toda a partida.','Spielt gemeinsam auf Deutsch. Für die ganze Runde braucht ihr nur ein Handy oder einen Computer.')}/>
    <div className="club-games-grid">
      {games.map(({id,title:[titlePT,titleDE],avatar,icon:Icon,pt,de})=><a key={id} href={href('turma/'+id)} className={'panel club-game-card '+id}>
        <div className="club-card-art"><Avatar id={avatar}/><Icon size={28}/></div>
        <div className="club-card-copy"><h2>{t(titlePT,titleDE)}</h2><p>{t(pt,de)}</p><span>{t('Jogar','Spielen')} <ArrowRight size={17}/></span></div>
      </a>)}
    </div>
  </>
}

const turnCount=8
type TeamTurn={team:number;prompt:string;correct:boolean}
type GameMode='duelo'|'mimica'

function TeamGame({mode}:{mode:GameMode}) {
  const t=useT()
  const [names,setNames]=useState(['',''])
  const [seconds,setSeconds]=useState(45)
  const [gameId,setGameId]=useState(0)
  const [playing,setPlaying]=useState(false)
  const teams=names.map((name,i)=>name.trim()||[t('Equipa Brezel','Team Brezel'),t('Equipa Pinguim','Team Pinguin')][i])
  function start() {
    setGameId(id=>id+1)
    setPlaying(true)
  }
  if(playing)return <TeamRound key={gameId} mode={mode} teams={teams} seconds={seconds} replay={start} edit={()=>setPlaying(false)}/>
  return <section className="panel standard-panel club-setup">
    <div className="panel-title"><span className="feature-icon amber"><UsersRound size={23}/></span><div>
      <h2>{t('Formem duas equipas','Bildet zwei Teams')}</h2>
      <p>{t('Cada equipa tem quatro jogadas. Troquem de porta-voz a cada vez.','Jedes Team ist viermal dran. Wechselt euch beim Antworten ab.')}</p>
    </div></div>
    <form onSubmit={event=>{event.preventDefault();start()}}>
      <div className="field-grid">
        {teams.map((team,index)=><label className="field" key={index}>
          {t(`Nome da equipa ${index+1}`,`Name von Team ${index+1}`)}
          <input value={names[index]} placeholder={team} maxLength={28} onChange={event=>setNames(values=>values.map((name,i)=>i===index?event.target.value:name))}/>
        </label>)}
      </div>
      {mode==='mimica'&&<label className="field">{t('Tempo por jogada','Zeit pro Zug')}
        <select aria-label={t('Tempo por jogada','Zeit pro Zug')} value={seconds} onChange={event=>setSeconds(Number(event.target.value))}>
          {[30,45,60].map(value=><option key={value} value={value}>{value} {t('segundos','Sekunden')}</option>)}
          <option value={0}>{t('Sem cronómetro','Ohne Zeitlimit')}</option>
        </select>
      </label>}
      <button className="button primary">{t('Começar a partida','Spiel starten')} <ArrowRight size={18}/></button>
    </form>
  </section>
}

function TeamRound({mode,teams,seconds,replay,edit}:{mode:GameMode;teams:string[];seconds:number;replay:()=>void;edit:()=>void}) {
  const t=useT()
  const [turns,setTurns]=useState<TeamTurn[]>([])
  const [index,setIndex]=useState(0)
  const [deck]=useState(()=>mode==='duelo'?shuffle(duelCards).slice(0,turnCount).map(card=>({...card,options:shuffle(card.options)})):[])
  const [mimeDeck]=useState(()=>mode==='mimica'?shuffle(mimeCards).slice(0,turnCount):[])
  const [selection,setSelection]=useState<string|null>(null)
  const points=teams.map((_,team)=>turns.filter(turn=>turn.team===team&&turn.correct).length)
  function record(correct:boolean,prompt:string) {
    setTurns(previous=>previous.length===index?[...previous,{team:index%2,prompt,correct}]:previous)
  }
  function next() {
    setIndex(value=>value+1)
    setSelection(null)
  }
  if(index===turnCount) {
    const winner=points[0]===points[1]?null:teams[points[0]>points[1]?0:1]
    return <section className="panel quiz-result club-result">
      <span className="feature-icon amber big"><Trophy size={30}/></span>
      <h2>{winner?t(`Vitória para ${winner}!`,`Sieg für ${winner}!`):t('Empate!','Unentschieden!')}</h2>
      <Scoreboard teams={teams} points={points}/>
      <details className="club-review"><summary>{t('Rever as jogadas','Spielzüge ansehen')}</summary>
        <ul>{turns.map((turn,i)=><li key={i}>{turn.correct?<Check size={17}/>:<X size={17}/>}<span><b>{teams[turn.team]}</b><span lang="de">{turn.prompt}</span></span></li>)}</ul>
      </details>
      <div className="actions">
        <button className="button primary" onClick={replay}><RotateCcw size={17}/> {t('Jogar outra vez','Noch einmal spielen')}</button>
        <button className="button outline" onClick={edit}>{t('Mudar equipas','Teams ändern')}</button>
      </div>
    </section>
  }
  const card=deck[index]
  const recorded=turns.length>index
  const progress=t(`Jogada ${index+1} de ${turnCount}`,`Zug ${index+1} von ${turnCount}`)
  return <div className="club-play-layout">
    <Scoreboard teams={teams} points={points} active={index%2}/>
    <section className="panel standard-panel club-turn">
      <div className="club-turn-meta"><span>{progress}</span><strong>{t(`Vez de: ${teams[index%2]}`,`Am Zug: ${teams[index%2]}`)}</strong></div>
      {mode==='duelo'?<>
        <h2 lang="de">{card.prompt}</h2>
        <div className="quiz-options">
          {card.options.map((option,i)=><button type="button" className={'choice '+(recorded?(option===card.answer?'right':option===selection?'incorrect':''):'')} disabled={recorded}
              key={option} onClick={()=>{setSelection(option);record(option===card.answer,card.answer)}}>
            <span className="choice-key">{String.fromCharCode(65+i)}</span><span lang="de">{option}</span>
          </button>)}
        </div>
        {recorded&&<div aria-live="polite">
          <Feedback ok={selection===card.answer}><strong>{t('Resposta certa','Richtige Antwort')} · <span lang="de">{card.answer}</span></strong><p>{t(...card.reason)}</p></Feedback>
          <Sound key={card.answer} text={card.answer} small label={t('Ouvir resposta','Antwort anhören')}/>
        </div>}
      </>:<MimeTurn key={index} card={mimeDeck[index]} seconds={seconds} record={correct=>record(correct,mimeDeck[index].word)} recorded={recorded}/>}
      {recorded&&<button className="button primary club-next" onClick={next}>
        {index===turnCount-1?t('Ver resultado','Ergebnis ansehen'):t('Próxima jogada','Nächster Zug')} <ArrowRight size={18}/>
      </button>}
    </section>
  </div>
}

function Scoreboard({teams,points,active}:{teams:string[];points:number[];active?:number}) {
  const t=useT()
  return <div className="club-scoreboard" role="group" aria-label={t('Pontuação','Spielstand')} aria-live="polite">
    {teams.map((team,i)=><div className={'panel club-score '+(active===i?'active':'')} key={i}>
      <Avatar id={i===0?'pretzel':'penguin'}/><strong>{team}</strong>
      <b aria-label={t(`${points[i]} pontos`,`${points[i]} Punkte`)}>{points[i]}</b>
    </div>)}
  </div>
}

function MimeTurn({card,seconds,record,recorded}:{card:typeof mimeCards[number];seconds:number;record:(correct:boolean)=>void;recorded:boolean}) {
  const t=useT()
  const locale=useLocale()
  const [stage,setStage]=useState<'hidden'|'secret'|'acting'|'result'>('hidden')
  const [remaining,setRemaining]=useState(seconds)
  const deadline=useRef(0)
  useEffect(()=>{
    if(stage!=='acting'||!seconds)return
    const timer=window.setInterval(()=>{
      const left=Math.max(0,Math.ceil((deadline.current-Date.now())/1000))
      setRemaining(left)
      if(left===0)setStage('result')
    },200)
    return ()=>window.clearInterval(timer)
  },[stage,seconds])
  if(stage==='hidden')return <div className="club-secret">
    <EyeOff size={28}/><h2>{t('Carta secreta','Geheime Karte')}</h2>
    <p>{t('Só quem vai fazer a mímica deve olhar para o ecrã.','Nur die Person, die die Szene vorspielt, darf auf den Bildschirm schauen.')}</p>
    <button className="button primary" onClick={()=>setStage('secret')}><Eye size={18}/> {t('Espiar a carta','Karte ansehen')}</button>
  </div>
  if(stage==='secret')return <div className="club-secret">
    <h2 lang="de">{card.word}</h2><p lang="de">{card.action}</p>
    <button className="button primary" onClick={()=>{deadline.current=Date.now()+seconds*1000;setStage('acting')}}>
      <EyeOff size={18}/> {t('Tapar carta e começar','Karte verdecken und loslegen')}
    </button>
  </div>
  if(stage==='acting')return <div className="club-secret">
    {seconds>0&&<div className="club-timer" role="timer" aria-label={t(`${remaining} segundos restantes`,`Noch ${remaining} Sekunden`)}><Timer size={27}/> {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</div>}
    <h2>{t('Mãos à obra!','Los geht’s!')}</h2>
    <p>{t('Representa sem falar. A equipa tenta dizer a palavra em alemão.','Spiele die Szene ohne Worte vor. Dein Team versucht, das deutsche Wort zu erraten.')}</p>
    <button className="button outline" onClick={()=>setStage('result')}>{t('Revelar a palavra','Wort aufdecken')} <Eye size={18}/></button>
  </div>
  return <div className="club-secret">
    {seconds>0&&remaining===0&&<strong role="status">{t('Acabou o tempo!','Die Zeit ist um!')}</strong>}
    <h2 lang="de">{card.word}</h2>
    {locale==='pt'&&<p>{card.pt}</p>}
    <div className="club-audio-line"><span lang="de">{card.model}</span><Sound small text={card.model} label={t('Ouvir exemplo','Beispiel anhören')}/></div>
    {!recorded&&<div className="actions">
      <button className="button primary" onClick={()=>record(true)}><Check size={18}/> {t('Acertaram em alemão','Auf Deutsch erraten')}</button>
      <button className="button outline" onClick={()=>record(false)}><X size={18}/> {t('Passar sem ponto','Kein Punkt')}</button>
    </div>}
  </div>
}

function HotelGame() {
  const t=useT()
  const [scenes]=useState(()=>shuffle(hotelScenes))
  const [index,setIndex]=useState(0)
  const [role,setRole]=useState<0|1|null>(null)
  const [seen,setSeen]=useState([false,false])
  const [showModel,setShowModel]=useState(false)
  const scene=scenes[index]
  const roles=[t('Hóspede','Gast'),t('Receção','Rezeption')]
  if(!scene)return <section className="panel quiz-result">
    <span className="feature-icon amber big"><Trophy size={30}/></span>
    <h2>{t('Fechámos a receção!','Die Rezeption ist geschlossen!')}</h2>
    <p>{t('Oito cenas concluídas.','Acht Szenen gespielt.')}</p>
    <button className="button primary" onClick={()=>setIndex(0)}><RotateCcw size={17}/> {t('Voltar à primeira cena','Zurück zur ersten Szene')}</button>
  </section>
  return <section className="panel standard-panel club-turn hotel-turn">
    <div className="club-turn-meta"><span>{t(`Cena ${index+1} de ${scenes.length}`,`Szene ${index+1} von ${scenes.length}`)}</span><Hotel size={19}/></div>
    <h2>{t(...scene.title)}</h2>
    {!showModel&&(role===null?<>
      <p>{t('Passem o ecrã de mão em mão. Cada pessoa lê o seu papel em segredo. Depois, improvisem a conversa em alemão.','Gebt das Gerät weiter. Jede Person liest ihre Rolle für sich. Spielt das Gespräch dann auf Deutsch.')}</p>
      <div className="actions">{roles.map((name,i)=><button className="button outline" type="button" key={name}
          onClick={()=>setRole(i===0?0:1)}>{seen[i]?<Check size={17}/>:<Eye size={17}/>} {t(`Ler papel: ${name}`,`Rolle lesen: ${name}`)}</button>)}</div>
      {seen.every(Boolean)&&<button className="button primary club-next" onClick={()=>setShowModel(true)}>{t('Terminámos. Ver o diálogo modelo','Wir sind fertig. Musterdialog ansehen')} <ArrowRight size={17}/></button>}
    </>:<div className="club-secret role-card">
      <h3>{roles[role]}</h3>
      <p lang="de">{role===0?scene.guest:scene.reception}</p>
      <button className="button primary" onClick={()=>{setSeen(old=>old.map((isRead,i)=>i===role||isRead));setRole(null)}}><EyeOff size={17}/> {t('Tapar o papel','Rolle verdecken')}</button>
    </div>)}
    {showModel&&<>
      <h3>{t('Uma maneira de fazer a cena','So könnte das Gespräch klingen')}</h3>
      <div className="club-dialogue">{scene.model.map((line,i)=><div className="a2-example" key={line}>
        <div><small>{roles[i%2]}</small><strong lang="de">{line}</strong></div><Sound small text={line} label={t(`Ouvir fala ${i+1}`,`Satz ${i+1} anhören`)}/>
      </div>)}</div>
      <button className="button primary club-next" onClick={()=>{setIndex(i=>i+1);setSeen([false,false]);setShowModel(false)}}>{index===scenes.length-1?t('Terminar','Beenden'):t('Próxima cena','Nächste Szene')} <ArrowRight size={17}/></button>
    </>}
  </section>
}
