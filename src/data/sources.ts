export const worksheetFiles=[
  {file:'1DEUTS_1.PDF',pages:1,category:'Ficha',summary:'Mapa da República Federal da Alemanha (2007), estados, capitais, cidades, países vizinhos e mares.',link:'aula/t12'},
  {file:'2KURSS_1.PDF',pages:1,category:'Ficha',summary:'Sete expressões de aula e seis exemplos ilustrados de horas.',link:'aula/t3'},
  {file:'3DIEMO_1.PDF',pages:2,category:'Ficha',summary:'Dias da semana e meses (p. 1), estações, meteorologia e partes do dia (p. 2).',link:'aula/t7'},
  {file:'4LNDER_1.PDF',pages:1,category:'Ficha',summary:'Vinte países, bandeiras e formas das nacionalidades, incluindo a variante Holländer/in.',link:'aula/t11'},
  {file:'EINHEI_1.PDF',pages:3,category:'Vídeos',summary:'Oito ligações: apresentações, registo formal, soletração, idade, bem-estar, negação e números.',link:'biblioteca/videos'},
  {file:'EINHEI_2.PDF',pages:2,category:'Vídeos',summary:'Seis ligações: Alemanha, estações, países, nacionalidades, alfabeto e artigos.',link:'biblioteca/videos'},
]
export const resources=[
  {title:'Áudio do livro do aluno · Klett',url:'https://www.klett-sprachen.de/berliner-platz-1-neu/t-1/NP01160602701',note:'Pacote vendido pela editora. Inclui uma amostra oficial do capítulo 5, exercício 8, faixa 45.'},
  {title:'Áudio do caderno de exercícios · Klett',url:'https://www.klett-sprachen.de/berliner-platz-neu/c-888',note:'A editora indica que o acesso aos MP3 requer o código que acompanha o livro.'},
  {title:'Treino de pronúncia · Goethe-Institut',url:'https://www.goethe.de/de/spr/ueb/ast.html',note:'Treino externo de sons, ritmo e articulação.'},
  {title:'Start Deutsch 1 · Goethe-Institut',url:'https://www.goethe.de/ins/be/de/m/spr/prf/gzsd1/ueb.html',note:'Exemplos e materiais oficiais para preparação A1.'},
  {title:'Ortografia dos números · Duden',url:'https://www.duden.de/sprachwissen/rechtschreibregeln/zahlen-und-ziffern',note:'Referência para cardinais, ordinais e datas.'},
  {title:'Gramática A1 · Deutsche Welle',url:'https://static.dw.com/downloads/52718691/grammar-overview-nicos-weg-a1.pdf',note:'Quadro de referência Nicos Weg para gramática A1.'},
]
const rows = [
  ['5ptmC5GWaqg','HalloDeutschschule','Sich vorstellen und buchstabieren','Apresentar-se e soletrar','t2',1,1],
  ['cDYK2CGCI1s','HalloDeutschschule','Formell oder informell','Apresentações formais e informais','t2',1,1],
  ['uMi6ey3pMhY','HalloDeutschschule','Sich und andere vorstellen','Apresentações e números','t2',1,1],
  ['0p2-crfRm2Q','HalloDeutschschule','Hast du eine Freundin? „Nicht“ oder „kein“','Negação e diálogos','t2',1,2],
  ['C2Eh8zk-TSs','LearnGerman','Wie geht’s?','Perguntar como alguém está','a1-2',1,2],
  ['6IjIYFeAzV0','LearnGerman','Zahlen · Teil 1','Números de 1 a 20','t5',1,2],
  ['AavJmaAqIyU','LearnGerman','Zahlen · Teil 2','Números de 21 a 100','t5',1,3],
  ['A1kNbl9iAnc','LearnGerman','Zahlen · Teil 3','Números a partir de 100','t5',1,3],
  ['jrT_b7YOjRo','AndreaThionville','Deutschland – Geographie und Kultur','Geografia e cultura da Alemanha','t12',2,1],
  ['XmOW8_UDpjk','Kinderplatz','Die Jahreszeiten','Estações do ano','t9',2,1],
  ['tcqayKf6A04','Benjamin-DerDeutschlehrer','Länder, Sprachen und Nationalitäten','Países, línguas e nacionalidades','t11',2,1],
  ['w5ygRGrBlHA','MevrouwEbbers','Alfabeto (referência da ficha)','Alfabeto','t4',2,2],
  ['wSmp39PZg9g','Benjamin-DerDeutschlehrer','Das Alphabet','Alfabeto e soletração','t4',2,2],
  ['5Vj7giLAiHk','LingsterAcademy','Der, die oder das?','Género e artigos','a1-3',2,2],
] as const
export const videos=rows.map(([id,channel,title,topic,lesson,file,page])=>({
  id,title,topic,lesson,source:`EINHEI_${file}.PDF · p. ${page}`,
  url:`https://www.youtube.com/watch?v=${id}${id==='5Vj7giLAiHk'?'&t=89s':''}&ab_channel=${channel}`,
  start:id==='5Vj7giLAiHk'?89:0,
  available:id!=='w5ygRGrBlHA',
}))
export const alternativeVideo='wSmp39PZg9g'
