import { ChevronRight, Target } from 'lucide-react'
import { Bar, Tag, href, useApp } from './components'
import { useT } from './i18n'
import { goalValue } from './storage'

const measures={
  days:['dias de estudo esta semana','Lerntage diese Woche'],
  answers:['respostas certas esta semana','richtige Antworten diese Woche'],
  lessons:['aulas concluídas no total','abgeschlossene Lektionen insgesamt'],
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
