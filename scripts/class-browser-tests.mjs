import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root=process.env.DMT_TEST_URL??'http://127.0.0.1:4317/'
const channel=process.env.DMT_TEST_CHANNEL??'chrome'
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const exact=(name,more={})=>({name,exact:true,...more})
const button=(page,name)=>page.getByRole('button',exact(name))
const heading=(page,name,level=1)=>page.getByRole('heading',exact(name,{level})).waitFor()
const text=(page,name)=>page.getByText(name,{exact:true}).first().waitFor()
const go=(page,route)=>page.goto(root+'#/'+route)
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dmt-local-profile-v1')))
const profileName=page=>page.getByRole('textbox',exact('O teu nome'))
const newContext=browser=>browser.newContext({acceptDownloads:true})
const browser=await chromium.launch({channel,headless:true})

async function exportReport(page) {
  const [file]=await Promise.all([
    page.waitForEvent('download'),
    button(page,'Descarregar resumo para a professora').click(),
  ])
  const buffer=await readFile(await file.path())
  return {json:JSON.parse(buffer.toString('utf8')), payload:{name:file.suggestedFilename(),mimeType:'application/json',buffer}}
}

try {
  const teacherContext=await newContext(browser)
  await teacherContext.grantPermissions(['clipboard-read','clipboard-write'])
  const oldContext=await newContext(browser)
  const freshContext=await browser.newContext({...devices['Pixel 7'],acceptDownloads:true})
  const oldProgress={schema:1,practice:{},lessons:['t1'],recent:'t1',favorites:{Favoritos:['das buch']},watched:[],history:[],days:[],minutes:12,conversations:[],
    goal:{kind:'answers',target:3,title:'Drei richtige Antworten'}}
  await oldContext.addInitScript(progress=>{
    if(localStorage.getItem('dmt-test-old-profile'))return
    localStorage.setItem('dmt-test-old-profile','1')
    localStorage.setItem('dmt-active-profile','ana-borges')
    localStorage.setItem('dmt-preferences:ana-borges',JSON.stringify({name:'Ana Borges',avatar:'capybara-orange',locale:'pt'}))
    localStorage.setItem('dmt-pending-progress:ana-borges',JSON.stringify(progress))
    localStorage.setItem('dmt-pending-progress',JSON.stringify({...progress,minutes:900}))
  },oldProgress)
  const teacher=await teacherContext.newPage()
  const migrated=await oldContext.newPage()
  const fresh=await freshContext.newPage()
  const errors=[]
  for(const page of [teacher,migrated,fresh]){
    page.setDefaultTimeout(10_000)
    page.on('pageerror',error=>errors.push(String(error)))
  }

  await go(teacher,'inicio')
  await heading(teacher,'Cria o teu perfil')
  await profileName(teacher).fill('Professora Ana Bela')
  await button(teacher,'Preguiça de óculos').click()
  await teacher.getByRole('checkbox',{name:'Usar a área da professora'}).check()
  await button(teacher,'Começar').click()
  await heading(teacher,'Área da professora')
  assert.equal((await active(teacher)).teacher,true)
  await text(teacher,'Os alunos aparecem aqui quando importares os primeiros resumos.')
  await button(teacher,'Gerir desafios').click()
  await teacher.getByRole('combobox',exact('Tipo de desafio')).selectOption('custom')
  const challengeTitle='Na estação'
  await teacher.getByRole('textbox',exact('Título do desafio')).fill(challengeTitle)
  await teacher.getByRole('textbox',exact('Pergunta em alemão')).fill('Wo ist der Bahnhof?')
  await teacher.getByRole('textbox',exact('Resposta certa')).fill('Gleich um die Ecke.')
  await teacher.getByRole('textbox',exact('Primeira opção errada')).fill('Um zwölf Uhr.')
  await teacher.getByRole('textbox',exact('Segunda opção errada')).fill('Zwei Stück.')
  await teacher.getByRole('textbox',exact('Explicação da resposta')).fill('«Wo?» pergunta onde fica a estação.')
  await button(teacher,'Criar desafio').click()
  await button(teacher,'Copiar link').click()
  await text(teacher,'Link copiado.')
  const invitation=await teacher.evaluate(()=>navigator.clipboard.readText())
  assert(invitation.startsWith(root+'#/desafios/atribuido/'))

  await go(migrated,'progresso')
  await heading(migrated,'Cria o teu perfil')
  assert.equal(await profileName(migrated).inputValue(),'Ana Borges')
  assert.equal(await button(migrated,'Capivara com laranja').getAttribute('aria-pressed'),'true')
  assert(await migrated.getByRole('checkbox',{name:/Recuperar as metas e o progresso de Ana Borges/}).isChecked())
  await button(migrated,'Começar').click()
  await heading(migrated,'O meu progresso')
  await heading(migrated,'Drei richtige Antworten',2)
  assert.equal(await migrated.locator('.summary-card').nth(1).locator('strong').innerText(),'1')
  assert.equal(await migrated.locator('.summary-card').nth(2).locator('strong').innerText(),'12')
  const oldId=(await active(migrated)).id
  assert.match(oldId,uuid)
  assert.equal(await migrated.evaluate(()=>JSON.parse(localStorage.getItem('dmt-pending-progress:ana-borges')).minutes),12)
  await go(migrated,'perfis')
  await heading(migrated,'O meu perfil')
  const first=await exportReport(migrated)
  assert.equal(first.json.studentId,oldId)
  assert.equal(first.json.studentName,'Ana Borges')
  assert.match(first.payload.name,/^resumo-Ana-Borges-/)
  assert.equal(first.json.minutes,12)
  assert.equal(first.json.favorites,undefined)

  await button(teacher,'Progresso da turma').click()
  const picker=teacher.locator('input[type=file]')
  await picker.setInputFiles(first.payload)
  await text(teacher,'1 resumo lido')
  assert.equal(await teacher.locator('.classroom-student').count(),1)

  await go(migrated,'perfis')
  await profileName(migrated).fill('Ana B.')
  await button(migrated,'Guardar nome').click()
  await button(migrated,'Capivara de boina').click()
  await migrated.reload()
  await heading(migrated,'O meu perfil')
  assert.equal((await active(migrated)).id,oldId)
  assert.equal(await button(migrated,'Capivara de boina').getAttribute('aria-pressed'),'true')
  const renamed=await exportReport(migrated)
  assert.equal(renamed.json.studentName,'Ana B.')
  assert.equal(renamed.json.studentAvatar,'capybara-beret')
  assert.equal(renamed.json.studentId,oldId)

  await fresh.goto(invitation)
  await heading(fresh,'Cria o teu perfil')
  await text(fresh,'A professora só vê o teu progresso se descarregares o resumo no teu perfil e lhe enviares o ficheiro.')
  assert.equal(await fresh.locator('.avatar-option').count(),32)
  assert.equal(await fresh.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  assert.equal(await button(fresh,'Começar').isEnabled(),false)
  await profileName(fresh).fill('Ana B.')
  await button(fresh,'Gato barista').click()
  await button(fresh,'Começar').click()
  await heading(fresh,challengeTitle)
  assert.equal(fresh.url(),invitation)
  assert.notEqual((await active(fresh)).id,oldId)
  await button(fresh,'Começar desafio').click()
  await fresh.locator('.choice').filter({hasText:'Gleich um die Ecke.'}).click()
  await text(fresh,'«Wo?» pergunta onde fica a estação.')
  await button(fresh,'Ver resultado').click()
  await button(fresh,'Voltar').click()
  const finished=await exportReport(fresh)
  assert.equal(finished.json.studentName,'Ana B.')
  assert.deepEqual(Object.values(finished.json.assignments),[{correct:1,total:1}])
  assert.equal(finished.json.lessons,0)
  assert.equal(await fresh.getByRole('combobox',{name:'Escolher perfil',exact:true}).count(),0)

  await picker.setInputFiles([renamed.payload,finished.payload,first.payload,{
    name:'outro.json',mimeType:'application/json',buffer:Buffer.from('{}'),
  }])
  await text(teacher,'3 resumos lidos · 1 ficheiro inválido')
  assert.equal(await teacher.locator('.classroom-student').count(),2)
  assert.deepEqual(await teacher.locator('.classroom-student summary strong').allTextContents(),['Ana B.','Ana B.'])
  const delivered=teacher.locator('.classroom-student').filter({has:teacher.getByText('1/1',{exact:true})})
  await delivered.locator('summary').click()
  await heading(teacher,'Resumo recebido',3)
  assert.match(await delivered.innerText(),new RegExp(finished.json.studentId))
  await teacher.reload()
  await heading(teacher,'Área da professora')
  assert.equal(await teacher.locator('.classroom-student').count(),2)

  const duplicate=teacher.locator('.classroom-student').first()
  await duplicate.locator('summary').click()
  assert.match(await duplicate.innerText(),new RegExp(oldId))
  await button(teacher,'Remover ficha').click()
  await button(teacher,'Cancelar').click()
  assert.equal(await teacher.locator('.classroom-student').count(),2)
  await button(teacher,'Remover ficha').click()
  await text(teacher,'Remover do painel a ficha de Ana B.? Podes voltar a importar o ficheiro.')
  await button(teacher,'Confirmar remoção').click()
  await text(teacher,'Ficha de Ana B. removida.')
  assert.equal(await teacher.locator('.classroom-student').count(),1)
  await teacher.reload()
  await heading(teacher,'Área da professora')
  assert.equal(await teacher.locator('.classroom-student').count(),1)
  await teacher.locator('.classroom-student summary').click()
  assert.match(await teacher.locator('.classroom-student').innerText(),new RegExp(finished.json.studentId))
  await picker.setInputFiles(renamed.payload)
  await text(teacher,'1 resumo lido')
  assert.equal(await teacher.locator('.classroom-student').count(),2)

  await go(fresh,'perfis')
  await heading(fresh,'O meu perfil')
  await fresh.getByRole('combobox',exact('Idioma da página')).selectOption('de')
  await heading(fresh,'Mein Profil')
  await button(fresh,'Katze als Barista').waitFor()
  assert.equal(await fresh.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  assert.deepEqual(errors,[])
  console.log(`Passou: ${channel}, criação e migração de perfil, IDs distintos para o mesmo nome, avatares, importação e remoção de resumos, desafios e layout móvel.`)
} finally {
  await browser.close()
}
