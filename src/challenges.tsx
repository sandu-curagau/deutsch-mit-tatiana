import { useState } from 'react'
import { ArrowRight, Coffee, Hotel, MapPin, Puzzle, Sparkles } from 'lucide-react'
import { PageHeader, Tag, href, useApp } from './components'
import { challengeThemes, dailyChallenge } from './data/challenges'
import { shuffle } from './language'
import { Quiz } from './quiz'
import { useT } from './i18n'
import { AssignmentsList } from './assigned-challenge'
import { readAssignments } from './classroom'

const icons=[Hotel,MapPin,Coffee,Puzzle]
const colors=['green','blue','amber','lilac']
export function Challenges({target}:{target:string}){
  const t=useT()
  const {progress}=useApp()
  const daily=dailyChallenge()
  const theme=challengeThemes.find(item=>item.id===target)
  const selected=target==='dia'?daily:theme
  const dailyTitle=t('Desafio do dia','Tagesrunde')
  const title=theme?t(...theme.name):dailyTitle
  const [round,setRound]=useState(0)
  function best(id:string){
    const scores=progress.history.filter(result=>result.activity===id&&result.total).map(result=>Math.round(result.correct/result.total*100))
    return scores.length?Math.max(...scores):null
  }
  const [items,setItems]=useState(()=>selected?.tasks.map(task=>({...task,options:task.options?shuffle(task.options):undefined}))??[])
  if(selected)return <Quiz key={round} items={items} title={title} back="desafios" test activity={selected.id} onRestart={()=>{
    setItems(selected.tasks.map(task=>({...task,options:task.options?shuffle(task.options):undefined})))
    setRound(old=>old+1)
  }}/>
  return <>
    <PageHeader title={t('Desafios da turma','Übungen für die Lerngruppe')}
      description={t('Lê, ouve e responde em alemão. Depois de cada resposta, vê a solução e a explicação.','Lies, hör zu und antworte auf Deutsch. Nach jeder Antwort siehst du die Lösung und eine Erklärung.')}/>
    <AssignmentsList assignments={readAssignments()}/>
    <div className="panel strip challenge-daily">
      <span className="feature-icon amber"><Sparkles size={24}/></span>
      <div><h3>{dailyTitle}</h3><p>{t('Quatro perguntas que mudam todos os dias. A turma pode fazer a mesma ronda.','Vier Fragen, die jeden Tag wechseln. Alle in der Lerngruppe können dieselbe Runde spielen.')}</p>
        {best(daily.id)!==null&&<Tag tone="green">{t('Melhor resultado','Bestes Ergebnis')} · {best(daily.id)}%</Tag>}
      </div>
      <a className="button primary" href={href('desafios/dia')}>{t('Jogar a ronda de hoje','Heutige Runde starten')}<ArrowRight size={17}/></a>
    </div>
    <div className="tile-grid">{challengeThemes.map((item,index)=>{
      const Icon=icons[index],score=best(item.id)
      return <a className="panel topic-tile" key={item.id} href={href('desafios/'+item.id)}>
        <span className={'feature-icon '+colors[index]}><Icon size={23}/></span>
        <h3>{t(...item.name)}</h3><p>{t(...item.description)}</p>
        {score!==null&&<Tag tone="green">{t('Melhor resultado','Bestes Ergebnis')} · {score}%</Tag>}
        <ArrowRight size={18}/>
      </a>
    })}</div>
  </>
}
