import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root=process.env.DMT_TEST_URL??'http://127.0.0.1:4317/'
const only=process.env.DMT_TEST_CHANNEL
const routes={
  inicio:'O teu espaço de estudo',professora:'Matéria da professora',curso:'Curso completo A1',
  falar:'Aprender a falar',ouvir:'Aprender a ouvir',vocabulario:'Vocabulário',gramatica:'Gramática',
  conversa:'Conversação com a Anna',jogos:'Jogos educativos',hotelaria:'Alemão para hotelaria',
  testes:'Testes e avaliações',erros:'Os meus erros',progresso:'O meu progresso',biblioteca:'Biblioteca',definicoes:'Definições',
  'laboratorio/clock':'Relógio alemão','laboratorio/calendar':'Calendário e datas',
  'laboratorio/countries':'Países, nacionalidades e línguas','laboratorio/germany':'Mapa da Alemanha',
  'laboratorio/weather':'Estações e meteorologia','laboratorio/sounds':'Alfabeto e soletração',
  'laboratorio/profile':'A minha apresentação','laboratorio/numbers':'Os números em alemão',
}
async function opened(page,route,title){
  await page.goto(root+'#/'+route)
  await page.getByRole('heading',{name:title,level:1,exact:true}).waitFor()
}
async function setup(page){
  await page.goto(root)
  await page.getByRole('textbox',{name:'O teu nome',exact:true}).fill('Perfil de ensaio')
  await page.getByRole('button',{name:'Mocho de óculos',exact:true}).click()
  await page.getByRole('button',{name:'Começar',exact:true}).click()
  await page.getByRole('heading',{name:routes.inicio,level:1,exact:true}).waitFor()
}
async function testChannel(channel){
  const browser=await chromium.launch({channel,headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
  try {
    const context=await browser.newContext({viewport:{width:1440,height:940},acceptDownloads:true})
    await context.grantPermissions(['microphone'])
    await context.addInitScript(()=>{
      window.played=[]
      const prototype=HTMLMediaElement.prototype
      const native=prototype.play
      prototype.play=function(){
        const element=this
        element.addEventListener('timeupdate',()=>window.played.push({url:element.currentSrc,rate:element.playbackRate,time:element.currentTime,pitch:element.preservesPitch,duration:element.duration}),{once:true})
        return native.call(element)
      }
    })
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
    await setup(page)
    for(const [route,title] of Object.entries(routes))await opened(page,route,title)
    assert.equal(await page.locator('.number-list > div').count(),20)
    await opened(page,'ouvir',routes.ouvir)
    const howAreYou=page.getByRole('link',{name:/Como estás\?/})
    assert.match(await howAreYou.innerText(),/Pergunta como alguém está e aprende a dizer como te sentes\./)
    await howAreYou.click()
    await page.getByRole('heading',{name:'Escuta · Como estás?',level:1,exact:true}).waitFor()
    await page.getByRole('button',{name:'Começar',exact:true}).click()
    await page.getByRole('heading',{name:'Ouve e escolhe o significado.',exact:true}).waitFor()
    assert.match(await page.locator('.quiz-options').innerText(),/bem|contente|cansado|andando|E tu|E o senhor|Como estás|Como está|melhor|sinto-me mal/i)
    await opened(page,'aula/a1-2','Como estás?')
    await page.getByRole('heading',{name:'Perguntar a um colega como está',exact:true}).waitFor()
    await opened(page,'aula/a1-1','Cumprimentos e apresentações')
    await page.getByRole('heading',{name:'Preencher uma ficha de inscrição',exact:true}).waitFor()
    await page.getByRole('textbox',{name:'Vorname',exact:true}).fill('Lina')
    await page.getByRole('textbox',{name:'Nachname',exact:true}).fill('Bonn')
    await page.getByRole('textbox',{name:'Wohnort',exact:true}).fill('Bonn')
    await page.getByRole('textbox',{name:'Telefonnummer',exact:true}).fill('0170-555-0142')
    await page.getByRole('button',{name:'Verificar ficha',exact:true}).click()
    assert.equal(await page.getByText('Certo',{exact:true}).count(),3)
    await page.getByText('Keller',{exact:true}).waitFor()
    await opened(page,'aula/a1-4','Que horas são?')
    await page.getByRole('textbox',{name:'Escreve a tua resposta em alemão'}).fill('Hallo Ben, ich komme um zehn Uhr.')
    await page.getByText('Comparar com a resposta modelo',{exact:true}).click()
    await page.getByText(/Ich komme heute erst um neun Uhr zwanzig/).waitFor()
    await opened(page,'a2/a2-freizeit','Convidar e combinar planos')
    await page.getByRole('heading',{name:'Combinar um plano a dois',exact:true}).waitFor()
    await page.getByText('Ver diálogo modelo',{exact:true}).click()
    await page.getByText(/Treffen wir uns um vier am Parkeingang/).waitFor()
    await opened(page,'a2/a2-umsteigen/pratica','Viajar e fazer transbordo')
    for(let i=0;i<4;i++){
      const options=page.locator('.quiz-options .choice')
      if(await options.count())await options.first().click()
      else{
        await page.locator('.quiz-card input').fill('um')
        await page.getByRole('button',{name:'Verificar',exact:true}).click()
      }
      await page.getByRole('button',{name:'Avançar',exact:true}).click()
    }
    await page.getByRole('heading',{name:'Welche Alternative haben Reisende nach Celle?',exact:true}).waitFor()
    await page.getByRole('button',{name:'Ouvir o enunciado',exact:true}).click()
    await page.waitForFunction(()=>window.played.some(item=>item.url.endsWith('a054a406.mp3')&&item.duration>10))
    await page.locator('.choice').filter({hasText:'Sie können die S-Bahn um 14:32 Uhr nehmen.'}).click()
    await page.getByText('A última frase dá a alternativa para Celle. O atraso de vinte minutos refere-se ao Regionalexpress.',{exact:true}).waitFor()
    await opened(page,'definicoes',routes.definicoes)
    for(const rate of ['1','0.65','0.8','1.15']){
      await page.getByLabel('Velocidade normal').selectOption(rate)
      await page.getByRole('button',{name:'Testar áudio',exact:true}).click()
      await page.waitForFunction(rate=>window.played.some(item=>item.rate===Number(rate)&&item.url.endsWith('.mp3')&&item.time>0&&item.duration>0.15&&item.pitch),rate)
      await page.getByRole('button',{name:'Testar áudio',exact:true}).waitFor()
      await page.waitForFunction(()=>document.querySelector('[aria-label="Testar áudio"]')?.getAttribute('aria-busy')==='false')
    }
    await opened(page,'falar',routes.falar)
    await page.getByRole('button',{name:'Gravar a minha voz',exact:true}).click()
    await page.getByRole('button',{name:'Parar gravação',exact:true}).waitFor()
    await page.waitForTimeout(720)
    await page.getByRole('button',{name:'Parar gravação',exact:true}).click()
    const recording=page.locator('audio[aria-label="Ouvir a minha gravação"]')
    await recording.waitFor()
    assert(await recording.evaluate(async element=>(await (await fetch(element.src)).blob()).size)>200)
    await recording.evaluate(async element=>{await element.play()})
    await page.waitForFunction(()=>window.played.some(item=>item.url.startsWith('blob:')&&item.time>0))
    await page.getByRole('button',{name:'Satisfeita com a tentativa'}).click()
    await page.getByRole('button',{name:'Apagar gravação'}).click()
    await recording.waitFor({state:'detached'})
    await opened(page,'conversa/hotel-atender','Atender um hóspede')
    const beforeCue=await page.evaluate(()=>window.played.length)
    await page.getByRole('button',{name:'Ouvir',exact:true}).click()
    await page.waitForFunction(before=>window.played.slice(before).some(item=>item.url.endsWith('.mp3')&&item.time>0),beforeCue)
    const cue=(await page.evaluate(()=>window.played.at(-1))).url
    const beforeReply=await page.evaluate(()=>window.played.length)
    await page.getByRole('button',{name:/Auf welchen Namen/}).click()
    await page.getByRole('button',{name:'Ouvir a resposta'}).click()
    await page.waitForFunction(([cue,before])=>window.played.slice(before).some(item=>item.url.endsWith('.mp3')&&item.url!==cue&&item.time>0),[cue,beforeReply])
    await page.getByRole('button',{name:'Continuar',exact:true}).click()
    await page.getByRole('button',{name:/Das Frühstück ist von/}).click()
    await page.getByRole('button',{name:'Concluir diálogo'}).click()
    await page.getByRole('heading',{name:'Diálogo concluído'}).waitFor()
    await opened(page,'laboratorio/clock',routes['laboratorio/clock'])
    await page.getByRole('button',{name:'08:45',exact:true}).click()
    await page.getByText('Viertel vor neun',{exact:true}).waitFor()
    await page.getByLabel('Horas',{exact:true}).selectOption('9')
    await page.getByLabel('Minutos',{exact:true}).selectOption('15')
    await page.getByText('Viertel nach neun',{exact:true}).waitFor()
    await opened(page,'biblioteca/inventario',routes.biblioteca)
    await page.getByRole('heading',{name:'256 páginas contabilizadas'}).waitFor()
    assert.equal(await page.locator('tbody tr').count(),24)
    await opened(page,'biblioteca/videos',routes.biblioteca)
    assert.equal(await page.locator('.video-tile').count(),14)
    await page.getByRole('link',{name:/Alfabeto \(referência da ficha\)/}).click()
    await page.getByText('Ligação original indisponível',{exact:true}).waitFor()
    await page.getByRole('link',{name:'Abrir alternativa'}).click()
    await page.getByRole('heading',{name:'Das Alphabet',exact:true}).waitFor()
    await opened(page,'vocabulario',routes.vocabulario)
    await page.getByRole('textbox',{name:'Pesquisar vocabulário'}).fill('buch')
    await page.getByRole('heading',{name:'das Buch',exact:true}).waitFor()
    await page.locator('article').filter({has:page.getByRole('heading',{name:'das Buch',exact:true})}).getByRole('button',{name:'Adicionar aos favoritos'}).click()
    await page.reload()
    await page.getByLabel('Filtrar por lista de favoritos').selectOption('Favoritos')
    await page.getByRole('heading',{name:'das Buch',exact:true}).waitFor()
    await opened(page,'testes',routes.testes)
    await page.getByLabel('Tipo de exercício').selectOption('reading')
    await page.getByLabel('Número máximo de perguntas').selectOption('6')
    await page.getByRole('button',{name:'Começar'}).click()
    for(let i=0;i<6;i++){
      await page.locator('.choice').first().click()
      await page.getByRole('status').first().waitFor()
      await page.getByRole('button',{name:i===5?'Ver resultado':'Avançar',exact:true}).click()
    }
    await page.getByRole('heading',{name:'Sessão terminada'}).waitFor()
    assert.match(await page.locator('.score').innerText(),/\/ 20/)
    await opened(page,'progresso',routes.progresso)
    await page.getByText('Registo das tuas próprias tentativas').waitFor()
    assert.equal(await page.locator('.history-list details').count(),1)
    await opened(page,'definicoes',routes.definicoes)
    const exported=page.waitForEvent('download')
    await page.getByRole('button',{name:'Exportar progresso',exact:true}).click()
    const download=await exported
    const snapshot=JSON.parse(await readFile(await download.path(),'utf8'))
    assert.equal(snapshot.progress.history.length,1)
    assert.equal(snapshot.progress.favorites.Favoritos.length,1)
    const profileId=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dmt-local-profile-v1')).id)
    assert.equal(await profileId(),snapshot.profile.id)
    await page.getByLabel('Escolher cópia em formato JSON').setInputFiles(await download.path())
    await page.getByLabel('Substituir o perfil e o progresso deste navegador pela cópia de Perfil de ensaio').check()
    await page.getByRole('button',{name:'Importar cópia'}).click()
    await page.getByText('Perfil e progresso restaurados.',{exact:true}).waitFor()
    assert.equal(await profileId(),snapshot.profile.id)
    await page.getByRole('button',{name:'Fechar aviso',exact:true}).click()
    const oldProgress={...snapshot.progress,minutes:snapshot.progress.minutes+42}
    await page.getByLabel('Escolher cópia em formato JSON').setInputFiles({
      name:'copia-antiga.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(oldProgress)),
    })
    await page.getByLabel('Substituir o progresso deste navegador pela cópia antiga e manter o perfil').check()
    await page.getByRole('button',{name:'Importar cópia'}).click()
    await page.getByText('Perfil e progresso restaurados.',{exact:true}).waitFor()
    assert.equal(await profileId(),snapshot.profile.id)
    await opened(page,'progresso',routes.progresso)
    assert.equal(await page.locator('.summary-card').nth(2).locator('strong').innerText(),String(oldProgress.minutes))
    await opened(page,'definicoes',routes.definicoes)
    if(!process.env.DMT_SKIP_OFFLINE){
      await page.waitForFunction(()=>navigator.serviceWorker.controller)
      await page.getByRole('button',{name:'Descarregar áudios'}).click()
      await page.getByText(/(\d+) de \1 áudios guardados/).waitFor()
      await context.setOffline(true)
      await page.goto(root+'#/aula/t1')
      await page.reload()
      await page.getByRole('heading',{name:'Cumprimentos e despedidas',level:1}).waitFor()
      await page.getByRole('button',{name:'Ouvir',exact:true}).first().click()
      await page.waitForFunction(()=>window.played.some(item=>item.url.endsWith('.mp3')&&item.time>0))
      await context.setOffline(false)
    }
    const mobile=await browser.newPage({...devices['Pixel 7']})
    await setup(mobile)
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await mobile.getByRole('button',{name:'Abrir menu'}).click()
    await mobile.getByRole('navigation').getByRole('link',{name:'Matéria da professora',exact:true}).click()
    await mobile.getByRole('heading',{name:'Matéria da professora',level:1}).waitFor()
    await mobile.getByRole('button',{name:'Ativar modo escuro'}).click()
    assert.equal(await mobile.locator('html').getAttribute('data-theme'),'dark')
    assert.deepEqual(errors,[])
    console.log(`Passou: ${channel}, 23 ecrãs, MP3 e 4 velocidades, microfone simulado, vídeo, diálogo, relógio, favoritos, teste, cópia, modo escuro e navegação móvel.`)
  } finally {await browser.close()}
}
for(const channel of only?[only]:['chrome','msedge'])await testChannel(channel)
