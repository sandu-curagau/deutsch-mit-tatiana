import { ArrowDownRight, ArrowRight, BookOpen, CalendarDays, ChevronRight, CircleCheck, Clock3, Flame, GraduationCap, Headphones, Hotel, Mic2, Sparkles, Target, UsersRound, Volume2 } from 'lucide-react'
import { Bar, SectionHeader, Sound, Tag, href, useApp } from './components'
import { lessons } from './data/courses'
import { byId, dailyWords, motto } from './curriculum'
import { dailyStreak } from './storage'
import { GoalProgress } from './profile-page'
import { localeTag, useT } from './i18n'

export function Dashboard(){
  const {prefs,profileName,progress}=useApp()
  const t=useT()
  const next=lessons.find(item=>item.id===progress.recent)??lessons[0]
  const a1Done=lessons.filter(item=>item.track==='a1'&&progress.lessons.includes(item.id)).length
  const completed=Math.round(a1Done/12*100)
  const due=Object.values(progress.practice).filter(item=>item.next<=Date.now()||item.streak===0).length
  const day=new Date()
  const first=new Date(day.getFullYear(),0,1)
  const dayIndex=Math.round((Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())-Date.UTC(first.getFullYear(),0,1))/86_400_000)
  const word=byId.get(dailyWords[dayIndex%dailyWords.length].toLocaleLowerCase('de-DE'))!
  const quick=[
    {to:'falar',icon:Mic2,theme:'lilac',title:'Treinar pronúncia',copy:'Ouve o modelo, grava a tua voz e compara.'},
    {to:'ouvir',icon:Headphones,theme:'blue',title:'Aprender a ouvir',copy:'Treina o ouvido com alemão do dia a dia.'},
    {to:'conversa/hotel-atender',icon:Hotel,theme:'green',title:'Simulador de hotelaria',copy:'Atende hóspedes em diálogos guiados.'},
  ]
  return <div className="dashboard">
    <div className="dashboard-top">
      <div><h1>{t("O teu espaço de estudo")}</h1><p>{t("Alemão do Zero · Do primeiro")}{' '}<span lang="de">Hallo</span>{' '}{t("à primeira conversa.")}</p></div>
      <span className="date-label"><CalendarDays size={16}/>{day.toLocaleDateString(localeTag(prefs.locale),{weekday:'long',day:'numeric',month:'long'})}</span>
    </div>
    <div className="welcome-grid">
      <section className="welcome">
        <img src="./berlin.webp" alt="" className="berlin" fetchPriority="high"/>
        <div className="welcome-copy">
          <div className="welcome-tag"><span className="german-flag"/>{' '}{t("O TEU PERCURSO A1")}</div>
          <h2 lang="de">Hallo, {prefs.name||profileName}!</h2>
          <p>{t("Ouve, fala e ganha confiança em alemão, um passo de cada vez.")}</p>
          <a className="button gold" href={href('aula/'+next.id)}>{t("Continuar a aprender")}{' '}<ArrowRight size={17}/></a>
        </div>
      </section>
      <section className="word-day">
        <div className="word-day-header"><span className="eyebrow"><Sparkles size={16}/>{' '}{t("PALAVRA DO DIA")}</span><Sound small text={word.de}/></div>
        <div><h2 lang="de">{word.de}</h2><p lang="pt-PT">{word.pt}</p>{word.ipa&&<span className="phonetic">/{word.ipa}/</span>}</div>
        <a className="text-button" href={href('vocabulario/'+encodeURIComponent(word.id))}>{t("Explorar a expressão")}{' '}<ArrowDownRight size={16}/></a>
      </section>
    </div>
    <section className="dashboard-section">
      <SectionHeader title={t("Praticar agora")}/>
      <div className="quick-grid">{quick.map(({to,icon:Icon,theme,title,copy})=>
        <a className={'panel quick-card '+theme} key={to} href={href(to)}>
          <span className={'feature-icon '+theme}><Icon size={23}/></span><ArrowRight className="card-arrow" size={18}/>
          <div><h3>{t(title)}</h3><p>{t(copy)}</p></div>
        </a>
      )}</div>
    </section>
    <div className="dashboard-class">
      <GoalProgress link/>
      <a className="panel route-row challenge-entry" href={href('desafios/dia')}>
        <span className="feature-icon amber"><Sparkles size={22}/></span><div><h3>{t('Desafio do dia','Tagesrunde')}</h3><p>{t('Faz a mesma ronda de alemão que a turma.','Spiele dieselbe Deutschrunde wie deine Lerngruppe.')}</p></div><ArrowRight size={19}/>
      </a>
    </div>
    <div className="dashboard-class">
      <a className="panel route-row challenge-entry" href={href('turma')}>
        <span className="feature-icon lilac"><UsersRound size={22}/></span><div><h3>{t('Jogos em equipa','Teamspiele')}</h3><p>{t('Duelo da Brezel, mímica e improviso no hotel.','Brezel-Duell, Pantomime und improvisierte Hotelszenen.')}</p></div><ArrowRight size={19}/>
      </a>
      <a className="panel route-row challenge-entry" href={href('a2')}>
        <span className="feature-icon blue"><GraduationCap size={22}/></span><div><h3>{t('Alemão A2','Deutsch A2')}</h3><p>{t('Oito unidades para começares o A2.','Acht Einheiten für deinen Einstieg in A2.')}</p></div><ArrowRight size={19}/>
      </a>
    </div>
    <div className="dashboard-bottom">
      <section>
        <SectionHeader title={t("O teu percurso")} action="Ver matéria" to="professora"/>
        <div className="panel route-panel">
          <div className="route-row">
            <span className="feature-icon blue"><BookOpen size={22}/></span>
            <div className="route-content"><span className="eyebrow">{next.track==='teacher'?t("MATÉRIA DA PROFESSORA"):next.track==='hotel'?t("ALEMÃO PARA HOTELARIA"):t("CURSO A1")}</span><h3>{t(next.title)}</h3><small><Clock3 size={14}/> {next.minutes} min · <span lang="de">{next.german}</span></small></div>
            <a className="button outline compact" href={href('aula/'+next.id)}>{t("Abrir aula")}{' '}<ChevronRight size={16}/></a>
          </div>
          <a className="route-row route-secondary" href={href('testes/diario')}>
            <span className="feature-icon green"><Target size={21}/></span>
            <div><h3>{t("Treino diário")}</h3><small>{prefs.duration} min · {due>0?t(`${due} para rever`,`${due} zur Wiederholung`):t("Pratica escuta, escrita e vocabulário")}</small></div>
            <ChevronRight size={19}/>
          </a>
        </div>
      </section>
      <section>
        <SectionHeader title={t("O meu progresso")} action="Ver detalhes" to="progresso"/>
        <div className="panel progress-preview">
          <div className="progress-title"><span className="feature-icon amber"><GraduationCap size={22}/></span><div><h3>{t("Nível A1")}</h3><small>{a1Done}{' '}{t("de 12 capítulos concluídos")}</small></div><b>{completed}%</b></div>
          <Bar value={completed} label={t("Capítulos A1 concluídos")}/>
          <div className="progress-meta"><a href={href('erros')}><CircleCheck size={17}/>{due} {due===1?t("revisão pendente"):t("revisões pendentes")}</a><span><Flame size={17}/>{dailyStreak(progress.days)} d</span></div>
        </div>
      </section>
    </div>
    <section className="dashboard-foot">
      <div className="panel motto"><span className="feature-icon lilac"><Sparkles size={21}/></span><div><strong lang="de">{motto}</strong><p>{t("Passo a passo.")}</p></div><Sound text={motto} small label={t("Ouvir a mensagem em alemão")}/></div>
      <div className="panel motto"><span className="feature-icon blue"><Volume2 size={21}/></span><div><strong>{t("Último teste")}</strong><p>{progress.history.length?`${progress.history[0].title} · ${Math.round(progress.history[0].correct/progress.history[0].total*20)} / 20`:t("O resultado aparece aqui quando terminares um teste.")}</p></div><a className="icon-button plain" href={href('testes')} aria-label={t("Abrir testes")}><ChevronRight size={19}/></a></div>
    </section>
  </div>
}
