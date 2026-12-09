import type { Question } from '../questions'

type Theme = {id:string; name:[string,string]; description:[string,string]; tasks:Question[]}
type Task = {
  id:string; skill:Question['skill']; prompt:string; stem?:string; audio?:string; answer:string; wrong?:[string,string];
  why:[string,string]; model?:string; accepted?:string[];
}
function question(task:Task):Question {
  return {
    id:'klasse-'+task.id,skill:task.skill,prompt:task.prompt,stem:task.stem,audio:task.audio,
    answer:task.answer,options:task.wrong?[task.answer,...task.wrong]:undefined,accepted:task.accepted,
    explanation:task.why[0],explanationDE:task.why[1],reveal:task.model,exactCase:!task.wrong,requireCase:task.id==='hotel-key',
  }
}
const listen='Hör zu und wähle die richtige Antwort.'
const read='Lies den Text und beantworte die Frage.'
const reply='Welche Antwort passt am besten?'
const gaps='Ergänze den Satz.'
const hotel:Task[]=[
  {id:'hotel-reservation',skill:'vocabulário',prompt:reply,stem:'Guten Abend. Ich habe ein Zimmer reserviert.',answer:'Auf welchen Namen haben Sie reserviert?',wrong:['Wo haben Sie gefrühstückt?','Möchten Sie schon auschecken?'],why:['O hóspede já tem uma reserva. Aqui interessa saber em que nome foi feita. «Auf welchen Namen …?» é uma pergunta formal adequada.','Der Gast hat bereits ein Zimmer reserviert. Mit „Auf welchen Namen …?“ fragst du höflich nach dem Namen für die Buchung.'],model:'Auf welchen Namen haben Sie reserviert?'},
  {id:'hotel-breakfast',skill:'compreensão oral',prompt:listen,stem:'Wann beginnt das Frühstück?',audio:'Das Frühstück gibt es von sieben bis zehn Uhr.',answer:'Um sieben Uhr.',wrong:['Um zehn Uhr.','Um halb sieben.'],why:['«Von sieben bis zehn Uhr» indica um intervalo. O pequeno-almoço começa às sete e termina às dez.','„Von sieben bis zehn Uhr“ gibt einen Zeitraum an. Das Frühstück beginnt um sieben und endet um zehn.'],model:'Das Frühstück beginnt um sieben Uhr.'},
  {id:'hotel-floor',skill:'vocabulário',prompt:read,stem:'Zimmer 204 liegt im zweiten Stock. Der Aufzug ist neben der Rezeption. Wo liegt Zimmer 204?',answer:'Im zweiten Stock.',wrong:['Im ersten Stock.','Im Erdgeschoss.'],why:['«Im zweiten Stock» significa «no segundo andar». O texto indica também onde fica o elevador.','„Im zweiten Stock“ nennt die Etage des Zimmers. Neben der Rezeption ist der Aufzug.'],model:'Zimmer 204 liegt im zweiten Stock.'},
  {id:'hotel-card',skill:'gramática',prompt:gaps,stem:'Kann ich ___ Karte bezahlen?',answer:'mit',wrong:['aus','bei'],why:['«Mit Karte bezahlen» indica o meio de pagamento. «Mit» rege o dativo. Nesta expressão habitual, «Karte» aparece sem artigo.','„Mit Karte bezahlen“ nennt das Zahlungsmittel. „Mit“ verlangt den Dativ. In dieser festen Wendung steht „Karte“ ohne Artikel.'],model:'Kann ich mit Karte bezahlen?'},
  {id:'hotel-key',skill:'escrita',prompt:'Schreib den Satz mit der richtigen Groß- und Kleinschreibung.',stem:'hier ist ihr zimmerschlüssel. (höfliche Anrede)',answer:'Hier ist Ihr Zimmerschlüssel.',why:['«Hier» inicia a frase. «Ihr» é o possessivo da forma de tratamento formal e «Zimmerschlüssel» é um substantivo. Os três escrevem-se com maiúscula neste exemplo.','„Hier“ steht am Satzanfang. „Ihr“ gehört zur höflichen Anrede und „Zimmerschlüssel“ ist ein Substantiv. Deshalb werden hier alle drei Wörter großgeschrieben.'],model:'Hier ist Ihr Zimmerschlüssel.'},
]
const city:Task[]=[
  {id:'city-train',skill:'compreensão oral',prompt:listen,stem:'Auf welchem Gleis fährt der Zug nach Bonn ab?',audio:'Der Zug nach Bonn fährt heute von Gleis drei ab.',answer:'Auf Gleis drei.',wrong:['Auf Gleis zwei.','Auf Gleis vier.'],why:['«Von Gleis drei» indica de que linha parte o comboio. «Fährt … ab» vem de «abfahren».','„Von Gleis drei“ nennt das Abfahrtsgleis. „Fährt … ab“ ist eine Form von „abfahren“.'],model:'Der Zug fährt von Gleis drei ab.'},
  {id:'city-left',skill:'vocabulário',prompt:read,stem:'Gehen Sie geradeaus bis zur Ampel. Biegen Sie dort links ab. Wo biegen Sie ab?',answer:'An der Ampel.',wrong:['Am Bahnhof.','An der Bushaltestelle.'],why:['«Bis zur Ampel» significa «até ao semáforo». «Dort» retoma esse local.','„Bis zur Ampel“ nennt den Punkt, bis zu dem du gehst. „Dort“ bezieht sich auf die Ampel.'],model:'An der Ampel biegen Sie links ab.'},
  {id:'city-ticket',skill:'vocabulário',prompt:reply,stem:'Guten Tag. Eine Fahrkarte nach Berlin, bitte.',answer:'Einfach oder hin und zurück?',wrong:['Mit Milch oder ohne Milch?','Mit Frühstück oder ohne Frühstück?'],why:['Ao comprar um bilhete, «einfach» significa só ida. «Hin und zurück» significa ida e volta.','Bei einer Fahrkarte bedeutet „einfach“ nur die Hinfahrt. „Hin und zurück“ schließt die Rückfahrt ein.'],model:'Einfach oder hin und zurück?'},
  {id:'city-bus',skill:'gramática',prompt:gaps,stem:'Wir fahren mit ___ Bus zum Bahnhof.',answer:'dem',wrong:['den','der'],why:['«Mit» rege o dativo. No singular, o artigo de «der Bus» passa a «dem».','„Mit“ verlangt den Dativ. Bei „der Bus“ lautet der bestimmte Artikel im Dativ Singular „dem“.'],model:'Wir fahren mit dem Bus zum Bahnhof.'},
  {id:'city-time',skill:'compreensão oral',prompt:listen,stem:'Wann fährt der Bus?',audio:'Der Bus fährt um Viertel vor neun.',answer:'08:45 Uhr',wrong:['09:15 Uhr','08:15 Uhr'],why:['«Viertel vor neun» é um quarto de hora antes das nove, ou seja, 08:45.','„Viertel vor neun“ bedeutet: Es fehlen noch 15 Minuten bis neun Uhr. Das ist 08:45 Uhr.'],model:'Der Bus fährt um Viertel vor neun.'},
]
const cafe:Task[]=[
  {id:'cafe-milk',skill:'compreensão oral',prompt:listen,stem:'Was möchte die Person trinken?',audio:'Ich nehme einen Tee ohne Milch, bitte.',answer:'Einen Tee ohne Milch.',wrong:['Einen Kaffee mit Milch.','Einen Tee mit Milch.'],why:['A pessoa pede chá. «Ohne Milch» indica que o quer sem leite.','Die Person bestellt Tee. „Ohne Milch“ bedeutet, dass keine Milch in den Tee soll.'],model:'Ich nehme einen Tee ohne Milch, bitte.'},
  {id:'cafe-price',skill:'vocabulário',prompt:read,stem:'Kaffee: 2 Euro. Kuchen: 3 Euro. Was kostet beides zusammen?',answer:'Fünf Euro.',wrong:['Drei Euro.','Sechs Euro.'],why:['«Beides zusammen» refere-se aos dois itens juntos. A soma de 2 e 3 é 5 euros.','„Beides zusammen“ meint Kaffee und Kuchen. Zwei plus drei sind fünf Euro.'],model:'Zusammen kostet das fünf Euro.'},
  {id:'cafe-article',skill:'gramática',prompt:gaps,stem:'Ich hätte gern ___ Kaffee.',answer:'einen',wrong:['ein','eine'],why:['«Kaffee» é masculino e é o objeto direto de «hätte gern». Usa-se «einen» no acusativo masculino.','„Kaffee“ ist maskulin und steht hier im Akkusativ. Der unbestimmte Artikel lautet deshalb „einen“.'],model:'Ich hätte gern einen Kaffee.'},
  {id:'cafe-receipt',skill:'vocabulário',prompt:reply,stem:'Sie haben gegessen und möchten jetzt bezahlen. Was sagen Sie?',answer:'Die Rechnung, bitte.',wrong:['Die Speisekarte, bitte.','Ein Glas Wasser, bitte.'],why:['«Die Rechnung, bitte» é uma forma cortês de pedir a conta. «Die Speisekarte» é a ementa.','Mit „Die Rechnung, bitte“ bittest du höflich um die Rechnung. Die Speisekarte zeigt, was du bestellen kannst.'],model:'Die Rechnung, bitte.'},
  {id:'cafe-all',skill:'compreensão oral',prompt:listen,stem:'Was bedeutet die Frage?',audio:'Darf es sonst noch etwas sein?',answer:'Die Bedienung fragt, ob du noch etwas möchtest.',wrong:['Die Bedienung fragt nach deinem Namen.','Die Bedienung bringt gleich die Rechnung.'],why:['«Sonst noch etwas» quer dizer «mais alguma coisa». Aqui, a pessoa que atende pergunta se queres pedir algo mais.','„Sonst noch etwas“ fragt nach einem zusätzlichen Wunsch. Die Bedienung möchte wissen, ob du noch etwas bestellen willst.'],model:'Darf es sonst noch etwas sein?'},
]
const wordOrder:Task[]=[
  {id:'order-today',skill:'gramática',prompt:'Bilde einen Satz. Beginne mit „Heute“ und verwende alle Wörter.',stem:'heute · ich · arbeite · im Hotel',answer:'Heute arbeite ich im Hotel.',why:['«Heute» ocupa a primeira posição. O verbo conjugado «arbeite» vem a seguir e o sujeito «ich» fica depois do verbo.','„Heute“ steht an erster Stelle. Das finite Verb „arbeite“ steht an zweiter Stelle, danach kommt das Subjekt „ich“.'],model:'Heute arbeite ich im Hotel.'},
  {id:'order-question',skill:'gramática',prompt:'Bilde aus diesen Wörtern eine neutrale Ja-/Nein-Frage.',stem:'Sie · haben · eine Reservierung',answer:'Haben Sie eine Reservierung?',why:['Numa pergunta neutra de sim ou não, o verbo conjugado «haben» vem antes do sujeito «Sie».','In einer neutralen Ja-/Nein-Frage steht das finite Verb „haben“ am Anfang, danach folgt das Subjekt „Sie“.'],model:'Haben Sie eine Reservierung?'},
  {id:'order-separable',skill:'gramática',prompt:'Bilde einen Satz. Beginne mit „Ich“ und verwende alle Wörter.',stem:'ich · um sieben Uhr · stehe · auf',answer:'Ich stehe um sieben Uhr auf.',why:['«Aufstehen» é separável. Na frase principal, «stehe» fica na segunda posição e «auf» no fim.','„Aufstehen“ ist trennbar. Im Hauptsatz steht „stehe“ an zweiter Stelle und „auf“ am Ende.'],model:'Ich stehe um sieben Uhr auf.'},
  {id:'order-dative',skill:'gramática',prompt:gaps,stem:'Der Schlüssel liegt auf ___ Tisch.',answer:'dem',wrong:['den','die'],why:['«Wo?» pergunta onde está a chave. Com «auf» num local fixo, usa-se o dativo. «Der Tisch» passa a «dem Tisch».','„Wo?“ fragt nach dem Ort. Bei einer Ortsangabe mit „auf“ steht der Dativ. Aus „der Tisch“ wird „dem Tisch“.'],model:'Der Schlüssel liegt auf dem Tisch.'},
  {id:'order-politeness',skill:'gramática',prompt:'Ergänze die höfliche Anrede.',stem:'Entschuldigen ___, wo ist die Rezeption?',answer:'Sie',wrong:['du','ihr'],why:['A fórmula cortês «Entschuldigen Sie» usa «Sie» com maiúscula.','Die höfliche Aufforderung lautet „Entschuldigen Sie“. Das Anredepronomen „Sie“ wird großgeschrieben.'],model:'Entschuldigen Sie, wo ist die Rezeption?'},
]

export const challengeThemes:Theme[]=[
  {id:'hotel',name:['Missão Receção','Mission Rezeption'],description:['Faz o check-in e responde aos hóspedes em alemão.','Begrüße Gäste beim Check-in und beantworte ihre Fragen auf Deutsch.'],tasks:hotel.map(question)},
  {id:'stadt',name:['Rota pela cidade','Unterwegs in der Stadt'],description:['Encontra o caminho e apanha o transporte certo.','Finde den Weg und nimm den richtigen Bus oder Zug.'],tasks:city.map(question)},
  {id:'cafe',name:['Um café em alemão','Im Café'],description:['Pede, ouve e faz as contas antes de pagar.','Bestelle etwas, hör genau hin und rechne vor dem Bezahlen nach.'],tasks:cafe.map(question)},
  {id:'satz',name:['Oficina de frases','Satzwerkstatt'],description:['Constrói perguntas e põe os verbos no lugar certo.','Bilde Fragen und setze die Verben an die richtige Stelle.'],tasks:wordOrder.map(question)},
]

export function dailyChallenge(date=new Date()) {
  const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86_400_000)
  const tasks=challengeThemes.flatMap((theme,i)=>[theme.tasks[(day+i)%theme.tasks.length]])
  return {id:'tagesrunde-'+day,tasks}
}
