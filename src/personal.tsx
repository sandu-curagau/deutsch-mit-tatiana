import { localeTag, useT } from './i18n'
import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheck, ExternalLink, FileText, Flame, Headphones, History, ListChecks, LockKeyhole, Play, RotateCcw, Upload, Video } from 'lucide-react'
import { Bar, Notice, PageHeader, SectionHeader, Sound, Tag, href, useApp } from './components'
import { cacheAudio } from './audio'
import { byId, lessonPhrases, vocabulary } from './curriculum'
import { lessons, revisions, trackNames, type Track } from './data/courses'
import { grammar } from './data/grammar'
import { alternativeVideo, resources, videos, worksheetFiles } from './data/sources'
import inventory from './data/inventory.json'
import { dailyStreak, skills, type Skill } from './storage'
import { parseProfileBackup, profileBackup } from './profiles'
import { GoalProgress } from './goal-progress'
import { challengeThemes } from './data/challenges'
import { a2Units } from './data/a2'
import { ShareProgressButton } from './assigned-challenge'

export function Library({target}:{target:string}){
  const t=useT()
  const {progress,update}=useApp()
  const [offset,setOffset]=useState(0)
  const [filter,setFilter]=useState('')
  const [embed,setEmbed]=useState(false)
  const video=videos.find(item=>item.id===target)
  const list=useMemo(()=>inventory.filter(row=>!filter||row.section===filter||String(row.chapter)===filter),[filter])
  const tabs=[['','Documentos'],['videos','Vídeos da professora'],['inventario','Inventário do manual'],['recursos','Recursos externos']]
  if(video)return <><PageHeader back="biblioteca/videos" label={video.source} title={t(video.title)} description={t(video.topic)}/>
    <div className="panel standard-panel">
      {video.available?<div className="video-frame">{embed?<iframe title={t(video.title)} src={`https://www.youtube-nocookie.com/embed/${video.id}?start=${video.start}`} referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>:
        <button className="button gold" onClick={()=>setEmbed(true)}><Play size={18} fill="currentColor"/>{' '}{t("Carregar vídeo do YouTube")}</button>}</div>:
        <Notice title={t("Ligação original indisponível")}>{t("Mantivemos a ligação da ficha. Podes usar o outro vídeo de alfabeto disponível na mesma página.")}</Notice>}
      <div className="actions"><a className="button outline" href={video.url} target="_blank" rel="noreferrer">{t("Abrir ligação no YouTube")}{' '}<ExternalLink size={16}/></a>
        {video.available&&<button className="button outline" aria-pressed={progress.watched.includes(video.id)} onClick={()=>update(p=>({...p,watched:p.watched.includes(video.id)?p.watched.filter(v=>v!==video.id):[...p.watched,video.id]}))}>
          <Check size={17}/>{progress.watched.includes(video.id)?t("Visto · desmarcar"):t("Marcar como visto")}
        </button>}
        {!video.available&&<a className="button primary" href={href('biblioteca/'+alternativeVideo)}>{t("Abrir alternativa")}{' '}<ArrowRight size={17}/></a>}
      </div>
    </div>
    <div className="panel strip"><span className="feature-icon lilac"><BookOpen size={22}/></span><div><h3>{t("Consolidar o tema")}</h3><p>{t("Pratica com exercícios originais associados à matéria.")}</p></div><a className="button primary" href={href('aula/'+video.lesson+'/praticar')}>{t("Praticar")}{' '}<ChevronRight size={17}/></a></div>
  </>
  return <><PageHeader title={t("Biblioteca")} description={t("Consulta a origem das aulas, os vídeos da professora e os recursos de apoio.")}/>
    <div className="tabs library-tabs" aria-label={t("Secções da biblioteca")}>{tabs.map(([id,text])=><a key={text} href={href('biblioteca'+(id?'/'+id:''))} aria-current={target===id?'page':undefined} className={target===id?'active':''}>{text}</a>)}</div>
    {target==='videos'?<>
      <p className="muted">{progress.watched.length} de {videos.length}{' '}{t("referências marcadas como vistas.")}</p>
      <div className="tile-grid">{videos.map(item=><a className="panel topic-tile video-tile" key={item.id} href={href('biblioteca/'+item.id)}><span className={`feature-icon ${item.available?'lilac':'amber'}`}><Video size={23}/></span><h3>{t(item.title)}</h3><p>{t(item.topic)}</p><small>{item.source}</small><Tag tone={!item.available?'amber':progress.watched.includes(item.id)?'green':'blue'}>{!item.available?t("Ligação indisponível"):progress.watched.includes(item.id)?t("Visto"):t("Disponível")}</Tag></a>)}</div>
    </>:target==='inventario'?<>
      <div className="panel standard-panel"><h2>{t("256 páginas contabilizadas")}</h2><p>{t("O índice segue a numeração do PDF. As etiquetas de atividade resultam da leitura assistida por OCR e ajudam-te a localizar a matéria.")}</p>
      <label className="field small-field">{t("Filtrar por capítulo ou secção")}<select value={filter} onChange={event=>{setFilter(event.target.value);setOffset(0)}}><option value="">{t("Todas as páginas")}</option>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{t("Capítulo")}{' '}{i+1}</option>)}{[...new Set(inventory.map(row=>row.section))].map(s=><option key={s}>{s}</option>)}</select></label>
      <div className="table-scroll"><table className="inventory"><thead><tr><th>{t("Página")}</th><th>{t("Secção")}</th><th>{t("Matéria e atividades")}</th></tr></thead><tbody>
      {list.slice(offset,offset+24).map(row=><tr key={row.page}><td>{row.page}</td><td>{row.chapter?<a href={href('aula/a1-'+row.chapter)}>{t("Cap.")}{' '}{row.chapter} · {t(row.section)}</a>:row.section}</td><td>{row.theme}{row.tags.length>0&&<small>{row.tags.join(' · ')}</small>}</td></tr>)}</tbody></table></div>
      <div className="pagination"><button className="button outline compact" disabled={offset===0} onClick={()=>setOffset(n=>n-24)}><ChevronLeft size={17}/>{' '}{t("Anteriores")}</button><span>{offset+1}–{Math.min(list.length,offset+24)} de {list.length}</span><button className="button outline compact" disabled={offset+24>=list.length} onClick={()=>setOffset(n=>n+24)}>{t("Seguintes")}{' '}<ChevronRight size={17}/></button></div></div>
    </>:target==='recursos'?<div className="panel link-list padded">{resources.map(item=><a key={item.url} href={item.url} target="_blank" rel="noreferrer"><ExternalLink size={19}/><span><b>{t(item.title)}</b><small>{t(item.note)}</small></span><ChevronRight size={17}/></a>)}</div>:
    <>
      <div className="panel link-list padded">{worksheetFiles.map(item=><a key={item.file} href={href(item.link)}><FileText size={22}/><span><b>{item.file}</b><small>{t(item.summary)}</small></span><Tag>{item.pages===1?t("1 pág."):item.pages+t(" págs.")}</Tag><ChevronRight size={17}/></a>)}
      <a href={href('biblioteca/inventario')}><BookOpen size={22}/><span><b>Berliner Platz 1 NEU</b><small>{t("12 capítulos, 4 revisões, 4 blocos de teste e anexos.")}</small></span><Tag>{t("256 págs.")}</Tag><ChevronRight size={17}/></a></div>
      <div className="panel standard-panel"><h2>{t("Anexos do manual")}</h2><div className="chip-list">
        <a className="button outline compact" href={href('laboratorio/sounds')}>{t("Pronúncia · pp. 236–238")}</a>
        <a className="button outline compact" href={href('gramatica')}>{t("Verbos · pp. 239–240")}</a>
        <a className="button outline compact" href={href('vocabulario')}>{t("Vocabulário · pp. 241–251")}</a>
        <a className="button outline compact" href={href('laboratorio/numbers')}>{t("Números e medidas · pp. 252–253")}</a>
        <a className="button outline compact" href={href('aula/t3')}>{t("Linguagem de aula · p. 256")}</a>
      </div></div>
    </>}
  </>
}

export function Mistakes(){
  const t=useT()
  const {progress}=useApp()
  const [skill,setSkill]=useState<Skill|''>('')
  const all=Object.values(progress.practice).filter(item=>item.wrong>0||item.next<=Date.now()).sort((a,b)=>a.streak-b.streak||b.wrong-a.wrong||a.next-b.next)
  const list=all.filter(item=>!skill||item.skill===skill)
  return <><PageHeader title={t("Os meus erros")} description={t("Volta às respostas em que tiveste dificuldade e revê o que está pendente.")}
    action={<a href={href('testes/diario')} className="button primary"><RotateCcw size={17}/>{' '}{t("Iniciar revisão")}</a>}/>
    <label className="field small-field">{t("Competência")}<select value={skill} onChange={e=>setSkill(e.target.value as Skill|'')}><option value="">{t("Todas as competências")}</option>{skills.map(item=><option key={item} value={item}>{t(item)}</option>)}</select></label>
    {list.length?<div className="panel link-list padded">{list.map(item=>{
      const rule=grammar.find(rule=>rule.id===item.id)
      const entry=byId.get(item.id)
      const challenge=challengeThemes.find(theme=>theme.tasks.some(task=>task.id===item.id))
      const link=challenge?'desafios/'+challenge.id:rule?'gramatica/'+rule.id:entry&&item.skill==='pronúncia'?'falar/'+encodeURIComponent(entry.id):entry?'vocabulario/'+encodeURIComponent(entry.id):'testes/diario'
      return <a key={item.id+item.skill} href={href(link)}><span><b>{t(item.label)}</b><small>{t(item.skill)} · {item.wrong} {item.wrong===1?t('erro','Fehler'):t('erros','Fehler')}</small>
        {item.correction&&<small>{t('Resposta certa','Richtige Antwort')} · {item.id.startsWith('ler-')?t(item.correction):item.correction}</small>}
        {item.reasoning&&<small>{t(item.reasoning.pt,item.reasoning.de)}</small>}
      </span><Tag tone={item.streak===0?'amber':'blue'}>{item.next<=Date.now()||item.streak===0?t("Rever"):t("Em aprendizagem")}</Tag><ChevronRight size={18}/></a>
    })}</div>:<div className="panel empty"><span className="feature-icon green big"><CircleCheck size={28}/></span><h2>{t("Sem erros nesta seleção")}</h2><p>{t("As correções ficam aqui disponíveis quando fazes exercícios.")}</p><a className="button outline" href={href('testes/diario')}>{t("Começar a praticar")}{' '}<ArrowRight size={16}/></a></div>}
  </>
}

export function ProgressPage(){
  const t=useT()
  const {progress,prefs,profile}=useApp()
  const a2Done=a2Units.filter(unit=>progress.lessons.includes(unit.id)).length
  const stats=skills.map(skill=>{
    const records=Object.values(progress.practice).filter(item=>item.skill===skill)
    const right=records.reduce((sum,item)=>sum+item.correct,0)
    const wrong=records.reduce((sum,item)=>sum+item.wrong,0)
    return {skill,right,wrong}
  })
  return <><PageHeader title={t("O meu progresso")} description={t("Acompanha as tuas competências, as aulas concluídas e os testes.")}/>
    <GoalProgress link/>
    {!profile.teacher&&<section className="panel strip classroom-export">
      <span className="feature-icon green"><Upload size={23}/></span>
      <div><h2>{t('Partilhar progresso com a professora','Fortschritt mit der Lehrkraft teilen')}</h2>
        <p>{t('Descarrega o ficheiro com o progresso, os resultados A1 e A2 e as tuas respostas aos desafios da professora. Envia-o à professora para os partilhares.',
          'Lade die Datei mit deinem Lernfortschritt, deinen Ergebnissen auf A1 und A2 und deinen Antworten auf die Aufgaben der Lehrkraft herunter. Schick sie deiner Lehrkraft, um die Daten mit ihr zu teilen.')}</p>
      </div>
      <ShareProgressButton/>
    </section>}
    <div className="quick-grid">
      <div className="panel summary-card"><span className="feature-icon amber"><Flame size={24}/></span><strong>{dailyStreak(progress.days)}</strong><small>{t("Dias seguidos")}</small></div>
      <div className="panel summary-card"><span className="feature-icon blue"><ListChecks size={24}/></span><strong>{progress.lessons.length}</strong><small>{t("Aulas concluídas")}</small></div>
      <div className="panel summary-card"><span className="feature-icon green"><Headphones size={24}/></span><strong>{progress.minutes}</strong><small>{t("Minutos de treino")}</small></div>
    </div>
    <div className="dashboard-bottom">
      <section className="panel standard-panel"><h2>{t("Competências")}</h2>
        {stats.map(({skill,right,wrong})=><div className="stat-line" key={skill}><div><strong>{t(skill)}</strong><small>{skill==='pronúncia'?t(`${right+wrong} autoavaliações`,`${right+wrong} Selbsteinschätzungen`):right+wrong?t(`${right}/${right+wrong} certas`,`${right}/${right+wrong} richtig`):t("Por praticar")}</small></div>
          {skill==='pronúncia'?<small>{t("Registo das tuas próprias tentativas")}</small>:<Bar value={right+wrong?right/(right+wrong)*100:0} label={t(skill)}/>}</div>)}
      </section>
      <section className="panel standard-panel"><h2>{t("Aulas concluídas")}</h2>{Object.entries(trackNames).map(([track,label])=>{
        const total=lessons.filter(lesson=>lesson.track===track)
        const done=total.filter(lesson=>progress.lessons.includes(lesson.id)).length
        return <div className="stat-line" key={track}><div><strong>{t(label)}</strong><small>{done}/{total.length}</small></div><Bar value={done/total.length*100} label={t(label)}/></div>
      })}
        <div className="stat-line"><div><a href={href('a2')}><strong>{t('Alemão A2','Deutsch A2')}</strong></a><small>{a2Done}/{a2Units.length}</small></div>
          <Bar value={a2Done/a2Units.length*100} label={t('Unidades A2 concluídas','Abgeschlossene A2-Einheiten')}/>
        </div>
      </section>
    </div>
    <section className="panel standard-panel"><SectionHeader title={t("Histórico de testes")} action="Fazer um teste" to="testes"/>
      {progress.history.length?<div className="history-list">{progress.history.map(item=>{
        const theme=challengeThemes.find(theme=>theme.id===item.activity)
        const title=theme?t(...theme.name):item.activity==='a2-review'?t('Teste de revisão A2','A2-Wiederholungstest'):item.activity?.startsWith('tagesrunde-')?t('Desafio do dia','Tagesrunde'):t(item.title)
        return <details key={item.id}><summary><span><History size={17}/> <b>{title}</b></span><span>{new Date(item.date).toLocaleDateString(localeTag(prefs.locale))} · {item.total?Math.round(item.correct/item.total*100):0}% · {item.total?(item.correct/item.total*20).toLocaleString(localeTag(prefs.locale),{maximumFractionDigits:1}):0}/20</span></summary>
          {item.corrections.length?item.corrections.map((detail,i)=><div className="correction" key={i}><strong>{t(detail.prompt)}</strong><p>{detail.localizeChoices?t(detail.answer):detail.answer} → <b>{detail.localizeChoices?t(detail.expected):detail.expected}</b></p><p>{t(detail.explanation,detail.explanationDE)}</p></div>):<p>{t("Todas as respostas certas.")}</p>}
        </details>
      })}</div>:<p>{t("O primeiro resultado aparece aqui quando terminares um teste.")}</p>}
    </section>
  </>
}

export function SettingsPage(){
  const t=useT()
  const {prefs,setPrefs,progress,alert,profile,restoreProfile}=useApp()
  const [selected,setSelected]=useState(lessons[0].id)
  const [offline,setOffline]=useState('')
  const [downloading,setDownloading]=useState(false)
  const [backup,setBackup]=useState<ReturnType<typeof parseProfileBackup>|null>(null)
  const [consent,setConsent]=useState(false)
  const [restoring,setRestoring]=useState(false)
  async function download(){
    const lesson=lessons.find(item=>item.id===selected)
    if(!lesson)return
    setDownloading(true);setOffline(t('A preparar…'))
    try {await cacheAudio(lessonPhrases(lesson),(count,total)=>setOffline(t(`${count} de ${total} áudios guardados.`,`${count} von ${total} Hördateien gespeichert.`)))}
    catch(error){setOffline(t((error as Error).message))}
    finally{setDownloading(false)}
  }
  function exportFile(){
    const link=document.createElement('a')
    const url=URL.createObjectURL(new Blob([JSON.stringify(profileBackup(profile,progress),null,2)],{type:'application/json'}))
    const name=profile.name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')
    link.href=url;link.download=name?`copia-de-seguranca-${name}.json`:'copia-de-seguranca-deutsch-mit-tatiana.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1200)
  }
  async function importFile(){
    if(!backup||!consent||restoring)return
    setRestoring(true)
    try {
      await restoreProfile(backup.profile?backup:profileBackup(profile,backup.progress))
    }catch{
      alert(t('O navegador não conseguiu restaurar a cópia.','Der Browser konnte die Sicherung nicht wiederherstellen.'))
      setRestoring(false)
    }
  }
  return <><PageHeader title={t("Definições")} description={t("Personaliza as sessões, configura o áudio e guarda uma cópia do teu progresso.")}/>
    <div className="panel standard-panel"><h2>{t("O teu estudo")}</h2>
      <div className="field-grid"><label className="field">{t("Duração do treino diário")}<select value={prefs.duration} onChange={e=>setPrefs({duration:Number(e.target.value)})}>{[5,10,15,20,30].map(n=><option key={n} value={n}>{n}{' '}{t("minutos")}</option>)}</select></label></div>
      <div className="switch-list">
        <label><input type="checkbox" checked={prefs.dark} onChange={e=>setPrefs({dark:e.target.checked})}/>{' '}{t("Modo escuro")}</label>
        <label><input type="checkbox" checked={prefs.translation} onChange={e=>setPrefs({translation:e.target.checked})}/>{' '}{t("Mostrar tradução nos cartões")}</label>
        <label><input type="checkbox" checked={prefs.ipa} onChange={e=>setPrefs({ipa:e.target.checked})}/>{' '}{t("Mostrar fonética nos cartões")}</label>
      </div>
    </div>
    <div className="panel standard-panel"><h2>{t("Áudio e funcionamento offline")}</h2><p>{t("Os modelos incluídos usam vozes sintéticas de alemão da Alemanha. A velocidade «devagar» usa 0,65×.")}</p>
      <div className="actions align-end"><label className="field">{t("Velocidade normal")}<select value={prefs.rate} onChange={e=>setPrefs({rate:Number(e.target.value)})}>{[0.65,0.8,1,1.15].map(n=><option key={n} value={n}>{n.toLocaleString('pt-PT')}×</option>)}</select></label><Sound text="Hallo! Das ist der Audiotest." label={t("Testar áudio")}/></div>
      <div className="actions align-end"><label className="field">{t("Áudio offline por aula")}<select value={selected} disabled={downloading} onChange={e=>{setSelected(e.target.value);setOffline('')}}>{lessons.map(item=><option key={item.id} value={item.id}>{t(trackNames[item.track])} · {t(item.title)}</option>)}</select></label>
        <button className="button outline" onClick={download} disabled={downloading}><ArrowDownToLine size={17}/> {downloading?t("A descarregar…"):t("Descarregar áudios")}</button>
      </div>
      {offline&&<p role="status">{offline}</p>}
      <details><summary>{t("Instalar uma voz de alemão no Windows")}</summary><p>{t("Abre Definições do Windows, procura «Idioma e região», adiciona «Alemão (Alemanha)» e instala o componente de voz nas opções do idioma. Fecha e volta a abrir o navegador para atualizar a lista de vozes.")}</p></details>
    </div>
    <div className="panel standard-panel"><h2>{t("Privacidade da voz")}</h2>
      <div className="inline-sound"><LockKeyhole size={21}/><p>{t("A gravação fica disponível nesta página até a apagares ou saíres. O reconhecimento de fala é opcional e pode enviar voz ao fornecedor do navegador.")}</p></div>
      <div className="switch-list"><label><input type="checkbox" checked={prefs.recognition} onChange={e=>setPrefs({recognition:e.target.checked})}/>{' '}{t("Aceito ativar o reconhecimento de fala do navegador")}</label></div>
      <p className="muted">{t("O reconhecimento compara o texto reconhecido com o modelo. A pronúncia tem autoavaliação com gravação e reprodução.")}</p>
    </div>
    <div className="panel standard-panel"><h2>{t('Cópia de segurança','Sicherung')}</h2>
      <p>{t('Guarda uma cópia para recuperares o mesmo perfil e progresso noutro navegador ou dispositivo.',
        'Speichere eine Sicherung, damit du dasselbe Profil und deinen Lernfortschritt in einem anderen Browser oder auf einem anderen Gerät wiederherstellen kannst.')}</p>
      <div className="actions"><button className="button primary" onClick={exportFile}><ArrowDownToLine size={17}/>{' '}{t('Descarregar cópia de segurança','Sicherung herunterladen')}</button></div>
      <label className="field">{t("Escolher cópia em formato JSON")}<input type="file" accept=".json,application/json" disabled={restoring} onChange={async event=>{
        const input=event.currentTarget
        const file=input.files?.[0]
        setBackup(null)
        setConsent(false)
        if(!file)return
        setRestoring(true)
        try {setBackup(parseProfileBackup(JSON.parse(await file.text())))}
        catch {
          input.value=''
          alert(t('Escolhe uma cópia de segurança descarregada nas Definições.','Wähle eine Sicherungsdatei aus, die du in den Einstellungen heruntergeladen hast.'))
        }
        finally {setRestoring(false)}
      }}/></label>
      {backup&&<div className="switch-list"><label><input type="checkbox" checked={consent} disabled={restoring} onChange={event=>setConsent(event.target.checked)}/>{' '}
        {backup.profile?t(`Substituir o perfil e o progresso deste navegador pela cópia de ${backup.profile.name}`,
          `Das Profil und den Lernfortschritt in diesem Browser durch die Sicherung von ${backup.profile.name} ersetzen`):
          t('Substituir o progresso deste navegador pela cópia antiga e manter o perfil',
            'Den Lernfortschritt in diesem Browser durch die ältere Sicherung ersetzen und das Profil behalten')}</label></div>}
      <button className="button outline" disabled={!backup||!consent||restoring} onClick={importFile}><Upload size={17}/>{' '}{t("Importar cópia")}</button>
    </div>
  </>
}
