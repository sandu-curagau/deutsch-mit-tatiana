type Translation = readonly [pt:string,de:string]

type Task = {
  title:Translation
  prompt:Translation
  model:string
  review:Translation
}

export type EverydayTask = Task & (
  {kind:'form'; fields:{label:string;answer:string}[]} |
  {kind:'writing'|'pair'; source?:string}
)

export const everydayTasks:Partial<Record<string,EverydayTask>>={
  'a1-1':{
    kind:'form',
    title:['Preencher uma ficha de inscrição','Ein Anmeldeformular ausfüllen'],
    prompt:['Preenche a ficha do curso com os dados da Lina.', 'Fülle das Anmeldeformular mit Linas Angaben aus.'],
    fields:[
      {label:'Vorname',answer:'Lina'},
      {label:'Nachname',answer:'Keller'},
      {label:'Wohnort',answer:'Bonn'},
      {label:'Telefonnummer',answer:'0170 555 0142'},
    ],
    model:'Mein Name ist Lina Keller. Ich wohne in Bonn. Meine Telefonnummer ist 0170 555 0142.',
    review:['«Vorname» é o nome próprio, «Nachname» é o apelido e «Wohnort» é a localidade onde a pessoa mora.',
      '„Vorname“ und „Nachname“ sind zwei verschiedene Angaben. Beim „Wohnort“ trägst du ein, wo die Person wohnt.'],
  },
  'a1-2':{
    kind:'pair',
    title:['Perguntar a um colega como está','Jemanden fragen, wie es ihm geht'],
    prompt:['Pergunta a um colega como está. Ouve a resposta e diz como te sentes. Depois experimentem a mesma conversa com o tratamento formal.',
      'Frag jemanden aus deinem Kurs, wie es ihm geht. Hör die Antwort an und sag, wie du dich fühlst. Führt das Gespräch dann noch einmal mit der höflichen Anrede „Sie“.'],
    model:'A: Hallo, Lea! Wie geht es dir?\nB: Gut, danke. Und dir?\nA: Es geht. Ich bin heute ein bisschen müde.',
    review:['Quando tratas alguém por tu, usa «Wie geht es dir?» e «Und dir?». Num contexto formal, usa «Wie geht es Ihnen?» e «Und Ihnen?».',
      'Wenn du jemanden duzt, sagst du „Wie geht es dir?“ und „Und dir?“. Bei der höflichen Anrede sagst du „Wie geht es Ihnen?“ und „Und Ihnen?“.'],
  },
  'a1-4':{
    kind:'writing',
    title:['Avisar que vais chegar atrasado','Eine Verspätung ankündigen'],
    prompt:['A aula começa às nove. Escreve ao Ben, pede desculpa e diz a que horas chegas e onde se encontram.',
      'Der Kurs beginnt um neun. Schreib Ben, entschuldige dich und sag, wann du ankommst und wo ihr euch trefft.'],
    source:'Ben: Der Kurs beginnt um neun. Treffen wir uns vor dem Eingang?',
    model:'Hallo Ben, tut mir leid. Ich komme heute erst um neun Uhr zwanzig. Treffen wir uns vor dem Eingang? Bis gleich!\nLea',
    review:['Confirma se escreveste um pedido de desculpa, a nova hora e o local. Usa «um» antes da hora e «vor dem Eingang» para dizer «à entrada».',
      'Prüfe, ob du dich entschuldigt und die neue Uhrzeit und den Treffpunkt genannt hast. Vor einer Uhrzeit steht „um“. „Vor dem Eingang“ nennt den Ort.'],
  },
  'a1-6':{
    kind:'writing',
    title:['Convidar para um aniversário','Zu einem Geburtstag einladen'],
    prompt:['Convida a Eva para a tua festa. Diz o dia, as horas e onde é a festa. Pergunta se ela pode ir.',
      'Lade Eva zu deiner Geburtstagsfeier ein. Sag, an welchem Tag, um wie viel Uhr und wo die Feier stattfindet. Frag, ob sie kommen kann.'],
    model:'Liebe Eva,\nich feiere am Samstag Geburtstag. Die Feier beginnt um 15 Uhr bei mir zu Hause. Kannst du kommen?\nLiebe Grüße\nMia',
    review:['Confirma se incluíste o dia, a hora e o local. Usa «am» para o dia, «um» para a hora e «bei mir zu Hause» para «em minha casa».',
      'Prüfe, ob du den Tag, die Uhrzeit und den Ort genannt hast. Vor dem Wochentag steht „am“, vor der Uhrzeit „um“.'],
  },
  'a1-12':{
    kind:'writing',
    title:['Pedir uma reserva por escrito','Eine schriftliche Buchungsanfrage stellen'],
    prompt:['Escreve a um hotel para pedir um quarto para duas noites. Indica as datas e pergunta pelo preço e pelo pequeno-almoço.',
      'Schreib einem Hotel und frag nach einem Zimmer für zwei Nächte. Nenne die Daten und frage nach dem Preis und dem Frühstück.'],
    model:'Guten Tag,\nich möchte vom 12. bis zum 14. Mai ein Zimmer für eine Person reservieren. Was kostet das Zimmer pro Nacht? Ist das Frühstück im Preis inbegriffen?\nVielen Dank und freundliche Grüße\nMia Santos',
    review:['Confirma as datas, o número de pessoas e as duas perguntas. «Vom … bis zum …» indica o período e «pro Nacht» significa «por noite».',
      'Prüfe die Daten, die Personenzahl und beide Fragen. „Vom … bis zum …“ gibt den Zeitraum an. „Pro Nacht“ bezieht sich auf den Preis für eine Nacht.'],
  },
  'a2-termin':{
    kind:'writing',
    title:['Remarcar uma consulta por e-mail','Einen Termin per E-Mail verschieben'],
    prompt:['Tens uma consulta na terça-feira às dez, mas tens de trabalhar. Escreve ao consultório, explica a razão e propõe quinta-feira à tarde.',
      'Du hast am Dienstag um zehn einen Termin, musst aber arbeiten. Schreib der Praxis, erkläre den Grund und schlage Donnerstagnachmittag vor.'],
    model:'Guten Tag,\nich habe am Dienstag um zehn Uhr einen Termin bei Ihnen. Leider kann ich nicht kommen, weil ich arbeiten muss. Könnte ich den Termin auf Donnerstagnachmittag verschieben?\nVielen Dank und freundliche Grüße\nMia Santos',
    review:['Identifica a marcação original, explica por que não podes ir e propõe outra altura. Em «weil ich arbeiten muss», o verbo conjugado «muss» fica no fim.',
      'Nenne den ursprünglichen Termin und den Grund für die Absage und schlage einen neuen Termin vor. In „weil ich arbeiten muss“ steht das finite Verb „muss“ am Ende.'],
  },
  'a2-wohnung':{
    kind:'writing',
    title:['Responder a um anúncio de casa','Auf eine Wohnungsanzeige antworten'],
    prompt:['Lê o anúncio e escreve à senhoria. Pede uma visita depois das 18h e pergunta se a eletricidade está incluída.',
      'Lies die Anzeige und schreib der Vermieterin. Bitte um einen Besichtigungstermin nach 18 Uhr und frage, ob der Strom in der Miete enthalten ist.'],
    source:'Zweizimmerwohnung in Bonn, 720 Euro warm. Besichtigungen am Donnerstag oder Freitag. Kontakt: Frau Berger.',
    model:'Sehr geehrte Frau Berger,\nich interessiere mich für die Zweizimmerwohnung. Könnte ich die Wohnung am Donnerstag nach 18 Uhr besichtigen? Ist der Strom in der Warmmiete enthalten?\nMit freundlichen Grüßen\nMia Santos',
    review:['Confirma que propuseste um dos dias do anúncio e que fizeste uma pergunta clara sobre a eletricidade. «Besichtigen» é visitar um imóvel para o conhecer.',
      'Prüfe, ob du einen der angebotenen Tage vorgeschlagen und ausdrücklich nach dem Strom gefragt hast. „Besichtigen“ bedeutet hier, eine Wohnung anzuschauen.'],
  },
  'a2-freizeit':{
    kind:'pair',
    title:['Combinar um plano a dois','Zu zweit etwas vereinbaren'],
    prompt:['Conversem aos pares. A pessoa A quer ir ao cinema no sábado e pode a partir das 18h. A pessoa B só pode no domingo e prefere um passeio se estiver bom tempo. Cheguem a acordo sobre o dia, a hora e o local.',
      'Sprecht zu zweit. Person A möchte am Samstag ins Kino und hat ab 18 Uhr Zeit. Person B kann nur am Sonntag und möchte bei gutem Wetter lieber spazieren gehen. Einigt euch auf einen Tag, eine Uhrzeit und einen Treffpunkt.'],
    model:'A: Hast du am Samstag ab sechs Zeit? Ich würde gern ins Kino gehen.\nB: Am Samstag kann ich leider nicht. Wollen wir am Sonntag im Park spazieren gehen?\nA: Gute Idee. Treffen wir uns um vier am Parkeingang? Wenn es regnet, können wir ins Kino gehen.\nB: Ja, das passt. Bis Sonntag!',
    review:['Os dois fizeram uma proposta ou responderam a uma? Confirmaram juntos o dia, a hora e o local? Em «wenn es regnet», o verbo fica no fim da oração.',
      'Haben beide etwas vorgeschlagen oder auf einen Vorschlag reagiert? Habt ihr Tag, Uhrzeit und Treffpunkt bestätigt? In „wenn es regnet“ steht das Verb am Ende des Nebensatzes.'],
  },
}
