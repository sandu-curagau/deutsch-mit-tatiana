import type { Question } from '../questions'

const texts = [
  ['1','Guten Tag! Mein Name ist Lina. Ich komme aus Österreich und wohne jetzt in Bonn. Ich spreche Deutsch und Italienisch.','De que país é a Lina?','Áustria','Alemanha','Itália','Ich komme aus Österreich indica a origem. Bonn é onde ela mora agora.'],
  ['2','Lina: Hallo, Ben! Wie geht es dir?\nBen: Gut, danke. Und dir?\nLina: Es geht. Ich bin heute müde.','Como se sente a Lina?','Está cansada','Está muito bem','Sente-se mal','«Ich bin heute müde» significa «Hoje estou cansada». É a Lina que diz isso.'],
  ['3','Zu verkaufen: ein Schreibtisch für fünfundvierzig Euro. Die Lampe kostet extra: zehn Euro. Abholung in der Gartenstraße.','Quanto custam a secretária e o candeeiro, juntos?','55 euros','45 euros','35 euros','Fünfundvierzig são 45 e zehn são 10. Extra indica um custo adicional.'],
  ['4','Der Deutschkurs beginnt heute nicht um halb neun. Wir treffen uns um neun Uhr fünfzehn im Raum drei.','A que horas começa hoje a aula?','09:15','08:30','09:50','O horário anterior é negado com nicht. A nova hora é neun Uhr fünfzehn.'],
  ['5','Für die Suppe brauche ich Kartoffeln, zwei Zwiebeln und einen Liter Wasser. Salz haben wir schon.','Qual é a quantidade de água?','Um litro','Dois litros','Meio litro','Einen Liter Wasser significa um litro de água. Zwei indica a quantidade de cebolas.'],
  ['6','Liebe Sara,\nich feiere meinen Geburtstag am Samstag, dem dritten Mai. Komm doch um fünf Uhr zu uns!\nViele Grüße\nLea','Em que data é a festa?','3 de maio','5 de março','5 de maio','Dem dritten Mai indica o terceiro dia do mês de maio. Fünf Uhr é a hora.'],
  ['7','Gehen Sie bis zur Ampel. Dort biegen Sie rechts ab. Die Apotheke ist neben dem Bahnhof, gegenüber vom Café.','Em que direção se vira no semáforo?','À direita','À esquerda','Segue-se em frente','Dort retoma o semáforo. Rechts abbiegen significa virar à direita.'],
  ['8','Wohnung zu vermieten: zwei Zimmer, Küche, Bad und Balkon. Die Miete beträgt achthundert Euro im Monat. Im Haus gibt es keinen Aufzug.','O prédio tem elevador?','Não','Sim, para os andares de cima','O anúncio não diz','Keinen Aufzug é a negação de einen Aufzug.'],
  ['9','Am Freitag sind wir mit dem Zug nach Köln gefahren. Am Samstag haben wir das Museum besucht. Am Sonntag sind wir zurückgekommen.','O que fizeram no sábado?','Visitaram o museu','Foram para Colónia','Regressaram de Colónia','Am Samstag introduz a frase com das Museum besucht.'],
  ['10','Das Hotel sucht eine Mitarbeiterin oder einen Mitarbeiter für die Rezeption. Arbeitszeit: Montag bis Freitag, von sieben bis fünfzehn Uhr.','Qual é o local de trabalho?','Receção de hotel','Restaurante','Lavandaria','Für die Rezeption indica o posto de trabalho.'],
  ['11','Ihre Tabletten nehmen Sie morgens und abends. Trinken Sie viel Wasser. Wenn Sie am Freitag noch Fieber haben, rufen Sie bitte an.','Quando deve tomar os comprimidos?','De manhã e à noite','Só à noite','Ao meio-dia','Morgens und abends indica duas alturas do dia.'],
  ['12','Guten Tag, Ihre Reservierung gilt für zwei Nächte. Das Frühstück ist im Preis inbegriffen. Der Frühstücksraum ist im Erdgeschoss.','Onde fica a sala de pequenos-almoços?','No rés do chão','No primeiro andar','Na cave','Im Erdgeschoss significa no rés do chão.'],
]

export const reading = texts.map(([chapter,text,prompt,answer,wrong1,wrong2,explanation])=>({
  chapter:Number(chapter),question:{
    id:chapter==='2'?'ler-2-befinden':'ler-'+chapter,skill:'vocabulário',prompt,stem:text,options:[answer,wrong1,wrong2],answer,explanation,reveal:text,
  } satisfies Question,
}))

const corrections=[
  {chapter:1,wrong:'Ich Deutsch lerne.',answer:'Ich lerne Deutsch.',why:'Numa afirmação simples, o verbo conjugado vem em segundo lugar.'},
  {chapter:2,wrong:'Sie sind heute müde.',prompt:'Transforma a afirmação numa pergunta neutra de sim ou não.',answer:'Sind Sie heute müde?',why:'O verbo vem em primeiro lugar na pergunta neutra de sim ou não.'},
  {chapter:3,wrong:'Das ist ein Lampe.',answer:'Das ist eine Lampe.',why:'Lampe é feminino. Usa eine no nominativo.'},
  {chapter:4,wrong:'Ich aufstehe um sieben.',answer:'Ich stehe um sieben auf.',why:'A partícula do verbo separável aufstehen vai para o fim.'},
  {chapter:5,wrong:'Ich kaufe ein Apfel.',answer:'Ich kaufe einen Apfel.',why:'Apfel é masculino e é o objeto direto de kaufen. Usa einen no acusativo.'},
  {chapter:6,wrong:'Der Termin ist am dritte Mai.',answer:'Der Termin ist am dritten Mai.',why:'Depois de am, o ordinal leva a terminação -en.'},
  {chapter:7,wrong:'Ich fahre mit den Bus.',answer:'Ich fahre mit dem Bus.',why:'Mit exige dativo. O masculino singular der torna-se dem.'},
  {chapter:8,wrong:'Ich habe ein Zimmer reservieren.',answer:'Ich habe ein Zimmer reserviert.',why:'No Perfekt, reservieren tem particípio reserviert.'},
  {chapter:9,wrong:'Ich habe nach Berlin gefahren.',answer:'Ich bin nach Berlin gefahren.',why:'Nesta frase, fahren exprime deslocação e forma o Perfekt com sein.'},
  {chapter:10,wrong:'Ich muss arbeite heute.',answer:'Ich muss heute arbeiten.',why:'O infinitivo arbeiten vai para o fim da frase com o modal muss.'},
  {chapter:11,wrong:'Ich darfe hier warten.',answer:'Ich darf hier warten.',why:'A primeira pessoa do presente de dürfen é ich darf.'},
  {chapter:12,wrong:'Ich bin in die Küche.',answer:'Ich bin in der Küche.',why:'A localização com in usa dativo; die Küche torna-se der Küche.'},
]

export const sentenceCorrections=corrections.map(({chapter,wrong,prompt,answer,why})=>({
  chapter,question:{id:chapter===2?'corrigir-2-befinden':'corrigir-'+chapter,skill:'gramática',prompt:prompt??'Corrige a frase em alemão.',stem:wrong,answer,explanation:why,reveal:answer,exactCase:true} satisfies Question,
}))
