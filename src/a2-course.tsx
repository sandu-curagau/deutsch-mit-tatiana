import { useState } from 'react'
import { ArrowRight, BookOpen, Check, ClipboardCheck, GraduationCap, MessagesSquare } from 'lucide-react'
import { a2ExtraPractice, a2Questions, a2Units } from './data/a2'
import { everydayTasks } from './data/everyday'
import { EverydayPractice } from './everyday-practice'
import { Bar, PageHeader, Sound, Tag, href, useApp } from './components'
import { useLocale, useT } from './i18n'
import { Quiz } from './quiz'
import { shuffle } from './language'

function practiceQuestions(unitId:string) {
  const unit=a2Units.find(item=>item.id===unitId)
  const supplemental=a2ExtraPractice[unitId]
  const questions=unitId==='revisao'?[...a2Units.flatMap((item,index)=>{
    const items=a2Questions(item)
    return index%2===0?[items[0],items[1]]:[items[2],items[3]]
  }),...Object.values(a2ExtraPractice).filter(question=>question!==undefined)]:unit?a2Questions(unit):[]
  if(supplemental)questions.push(supplemental)
  return questions.map(question=>question.options?{...question,options:shuffle(question.options)}:question)
}

export function A2Course({unitId,practice}:{unitId:string;practice:boolean}) {
  const {progress,prefs}=useApp()
  const t=useT(),locale=useLocale()
  const [round,setRound]=useState(()=>({id:0,items:practiceQuestions(unitId)}))
  const done=a2Units.filter(unit=>progress.lessons.includes(unit.id)).length
  const unit=a2Units.find(item=>item.id===unitId)
  const everyday=everydayTasks[unitId]
  const restart=()=>setRound(old=>({id:old.id+1,items:practiceQuestions(unitId)}))
  if(unitId==='revisao') {
    return <Quiz key={round.id} title={t('Teste de revisão A2','A2-Wiederholungstest')} items={round.items} back="a2" test
      activity="a2-review" onRestart={restart}/>
  }
  if(unit) {
    const title=t(...unit.title)
    if(practice)return <Quiz key={round.id} title={title} items={round.items} lesson={unit.id}
      back={'a2/'+unit.id} activity="a2-practice" historyActivity={unit.id} onRestart={restart}/>
    return <>
      <PageHeader back="a2" label="A2" title={title} description={t(...unit.topic)}
        action={<a className="button primary" href={href('a2/'+unit.id+'/pratica')}>{t('Praticar e corrigir','Üben und Antworten prüfen')} <ArrowRight size={17}/></a>}/>
      <div className="a2-lesson-layout">
        <section className="panel standard-panel">
          <div className="panel-title"><span className="feature-icon blue"><BookOpen size={22}/></span><h2>{t('Como funciona','So funktioniert’s')}</h2></div>
          <p>{t(...unit.rule)}</p>
          <div className="a2-examples">
            {unit.examples.map(([de,pt])=><div key={de} className="a2-example">
              <div><strong lang="de">{de}</strong>{locale==='pt'&&prefs.translation&&<p>{pt}</p>}</div>
              <Sound text={de} small label={t('Ouvir exemplo','Beispiel anhören')}/>
            </div>)}
          </div>
        </section>
        <section className="panel standard-panel">
          <div className="panel-title"><span className="feature-icon lilac"><MessagesSquare size={22}/></span><h2>{t('Agora é a tua vez','Jetzt bist du dran')}</h2></div>
          <p>{t(...unit.speaking)}</p>
          <details className="a2-model"><summary>{t('Ver frase modelo','Mustersatz anzeigen')}</summary>
            <div className="a2-example">
              <div><strong lang="de">{unit.sample[0]}</strong>{locale==='pt'&&prefs.translation&&<p>{unit.sample[1]}</p>}</div>
              <Sound text={unit.sample[0]} small label={t('Ouvir frase modelo','Mustersatz anhören')}/>
            </div>
          </details>
        </section>
      </div>
      {everyday&&<EverydayPractice task={everyday}/>}
    </>
  }
  return <>
    <PageHeader title={t('Alemão A2','Deutsch A2')}
      description={t('Oito unidades para começares o A2 e praticares situações do dia a dia.','Acht Einheiten für deinen Einstieg in A2 und für typische Alltagssituationen.')}/>
    <section className="panel a2-progress">
      <span className="feature-icon blue"><GraduationCap size={24}/></span>
      <div>
        <h2>{t('O meu progresso no A2','Mein Fortschritt in A2')}</h2>
        <p>{t(`${done} de ${a2Units.length} unidades concluídas`,`${done} von ${a2Units.length} Einheiten abgeschlossen`)}</p>
        <Bar value={done/a2Units.length*100} label={t('Unidades A2 concluídas','Abgeschlossene A2-Einheiten')}/>
      </div>
    </section>
    <div className="a2-unit-grid">
      {a2Units.map(item=><a className="panel a2-unit" key={item.id} href={href('a2/'+item.id)}>
        <div><h2>{t(...item.title)}</h2><p>{t(...item.topic)}</p>
          {progress.lessons.includes(item.id)&&<Tag tone="green"><Check size={14}/> {t('Concluída','Abgeschlossen')}</Tag>}</div>
        <ArrowRight size={18}/>
      </a>)}
    </div>
    <a className="panel route-row a2-review" href={href('a2/revisao')}>
      <span className="feature-icon amber"><ClipboardCheck size={22}/></span>
      <div><h2>{t('Teste de revisão A2','A2-Wiederholungstest')}</h2><p>{t('Leitura, escuta, gramática e escrita.','Lesen, Hören, Grammatik und Schreiben.')}</p></div>
      <ArrowRight size={19}/>
    </a>
  </>
}
