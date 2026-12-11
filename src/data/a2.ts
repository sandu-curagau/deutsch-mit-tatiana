import type { Question } from '../questions'

type Translation = readonly [pt:string,de:string]
type Example = readonly [de:string,pt:string]
type Task = {
  stem?:string
  audio?:string
  prompt?:string
  skill?:Question['skill']
  options?:string[]
  answer:string
  accepted?:string[]
  model:string
  reason:Translation
}
type Unit = {
  id:string
  title:Translation
  topic:Translation
  rule:Translation
  examples:Example[]
  speaking:Translation
  sample:Example
  tasks:Task[]
}

export const a2Units:Unit[]=[
  {
    id:'a2-termin',title:['Marcar e remarcar','Termine vereinbaren und verschieben'],
    topic:['Pedidos corteses e horários','Höfliche Bitten und Uhrzeiten'],
    rule:['Para um pedido cortês, começa por «Könnten Sie …?» ou «Könntest du …?». O verbo principal fica no infinitivo no fim. Usa «um» para indicar a hora exata.',
      'Eine höfliche Bitte kannst du mit „Könnten Sie …?“ oder „Könntest du …?“ beginnen. Das Vollverb steht am Ende im Infinitiv. Vor einer genauen Uhrzeit steht „um“.'],
    examples:[
      ['Könnten Sie meinen Termin verschieben?','Poderia remarcar a minha consulta?'],
      ['Hätten Sie am Donnerstag um halb zehn Zeit?','Teria tempo na quinta-feira às nove e meia?'],
    ],
    speaking:['Telefona a um consultório: pede para passar a consulta para sexta-feira de manhã. Um colega pode fazer de rececionista.','Ruf in einer Praxis an und bitte um einen Termin am Freitagvormittag. Jemand aus deiner Gruppe kann den Empfang übernehmen.'],
    sample:['Guten Tag, könnten Sie meinen Termin auf Freitagvormittag verschieben?','Bom dia, poderia passar a minha consulta para sexta-feira de manhã?'],
    tasks:[
      {stem:'___ Sie mir bitte einen anderen Termin geben?',options:['Könnten','Könntest','Könnt'],answer:'Könnten',model:'Könnten Sie mir bitte einen anderen Termin geben?',reason:['Com o tratamento formal «Sie», usa-se «könnten». «Könntest» corresponde a «du».','Zur höflichen Anrede „Sie“ passt „könnten“. „Könntest“ gehört zu „du“.']},
      {audio:'Der Termin ist am Mittwoch um halb elf.',options:['Mittwoch, 10:30 Uhr','Mittwoch, 11:30 Uhr','Donnerstag, 10:30 Uhr'],answer:'Mittwoch, 10:30 Uhr',model:'Der Termin ist am Mittwoch um halb elf.',reason:['«Halb elf» significa 10h30, meia hora antes das onze.','„Halb elf“ bedeutet 10:30 Uhr, eine halbe Stunde vor elf.']},
      {prompt:'Welche Präposition steht bei einer genauen Uhrzeit?',stem:'Der Kurs beginnt ___ 18 Uhr.',answer:'um',model:'Der Kurs beginnt um 18 Uhr.',reason:['Usa «um» antes de uma hora exata.','Vor einer genauen Uhrzeit steht „um“.']},
      {stem:'Könntest du mich morgen um neun ___?',options:['anrufen','rufst an','angerufen'],answer:'anrufen',model:'Könntest du mich morgen um neun anrufen?',reason:['Depois de «könntest», o verbo principal vai para o fim no infinitivo. «Anrufen» fica junto.','Nach „könntest“ steht das Vollverb am Ende im Infinitiv. „Anrufen“ bleibt dabei zusammen.']},
    ],
  },
  {
    id:'a2-umsteigen',title:['Viajar e fazer transbordo','Unterwegs mit Bus und Bahn'],
    topic:['Preposições e anúncios de viagem','Präpositionen und Durchsagen'],
    rule:['Para dizer por onde viajas, podes usar «mit» com dativo. Numa estação, «von Gleis 4» indica de que via parte o comboio e «nach Hamburg» indica o destino. Com «umsteigen», a partícula «um» separa-se numa oração principal.',
      'Das Verkehrsmittel kannst du mit „mit“ und Dativ nennen. Am Bahnhof zeigt „von Gleis 4“ das Abfahrtsgleis und „nach Hamburg“ das Ziel an. Bei „umsteigen“ steht „um“ im Hauptsatz getrennt.'],
    examples:[
      ['Ich fahre mit der Straßenbahn zum Bahnhof.','Vou de elétrico até à estação.'],
      ['In Köln steigen wir um.','Fazemos transbordo em Colónia.'],
    ],
    speaking:['Estás na estação. Pergunta onde tens de fazer transbordo para ir a Bonn.','Du bist am Bahnhof. Frag, wo du auf dem Weg nach Bonn umsteigen musst.'],
    sample:['Entschuldigung, wo muss ich umsteigen, wenn ich nach Bonn fahren möchte?','Desculpe, onde tenho de fazer transbordo se quiser ir para Bona?'],
    tasks:[
      {stem:'Wir fahren mit ___ Zug nach Bremen.',options:['dem','den','der'],answer:'dem',model:'Wir fahren mit dem Zug nach Bremen.',reason:['«Mit» pede dativo. «Der Zug» passa a «dem Zug».','Nach „mit“ steht der Dativ. Aus „der Zug“ wird „dem Zug“.']},
      {audio:'Der Zug nach Hamburg fährt heute von Gleis sieben statt von Gleis vier ab.',options:['Gleis 7','Gleis 4','Gleis 17'],answer:'Gleis 7',model:'Der Zug nach Hamburg fährt heute von Gleis sieben statt von Gleis vier ab.',reason:['«Statt» significa «em vez de». Hoje o comboio sai da via 7.','Gleis 4 war ursprünglich vorgesehen. Heute fährt der Zug von Gleis 7 ab.']},
      {prompt:'Ergänze den abtrennbaren Teil von „umsteigen“.',stem:'Wir steigen am Hauptbahnhof ___.',answer:'um',model:'Wir steigen am Hauptbahnhof um.',reason:['Na oração principal, a partícula separável de «umsteigen» fica no fim.','Im Hauptsatz steht der abtrennbare Teil von „umsteigen“ am Ende.']},
      {stem:'Die Fahrt von Bremen ___ Hannover dauert etwa eine Stunde.',options:['nach','zu','bei'],answer:'nach',model:'Die Fahrt von Bremen nach Hannover dauert etwa eine Stunde.',reason:['Com nomes de cidades sem artigo, o destino é introduzido por «nach».','Bei Städtenamen ohne Artikel steht für das Ziel „nach“.']},
    ],
  },
  {
    id:'a2-wochenende',title:['Contar o fim de semana','Vom Wochenende erzählen'],
    topic:['Perfekt com «haben» e «sein»','Perfekt mit „haben“ und „sein“'],
    rule:['Para contar o que aconteceu numa conversa, podes usar o Perfekt. Em «Wir haben gekocht», o auxiliar é «haben». Com «fahren» e «gehen», quando o sujeito se desloca, usa «sein». Na oração principal, o particípio vai para o fim.',
      'Für Erlebnisse in einem Gespräch kannst du das Perfekt verwenden. In „Wir haben gekocht“ ist „haben“ das Hilfsverb. Bei „fahren“ und „gehen“ mit Ortswechsel des Subjekts steht „sein“. Im Hauptsatz steht das Partizip am Ende.'],
    examples:[
      ['Am Samstag haben wir zusammen gekocht.','No sábado cozinhámos juntos.'],
      ['Danach sind wir zum See gefahren.','Depois fomos até ao lago.'],
    ],
    speaking:['Conta a um colega duas coisas que fizeste ontem. Depois pergunta-lhe como correu o dia dele.','Erzähl jemandem aus deiner Gruppe zwei Dinge, die du gestern gemacht hast. Frag dann, wie sein oder ihr Tag war.'],
    sample:['Gestern habe ich einen Film gesehen. Danach bin ich spazieren gegangen. Und wie war dein Tag?','Ontem vi um filme. Depois fui passear. E como correu o teu dia?'],
    tasks:[
      {stem:'Wir ___ gestern einen Kuchen gebacken.',options:['haben','sind','hat'],answer:'haben',model:'Wir haben gestern einen Kuchen gebacken.',reason:['O Perfekt de «backen» forma-se com «haben». A forma com «wir» é «haben».','„Backen“ bildet das Perfekt mit „haben“. Zu „wir“ gehört die Form „haben“.']},
      {audio:'Am Sonntag bin ich mit meiner Schwester nach Potsdam gefahren.',options:['Am Sonntag','Am Samstag','Am Donnerstag'],answer:'Am Sonntag',model:'Am Sonntag bin ich mit meiner Schwester nach Potsdam gefahren.',reason:['O áudio começa com «Am Sonntag», ou seja, «no domingo».','Der erste Ausdruck im Hörtext lautet „Am Sonntag“.']},
      {stem:'Er ist zu Fuß nach Hause ___ (gehen).',answer:'gegangen',model:'Er ist zu Fuß nach Hause gegangen.',reason:['O particípio de «gehen» é «gegangen». Neste exemplo, o auxiliar é «sein».','Das Partizip von „gehen“ lautet „gegangen“. Das Hilfsverb ist hier „sein“.']},
      {stem:'Hast du deine Hausaufgaben ___ (machen)?',options:['gemacht','gemachen','machen'],answer:'gemacht',model:'Hast du deine Hausaufgaben gemacht?',reason:['«Machen» é regular: «ge-» + «mach» + «-t».','„Machen“ ist regelmäßig: „ge-“ + „mach“ + „-t“.']},
    ],
  },
  {
    id:'a2-gesundheit',title:['Pedir ajuda na farmácia','In der Apotheke um Hilfe bitten'],
    topic:['Dar uma razão com «weil»','Einen Grund mit „weil“ nennen'],
    rule:['«Weil» introduz a razão. Na escrita, separa as duas orações com uma vírgula e põe o verbo conjugado no fim da oração com «weil».',
      'Mit „weil“ nennst du den Grund. Beim Schreiben trennst du die Teilsätze durch ein Komma. Das finite Verb steht im „weil“-Satz am Ende.'],
    examples:[
      ['Ich gehe in die Apotheke, weil ich Halsschmerzen habe.','Vou à farmácia porque me dói a garganta.'],
      ['Ich bleibe heute zu Hause, weil ich mich nicht wohlfühle.','Hoje fico em casa porque não me sinto bem.'],
    ],
    speaking:['Pede ajuda numa farmácia e explica que te dói a cabeça desde ontem.','Bitte in einer Apotheke um Hilfe und erkläre, dass du seit gestern Kopfschmerzen hast.'],
    sample:['Guten Tag, ich habe seit gestern Kopfschmerzen. Können Sie mir bitte helfen?','Bom dia, dói-me a cabeça desde ontem. Pode ajudar-me, por favor?'],
    tasks:[
      {stem:'Mia bleibt zu Hause, weil ___.',options:['sie Fieber hat','sie hat Fieber','hat sie Fieber'],answer:'sie Fieber hat',model:'Mia bleibt zu Hause, weil sie Fieber hat.',reason:['«Hat» é o verbo conjugado da oração com «weil» e fica no fim.','„Hat“ ist das finite Verb im „weil“-Satz und steht am Ende.']},
      {audio:'Ich habe seit gestern Halsschmerzen.',options:['Halsschmerzen','Kopfschmerzen','Rückenschmerzen'],answer:'Halsschmerzen',model:'Ich habe seit gestern Halsschmerzen.',reason:['Ouviste «Halsschmerzen», dores de garganta. «Seit gestern» indica desde quando.','Du hörst „Halsschmerzen“. „Seit gestern“ gibt an, wann sie angefangen haben.']},
      {prompt:'Ergänze den Satz. Beginne mit „weil“ oder „da“.',stem:'Ich gehe zum Arzt, ___. (mein Rücken · wehtun)',answer:'weil mein Rücken wehtut',accepted:['da mein Rücken wehtut'],model:'Ich gehe zum Arzt, weil mein Rücken wehtut.',reason:['«Weil» e «da» podem introduzir o motivo. Em ambos os casos, o verbo conjugado «wehtut» fica no fim.','„Weil“ und „da“ können beide den Grund angeben. In beiden Fällen steht „wehtut“ am Ende des Nebensatzes.']},
      {stem:'Sie ruft an, weil sie einen Termin ___ (brauchen).',options:['braucht','brauche','brauchen'],answer:'braucht',model:'Sie ruft an, weil sie einen Termin braucht.',reason:['O sujeito é «sie» no singular, por isso o verbo fica «braucht».','Das Subjekt „sie“ steht im Singular. Deshalb lautet die Verbform „braucht“.']},
    ],
  },
  {
    id:'a2-wohnung',title:['Encontrar casa e comparar','Wohnungen suchen und vergleichen'],
    topic:['Comparativo com «als» e igualdade com «wie»','Komparativ mit „als“ und Gleichheit mit „wie“'],
    rule:['Usa «als» quando comparas coisas diferentes: «kleiner als». Para igualdade, usa «so … wie». Alguns adjetivos mudam a vogal, como «groß → größer».',
      'Für einen Unterschied verwendest du den Komparativ mit „als“: „kleiner als“. Für Gleichheit verwendest du „so … wie“. Manche Adjektive bekommen einen Umlaut, etwa „groß → größer“.'],
    examples:[
      ['Diese Wohnung ist heller als meine alte Wohnung.','Esta casa tem mais luz do que a minha antiga.'],
      ['Der Balkon ist genauso groß wie das Badezimmer.','A varanda é tão grande como a casa de banho.'],
    ],
    speaking:['Imagina duas casas. Compara o preço e a distância ao centro e diz qual preferes.','Stell dir zwei Wohnungen vor. Vergleiche den Preis und die Entfernung zum Zentrum und sag, welche du lieber möchtest.'],
    sample:['Die erste Wohnung ist günstiger, aber die zweite liegt näher am Zentrum. Ich nehme lieber die zweite.','A primeira casa é mais barata, mas a segunda fica mais perto do centro. Prefiro a segunda.'],
    tasks:[
      {stem:'Die neue Wohnung ist günstiger ___ die alte.',options:['als','wie','so'],answer:'als',model:'Die neue Wohnung ist günstiger als die alte.',reason:['«Günstiger» é um comparativo. Para introduzir o segundo elemento, usa «als».','„Günstiger“ ist ein Komparativ. Mit „als“ schließt du das zweite Vergleichsglied an.']},
      {audio:'Die Wohnung im Erdgeschoss kostet 720 Euro. Die Wohnung im zweiten Stock kostet 790 Euro.',options:['Die Wohnung im Erdgeschoss','Die Wohnung im zweiten Stock','Beide kosten gleich viel.'],answer:'Die Wohnung im Erdgeschoss',model:'Die Wohnung im Erdgeschoss ist günstiger.',reason:['A casa no rés do chão custa 720 euros. É mais barata do que a de 790 euros.','Die Wohnung im Erdgeschoss kostet 720 Euro und ist damit günstiger als die für 790 Euro.']},
      {stem:'Die Küche ist genauso hell ___ das Wohnzimmer.',answer:'wie',model:'Die Küche ist genauso hell wie das Wohnzimmer.',reason:['«Genauso … wie» indica que as duas divisões têm a mesma luminosidade.','„Genauso … wie“ drückt hier aus, dass beide Räume gleich hell sind.']},
      {stem:'Der Balkon ist ___ (groß) als die Terrasse.',options:['größer','großer','am größten'],answer:'größer',model:'Der Balkon ist größer als die Terrasse.',reason:['O comparativo de «groß» é «größer», com «ö» e a terminação «-er».','Der Komparativ von „groß“ lautet „größer“, mit Umlaut und der Endung „-er“.']},
    ],
  },
  {
    id:'a2-arbeit',title:['Trabalho e mudanças de planos','Arbeit und Planänderungen'],
    topic:['Contrastar com «obwohl»','Einen Gegensatz mit „obwohl“ ausdrücken'],
    rule:['«Obwohl» significa «embora» e introduz uma circunstância que contraria o esperado. O verbo conjugado fica no fim da oração subordinada. Se começas com essa oração, a oração principal começa pelo verbo conjugado.',
      '„Obwohl“ leitet einen Umstand ein, der der Erwartung widerspricht. Das finite Verb steht im Nebensatz am Ende. Steht der Nebensatz zuerst, folgt im Hauptsatz direkt das finite Verb.'],
    examples:[
      ['Ich gehe zur Arbeit, obwohl ich müde bin.','Vou trabalhar embora esteja cansado.'],
      ['Obwohl ich wenig Zeit habe, helfe ich dir.','Embora tenha pouco tempo, ajudo-te.'],
    ],
    speaking:['Diz a um colega que podes ajudar, apesar de teres uma reunião daqui a pouco.','Sag einer Person aus dem Team, dass du helfen kannst, obwohl du gleich eine Besprechung hast.'],
    sample:['Obwohl ich gleich eine Besprechung habe, kann ich dir kurz helfen.','Embora tenha uma reunião daqui a pouco, posso ajudar-te rapidamente.'],
    tasks:[
      {prompt:'Welche Konjunktion drückt einen Gegensatz aus?',stem:'___ ich müde bin, komme ich zur Besprechung.',options:['Obwohl','Weil','Und'],answer:'Obwohl',model:'Obwohl ich müde bin, komme ich zur Besprechung.',reason:['O cansaço levaria a esperar que a pessoa faltasse. «Obwohl» mostra o contraste.','Wegen der Müdigkeit könnte man erwarten, dass die Person nicht kommt. „Obwohl“ drückt den Gegensatz aus.']},
      {audio:'Die Besprechung fällt heute aus. Wir treffen uns morgen um acht.',options:['Morgen um acht','Heute um acht','Morgen um neun'],answer:'Morgen um acht',model:'Wir treffen uns morgen um acht.',reason:['«Fällt aus» indica que a reunião de hoje foi cancelada. O encontro passa para amanhã às oito.','„Fällt aus“ bedeutet, dass die heutige Besprechung nicht stattfindet. Das Treffen ist morgen um acht.']},
      {stem:'Obwohl er keine Zeit hat, ___ er uns. (helfen)',answer:'hilft',model:'Obwohl er keine Zeit hat, hilft er uns.',reason:['A oração com «obwohl» ocupa a primeira posição. Depois da vírgula vem «hilft», a forma de «helfen» com «er».','Der „obwohl“-Satz besetzt die erste Position. Nach dem Komma folgt „hilft“, die Form von „helfen“ zu „er“.']},
      {skill:'vocabulário',prompt:'Was soll Nina machen?',stem:'Hallo Nina,\nFelix ist heute krank. Könntest du seinen Dienst am Nachmittag übernehmen? Sag mir bitte bis zwölf Uhr Bescheid.\nDanke!\nEva',
        options:['Am Nachmittag für Felix arbeiten.','Um zwölf Uhr mit Felix arbeiten.','Eva am Nachmittag anrufen.'],answer:'Am Nachmittag für Felix arbeiten.',model:'Nina soll am Nachmittag für Felix arbeiten.',reason:['«Seinen Dienst übernehmen» é fazer o turno de outra pessoa. O meio-dia é o prazo para responder.','„Seinen Dienst übernehmen“ bedeutet hier, für Felix zu arbeiten. Bis zwölf Uhr soll Nina Bescheid sagen.']},
    ],
  },
  {
    id:'a2-einkaufen',title:['Trocas, tamanhos e compras','Einkaufen und etwas umtauschen'],
    topic:['Pronomes no acusativo e pedidos numa loja','Akkusativpronomen und Bitten im Geschäft'],
    rule:['Para evitar repetir o nome do artigo que compras, usa um pronome. No acusativo, «der Pullover» passa a «ihn», «die Jacke» a «sie» e «das Hemd» a «es».',
      'Mit einem Pronomen kannst du die Wiederholung eines Nomens vermeiden. Im Akkusativ ersetzt „ihn“ den Pullover, „sie“ die Jacke und „es“ das Hemd.'],
    examples:[
      ['Das Hemd ist zu klein. Haben Sie es auch in Größe M?','A camisa é demasiado pequena. Também a tem no tamanho M?'],
      ['Der Pullover gefällt mir. Kann ich ihn anprobieren?','Gosto da camisola. Posso experimentá-la?'],
    ],
    speaking:['Imagina que compraste umas calças demasiado compridas. Pede para as trocar e pergunta se há um tamanho mais pequeno.','Stell dir vor, du hast eine zu lange Hose gekauft. Bitte um einen Umtausch und frag nach einer kleineren Größe.'],
    sample:['Die Hose ist mir zu lang. Kann ich sie umtauschen? Haben Sie sie eine Nummer kleiner?','As calças ficam-me demasiado compridas. Posso trocá-las? Tem um tamanho abaixo?'],
    tasks:[
      {stem:'Der Mantel gefällt mir. Kann ich ___ anprobieren?',options:['ihn','sie','es'],answer:'ihn',model:'Kann ich ihn anprobieren?',reason:['«Anprobieren» tem um objeto no acusativo. «Der Mantel» é masculino e é substituído por «ihn».','„Anprobieren“ hat hier ein Akkusativobjekt. Das maskuline Nomen „der Mantel“ wird durch „ihn“ ersetzt.']},
      {audio:'Die Schuhe in Größe 39 sind ausverkauft. In Größe 40 haben wir sie noch da.',options:['Größe 40','Größe 39','Größe 38'],answer:'Größe 40',model:'In Größe 40 haben wir sie noch da.',reason:['«Ausverkauft» significa «esgotado». Ainda há sapatos no tamanho 40.','„Ausverkauft“ bedeutet, dass die Ware nicht mehr da ist. In Größe 40 sind die Schuhe noch verfügbar.']},
      {prompt:'Setze das passende Akkusativpronomen ein.',stem:'Ich möchte die Jacke kaufen. Ich nehme ___.',answer:'sie',model:'Ich nehme sie.',reason:['«Die Jacke» é feminino singular. O pronome no acusativo é «sie».','„Die Jacke“ ist feminin und steht im Singular. Das Akkusativpronomen lautet „sie“.']},
      {stem:'Das Kleid ist zu lang. Gibt es ___ auch in einer kürzeren Version?',options:['das Kleid','dem Kleid','der Kleid'],answer:'das Kleid',model:'Gibt es das Kleid auch in einer kürzeren Version?',reason:['«Es gibt» pede acusativo. O artigo de «das Kleid» mantém-se «das» no acusativo.','Nach „es gibt“ steht der Akkusativ. Der Artikel von „das Kleid“ bleibt dabei „das“.']},
    ],
  },
  {
    id:'a2-freizeit',title:['Convidar e combinar planos','Einladen und etwas verabreden'],
    topic:['Condições com «wenn» e alternativas numa mensagem','Bedingungen mit „wenn“ und Alternativen in einer Nachricht'],
    rule:['Usa «wenn» para indicar uma condição. O verbo conjugado fica no fim dessa oração. «Sonst» pode introduzir o que acontece em alternativa. Se vier no início, segue-se o verbo conjugado.',
      'Mit „wenn“ kannst du eine Bedingung nennen. Das finite Verb steht im Nebensatz am Ende. Mit „sonst“ kannst du eine Alternative angeben. Steht „sonst“ an erster Stelle, folgt das finite Verb.'],
    examples:[
      ['Wenn du Zeit hast, können wir ins Kino gehen.','Se tiveres tempo, podemos ir ao cinema.'],
      ['Wir treffen uns am Samstag. Sonst passt mir auch der Sonntag.','Encontramo-nos no sábado. Se não der, domingo também me dá jeito.'],
    ],
    speaking:['Escreve a um colega a convidá-lo para um piquenique. Propõe ir a um café se chover. Depois lê a mensagem em voz alta.','Schreib jemandem aus deiner Lerngruppe eine Einladung zum Picknick. Schlag ein Café als Alternative bei Regen vor. Lies die Nachricht dann laut vor.'],
    sample:['Hast du am Samstag Lust auf ein Picknick? Wenn es regnet, können wir ins Café gehen. Sag mir bitte Bescheid!','Apetece-te fazer um piquenique no sábado? Se chover, podemos ir a um café. Diz-me alguma coisa, por favor!'],
    tasks:[
      {stem:'Wenn es morgen ___, bleiben wir zu Hause.',options:['regnet','regnen','geregnet'],answer:'regnet',model:'Wenn es morgen regnet, bleiben wir zu Hause.',reason:['A forma de «regnen» com «es» é «regnet». Fica no fim da oração com «wenn».','Die Form von „regnen“ zu „es“ lautet „regnet“. Sie steht am Ende des „wenn“-Satzes.']},
      {audio:'Wenn du am Freitag keine Zeit hast, können wir uns am Sonntag treffen.',options:['Am Sonntag','Am Samstag','Am Donnerstag'],answer:'Am Sonntag',model:'Wir können uns am Sonntag treffen.',reason:['O domingo é a alternativa proposta caso a sexta-feira não dê.','Der Sonntag ist die vorgeschlagene Alternative, falls es am Freitag nicht klappt.']},
      {stem:'Wenn ihr morgen Zeit habt, ___ wir zusammen kochen. (können)',answer:'können',model:'Wenn ihr morgen Zeit habt, können wir zusammen kochen.',reason:['O verbo conjugado «können» aparece logo depois da oração colocada no início e da vírgula.','Nach dem vorangestellten Nebensatz und dem Komma folgt das finite Verb „können“.']},
      {stem:'Komm bitte pünktlich. Sonst ___!',
        options:['verpassen wir den Bus','wir verpassen den Bus','wir den Bus verpassen'],answer:'verpassen wir den Bus',model:'Sonst verpassen wir den Bus!',reason:['«Sonst» ocupa a primeira posição. A seguir vem «verpassen», o verbo conjugado.','„Sonst“ steht an erster Stelle. Danach folgt das finite Verb „verpassen“.']},
    ],
  },
]

const listeningPrompts:Record<string,string> = {
  'a2-termin':'Wann ist der Termin?',
  'a2-umsteigen':'Von welchem Gleis fährt der Zug heute ab?',
  'a2-wochenende':'Wann ist die Person nach Potsdam gefahren?',
  'a2-gesundheit':'Welche Beschwerden hat die Person?',
  'a2-wohnung':'Welche Wohnung ist günstiger?',
  'a2-arbeit':'Wann treffen sie sich?',
  'a2-einkaufen':'Welche Größe ist noch da?',
  'a2-freizeit':'Welcher Tag wird als Alternative vorgeschlagen?',
}

export function a2Questions(unit:Unit):Question[] {
  return unit.tasks.map((task,index)=>({
    id:`${unit.id}-frage-${index+1}`,
    skill:task.skill??(task.audio?'compreensão oral':task.options?'gramática':'escrita'),
    prompt:task.prompt??(task.audio?listeningPrompts[unit.id]:task.options?'Welche Antwort passt?':'Ergänze das fehlende Wort.'),
    ...task.stem&&{stem:task.stem},
    ...task.audio&&{audio:task.audio},
    ...task.options&&{options:task.options},
    ...task.accepted&&{accepted:task.accepted},
    answer:task.answer,
    reveal:task.model,
    explanation:task.reason[0],
    explanationDE:task.reason[1],
  }))
}

const trainAnnouncement='Achtung am Gleis vier. Wegen einer Störung fährt der Regionalexpress nach Hannover heute von Gleis sechs ab. Er hat etwa zwanzig Minuten Verspätung. Reisende nach Celle können auch die S-Bahn um vierzehn Uhr zweiunddreißig nehmen.'
const voicemail='Guten Tag, hier ist die Praxis Sommer. Ihr Termin am Mittwoch um neun Uhr muss leider ausfallen. Am Donnerstag um elf Uhr haben wir noch einen Termin frei. Wenn Sie am Donnerstag keine Zeit haben, rufen Sie uns bitte bis morgen Mittag zurück.'

export const a2ExtraPractice:Partial<Record<string,Question>>={
  'a2-umsteigen':{
    id:'a2-ansage-celle',skill:'compreensão oral',prompt:'Welche Alternative haben Reisende nach Celle?',promptLocale:'de',
    audio:trainAnnouncement,reveal:trainAnnouncement,
    options:['Sie können die S-Bahn um 14:32 Uhr nehmen.','Sie können den Zug am Gleis vier nehmen.','Sie müssen zwanzig Minuten auf die S-Bahn warten.'],
    answer:'Sie können die S-Bahn um 14:32 Uhr nehmen.',
    explanation:'A última frase dá a alternativa para Celle. O atraso de vinte minutos refere-se ao Regionalexpress.',
    explanationDE:'Der letzte Satz nennt die Alternative für Reisende nach Celle. Die zwanzig Minuten Verspätung beziehen sich auf den Regionalexpress.',
  },
  'a2-gesundheit':{
    id:'a2-anruf-praxis',skill:'compreensão oral',prompt:'Was soll man tun, wenn der Termin am Donnerstag nicht passt?',promptLocale:'de',
    audio:voicemail,reveal:voicemail,
    options:['Bis morgen Mittag in der Praxis anrufen.','Am Mittwoch um neun zur Praxis gehen.','Am Donnerstag nach elf Uhr zurückrufen.'],
    answer:'Bis morgen Mittag in der Praxis anrufen.',
    explanation:'«Bis morgen Mittag» indica o prazo para ligar, se a nova hora não servir. A marcação de quarta-feira foi cancelada.',
    explanationDE:'„Bis morgen Mittag“ ist die Frist für den Rückruf, falls der neue Termin nicht passt. Der Termin am Mittwoch fällt aus.',
  },
  'a2-einkaufen':{
    id:'a2-hinweis-umtausch',skill:'vocabulário',prompt:'Was braucht man, um eine unbenutzte Jacke umzutauschen?',promptLocale:'de',
    stem:'Umtausch innerhalb von 14 Tagen möglich. Bitte bringen Sie den Kassenbon mit. Die Ware darf nicht benutzt sein. Reduzierte Ware ist vom Umtausch ausgeschlossen.',
    options:['Den Kassenbon.','Eine Kundenkarte.','Einen Termin.'],
    answer:'Den Kassenbon.',
    explanation:'«Bitte bringen Sie den Kassenbon mit» pede o talão de compra. «Innerhalb von 14 Tagen» é o prazo para a troca.',
    explanationDE:'„Bitte bringen Sie den Kassenbon mit“ nennt den Beleg, den man braucht. „Innerhalb von 14 Tagen“ nennt die Frist für den Umtausch.',
  },
}
