import { lessons } from './courses'
import { grammar } from './grammar'

const lessonRows:Record<string,[string,string,string]>={
  t1:['Begrüßung und Abschied','Begrüße und verabschiede Menschen in formellen und informellen Situationen.','„Hallo“ passt in vielen ungezwungenen Situationen. „Guten Tag“ ist eine höfliche Begrüßung am Tag. Am Abend begrüßt du jemanden mit „Guten Abend“. Vor dem Schlafengehen wünschst du „Gute Nacht“.'],
  t2:['Sich vorstellen','Sag, wer du bist, woher du kommst und welche Sprachen du sprichst.','Mit „Ich heiße …“ nennst du deinen Namen. Mit „Ich komme aus …“ gibst du deine Herkunft an. „Ich wohne in …“ nennt deinen Wohnort. Bei einer ersten formellen Begegnung verwendest du „Sie“.'],
  t3:['Sprache im Unterricht','Bitte um Wiederholung und verstehe die Anweisungen im Unterricht.','„Bitte“ macht deine Bitte höflich. „Noch einmal“ bedeutet „ein weiteres Mal“. Achte zuerst auf das Verb in der Anweisung.'],
  t4:['Alphabet und Aussprache','Hör deutsche Laute und lerne zu buchstabieren.','Der Buchstabenname und der Laut im Wort können sich unterscheiden. In „Wasser“ steht das w für [v], in „Vater“ das v für [f]. Vergleiche die Hörbeispiele.'],
  t5:['Zahlen','Zahlen von null bis eine Million, Preise, Mengen und Telefonnummern.','Bei Zahlen von 21 bis 99 kommt der Einer vor dem Zehner, wenn die Einerstelle nicht null ist. „Einundzwanzig“ setzt sich aus „ein“, „und“ und „zwanzig“ zusammen. Lies Telefonnummern Ziffer für Ziffer vor.'],
  t6:['Uhrzeiten','Lies Zeitangaben und nenne Uhrzeiten in offiziellen und alltäglichen Situationen.','In Fahrplänen ist die 24-Stunden-Angabe üblich. „Halb neun“ heißt 8:30 Uhr oder 20:30 Uhr. Bei Terminen steht „um“ vor der Uhrzeit.'],
  t7:['Wochentage','Sprich über gestern, heute, morgen und das Wochenende.','„Am Montag“ kann sich auf einen bestimmten Montag beziehen. „Montags“ bedeutet „jeden Montag“ oder „in der Regel am Montag“. Namen von Wochentagen sind Substantive und werden großgeschrieben.'],
  t8:['Monate und Termine','Vereinbare einen Termin und sag, wann du Geburtstag hast.','Bei einem Datum mit „am“ endet die Ordnungszahl auf -en: „am dritten Mai“. In der Schreibweise „3. Mai“ zeigt der Punkt, dass „dritte“ gemeint ist.'],
  t9:['Jahreszeiten und Wetter','Sprich über Jahreszeiten, Temperaturen und das Wetter.','„Es regnet“ und „Es ist kalt“ beginnen mit „es“. „Im Sommer“ ist eine Zeitangabe. Hör zuerst das Wort und beschreibe danach das Wetter in einem Satz.'],
  t10:['Tageszeiten','Sag, was du morgens, nachmittags und abends machst.','„Am Morgen“ kann einen bestimmten Morgen bezeichnen. „Morgens“ beschreibt oft eine Gewohnheit. Für die Zeit zwischen Abend und Morgen kannst du „in der Nacht“ sagen.'],
  t11:['Länder, Nationalitäten und Sprachen','Sag, woher du kommst, und erkenne Sprachen und Nationalitäten.','„Aus“ verlangt den Dativ. Viele Ländernamen stehen ohne Artikel: „aus Portugal“. Bei Ländern mit Artikel sagst du zum Beispiel „aus der Schweiz“, „aus den Niederlanden“ und „aus den USA“.'],
  t12:['Deutschland entdecken','Entdecke die 16 Bundesländer und die Nachbarländer.','Berlin ist die Hauptstadt Deutschlands. Berlin, Hamburg und Bremen sind Stadtstaaten. Deutschland hat Küsten an der Nordsee und an der Ostsee.'],
  'a1-1':['Begrüßung und Vorstellung','Begrüßung, Vorstellung, Herkunft und Buchstabieren.','In einem einfachen Aussagesatz steht das finite Verb an zweiter Stelle: „Ich heiße Anna.“ In „Wie heißen Sie?“ steht zuerst das Fragewort.'],
  'a1-2':['Wie geht’s?','Frag, wie es jemandem geht, und sag, wie du dich fühlst.','Wenn du jemanden duzt, fragst du: „Wie geht es dir?“ In einer formellen Situation fragst du: „Wie geht es Ihnen?“ Du kannst zum Beispiel mit „Mir geht es gut“, „Es geht“ oder „Mir geht es nicht so gut“ antworten.'],
  'a1-3':['Was kostet das?','Preise, Einkaufen, Artikel und Zahlen bis eine Million.','Lerne Substantive mit ihrem Artikel. Bei einer Sache fragst du „Was kostet das?“. Bei mehreren Dingen kannst du zum Beispiel „Was kosten die Äpfel?“ fragen.'],
  'a1-4':['Wie spät ist es?','Uhrzeiten, Tagesablauf, Wochentage und Termine.','Wenn die Zeitangabe am Anfang steht, folgt darauf das finite Verb: „Am Montag arbeite ich.“ Bei einem trennbaren Verb steht die Vorsilbe am Satzende: „Ich stehe um sieben auf.“'],
  'a1-5':['Essen und Einkaufen','Lebensmittel, Mengen, Mahlzeiten und Rezepte.','„Ich möchte …“ ist eine höfliche Form für Bestellungen. „Ein Kilo Äpfel“ nennt eine Menge. In „Ich möchte keinen Kaffee“ steht „keinen“ im Akkusativ.'],
  'a1-6':['Familie und Geburtstage','Familie, Daten, Jahreszeiten und erste Sätze in der Vergangenheit.','Vergleiche „mein Vater“ mit „meine Mutter“. „Ich war …“ und „ich hatte …“ sind häufige Präteritumformen von „sein“ und „haben“.'],
  'a1-7':['Ankommen und sich orientieren','Verkehrsmittel, Wegbeschreibungen und der Weg zur Arbeit.','„Wo?“ fragt nach einem Ort, „wohin?“ nach einem Ziel. „Mit“ verlangt den Dativ: „mit dem Bus“. Für eine höfliche Wegbeschreibung kannst du mit „Gehen Sie …“ beginnen.'],
  'a1-8':['Wohnen und Möbel','Beschreibe eine Wohnung und verstehe Wohnungsanzeigen.','Bei „in“ steht eine Ortsangabe im Dativ („in der Küche“) und eine Zielangabe im Akkusativ („in die Küche“). Andere Präpositionen verlangen immer einen bestimmten Kasus.'],
  'a1-9':['Was ist passiert?','Berichte über Ereignisse, Reisen und vergangene Erlebnisse.','Viele Verben bilden das Perfekt mit „haben“ und Partizip II. Bei einer Ortsveränderung steht oft „sein“: „Ich bin nach Berlin gefahren.“'],
  'a1-10':['Berufsalltag','Berufe, Arbeitszeiten, Aufgaben und berufliche Kontakte.','„Bei“ verlangt den Dativ. Bei „können“, „müssen“ oder „wollen“ steht das Vollverb im Infinitiv am Ende: „Ich muss heute arbeiten.“'],
  'a1-11':['Gesundheit und Wohlbefinden','Körper, Beschwerden, Arzttermine und Apotheke.','Beschwerden kannst du mit „Ich habe …“ beschreiben. Bei Kopfschmerzen kannst du auch „Mein Kopf tut weh“ sagen. Eine höfliche Anweisung beginnt zum Beispiel mit „Nehmen Sie …“.'],
  'a1-12':['Reisen und Übernachten','Reservierungen, Wetter und touristische Auskünfte.','Für eine Buchung kannst du sagen: „Ich möchte ein Zimmer reservieren.“ „Übernachten“ bedeutet, eine Nacht irgendwo zu verbringen. Mit „Sie können …“ gibst du eine höfliche Empfehlung.'],
  h1:['Rezeption und Check-in','Begrüße einen Gast, bestätige die Reservierung und überreiche die Zimmerkarte.','Verwende an der Rezeption die höfliche Anrede. „Sie“, „Ihnen“ und „Ihren“ werden dabei großgeschrieben. Begrüße den Gast und stelle jeweils eine Frage.'],
  h2:['Reservierungen und Zimmer','Erkläre die Zimmerarten, bestätige die Daten und nenne die Preise.','„Für“ verlangt den Akkusativ: „für zwei Nächte“. „Pro Nacht“ nennt die Preiseinheit. Bestätige das Anreise- und Abreisedatum laut.'],
  h3:['Frühstück und Service','Nenne Öffnungszeiten und informiere über Reinigung, Wäscheservice und andere Angebote.','„Von … bis …“ gibt einen Zeitraum an. „Ab“ nennt den Beginn und „bis“ das Ende. Auf eine Bitte kannst du freundlich mit „Gerne!“ antworten.'],
  h4:['Wünsche und Beschwerden','Verstehe das Anliegen und schlage eine Lösung vor.','Reagiere freundlich auf eine Beschwerde: „Das tut mir leid.“ Sage dann, dass du weiterhilfst: „Ich kümmere mich darum.“'],
  h5:['Check-out und Bezahlung','Überreiche die Rechnung, frage nach der Zahlungsart und verabschiede den Gast.','„Mit Karte“ und „bar“ bezeichnen zwei Zahlungsarten. Mit „Möchten Sie …?“ kannst du höflich nach einem Wunsch fragen.'],
  h6:['Tourismus, Barrierefreiheit und Notfälle','Gib Auskunft über Wege und Zugänge und hole im Notfall Hilfe.','„Stufenlos“ bedeutet „ohne Stufen“. Beschreibe den Weg zum Notausgang oder Aufzug mit kurzen Sätzen und Wörtern wie „geradeaus“, „links“ und „rechts“.'],
}

const grammarRows:[string,string,string?][]=[
  ['Personalpronomen','„Ich“ steht für die sprechende Person. „Du“ und „ihr“ sind vertraute Anredeformen, „Sie“ ist höflich. „Er“, „sie“ und „es“ stehen in der dritten Person Singular, „sie“ auch im Plural.','___ lernen Deutsch. (Du und ich)'],
  ['Höfliche und vertraute Anrede','Sag „du“ zu vertrauten Personen. Sag „Sie“ zu Gästen oder fremden Personen in formellen Situationen. „Sie“ wird großgeschrieben und steht mit der Verbform der dritten Person Plural.','Wie heißen ___? (An der Hotelrezeption)'],
  ['Präsens von sein','Lerne die Formen: ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.'],
  ['Regelmäßige Verben im Präsens','Nimm bei „lernen“ die Endung -en weg. An den Stamm „lern-“ hängst du der Reihe nach -e, -st, -t, -en, -t und -en. Manche Stämme brauchen ein zusätzliches e: „du arbeitest“.'],
  ['Wortstellung und W-Fragen','In einem Aussagesatz steht das finite Verb an zweiter Stelle. Bei einer W-Frage steht das Fragewort zuerst, das finite Verb folgt: „Wo wohnen Sie?“','___ kommen Sie? (Frage nach der Herkunft)'],
  ['Präsens von haben','Wiederhole: ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben.'],
  ['Unregelmäßige Verben im Präsens','Bei manchen Verben ändert sich der Stammvokal in der zweiten und dritten Person Singular: „du sprichst“, „sie liest“, „er fährt“.'],
  ['Ja-/Nein-Fragen','In einer neutralen Frage ohne Fragewort steht das finite Verb am Anfang. Antworte mit „ja“ oder „nein“ und einem kurzen Satz.'],
  ['Genus und bestimmte Artikel','Lerne ein Substantiv zusammen mit „der“, „die“ oder „das“. Das Genus kann sich vom Portugiesischen unterscheiden. Der bestimmte Artikel im Nominativ Plural lautet „die“.'],
  ['Unbestimmte Artikel','Im Nominativ steht „ein“ bei maskulinen und neutralen Substantiven, „eine“ bei femininen. Im unbestimmten Plural steht meist kein Artikel: „Das sind Bücher.“'],
  ['Nominativ','Das Subjekt steht im Nominativ. Auch die Bezeichnung nach „sein“ steht im Nominativ: „Der Mann ist ein Gast.“'],
  ['Verneinung mit nicht und kein','Verwende „kein“ mit Substantiven, die sonst mit „ein“ oder ohne Artikel stehen. „Nicht“ verneint unter anderem Verben, Adjektive oder andere Satzteile.'],
  ['Trennbare Verben','Im Hauptsatz steht die Vorsilbe von „aufstehen“, „anfangen“ oder „anrufen“ am Ende. Mit einem Modalverb bleibt der Infinitiv zusammen: „Ich muss aufstehen.“'],
  ['Zeitangaben und Verbstellung','Eine Zeitangabe kann am Satzanfang stehen. Das finite Verb bleibt an zweiter Stelle. Danach folgt in diesem Beispiel das Subjekt.'],
  ['Plural von Substantiven','Es gibt verschiedene Pluralformen. Lerne sie als Paare: „das Buch – die Bücher“, „der Apfel – die Äpfel“ und „die Tomate – die Tomaten“.','Ich kaufe zwei ___. (Plural von „Apfel“)'],
  ['Akkusativ','Das direkte Objekt von „kaufen“ oder „sehen“ steht im Akkusativ. Maskulin werden „der“ und „ein“ zu „den“ und „einen“. Feminin und neutral bleibt der Artikel wie im Nominativ.'],
  ['Possessivartikel','Possessivartikel zeigen, zu wem etwas gehört: „mein“, „dein“, „sein“, „ihr“, „unser“, „euer“ und „Ihr“. Im Nominativ steht bei femininen Substantiven und im Plural die Endung -e.','___ Schwester wohnt hier. (Sie ist meine Schwester.)'],
  ['Ordnungszahlen und Datum','Schreib im Kalender „3. Mai“. Sprich „der dritte Mai“ oder bei einem Termin „am dritten Mai“. Ab zwanzig haben Ordnungszahlen in der Regel die Endung -st- vor der Flexionsendung.'],
  ['Präteritum von sein und haben','Für einfache Aussagen über die Vergangenheit sind diese Formen wichtig: „ich war“, „ich hatte“, „du warst“, „du hattest“, „wir waren“, „wir hatten“.','Ich ___ gestern frei. (Präteritum von „haben“)'],
  ['Dativ','Im Dativ werden „der“ und „das“ zu „dem“, „die“ wird zu „der“. Der bestimmte Artikel im Plural lautet „den“. Häufig erhält auch das Substantiv im Plural ein -n. „Mit“, „aus“, „von“, „bei“ und „zu“ verlangen den Dativ.'],
  ['Imperativ','Bei einer höflichen Aufforderung steht das Verb zuerst, gefolgt von „Sie“: „Gehen Sie …“. Mit „du“ lässt du das Pronomen meist weg: „Komm!“'],
  ['Modalverben und Satzklammer','Bei „wollen“, „können“, „müssen“, „dürfen“ und „sollen“ steht das Vollverb im Hauptsatz im Infinitiv am Ende. Mit „möchten“ drückst du einen Wunsch höflich aus.'],
  ['Perfekt mit haben','Bilde das Perfekt mit der passenden Form von „haben“ und dem Partizip II am Ende. Viele Verben und insbesondere Verben mit Akkusativobjekt bilden das Perfekt mit „haben“.'],
  ['Partizip II','Viele regelmäßige Verben bilden das Partizip II mit ge- und -t. Bei „einkaufen“ steht ge- nach der Vorsilbe: „eingekauft“. Verben auf -ieren haben kein ge-: „reserviert“.'],
  ['Perfekt mit sein','Viele Verben der Orts- oder Zustandsveränderung bilden das Perfekt mit „sein“. Lerne auch die Formen „ich bin geblieben“ und „es ist passiert“.'],
  ['Temporale Präpositionen','„Vor“ gibt an, wie lange etwas zurückliegt. „Seit“ nennt den Beginn oder die Dauer von etwas, das noch andauert. „Nach“ gibt an, was später passiert. In diesen Verwendungen steht der Dativ.','Ich wohne ___ einem Jahr hier. (Ich wohne immer noch hier.)'],
  ['Müssen und die Satzklammer','„Müssen“ drückt eine Notwendigkeit oder Pflicht aus. Auch nach einer Zeitangabe steht das finite Modalverb an zweiter Stelle. Der Infinitiv steht am Ende.'],
  ['Dürfen und sollen','„Dürfen“ drückt eine Erlaubnis aus. „Sollen“ kann eine Anweisung weitergeben. Die erste Person Singular lautet „ich darf“ oder „ich soll“.','___ ich hier warten? (Frage nach einer Erlaubnis)'],
  ['Wechselpräpositionen: Ort und Ziel','Mit „in“, „an“ oder „auf“ steht bei einer Ortsangabe der Dativ und bei einer Zielangabe der Akkusativ. „Zu“ verlangt dagegen den Dativ, auch wenn es ein Ziel bezeichnet: „zur Schule“.'],
  ['Personalpronomen im Akkusativ','Als Akkusativobjekt verwendest du „mich“, „dich“, „ihn“, „sie“, „es“, „uns“, „euch“, „sie“ oder „Sie“. In „Ich sehe Sie“ ist „Sie“ die höfliche Anrede.','Ich rufe ___ morgen an. (höfliche Anrede)'],
  ['Es in Wetterausdrücken','Viele Wettersätze haben „es“ als Subjekt, etwa „Es regnet“ oder „Es ist warm“. Nach „es gibt“ steht der Akkusativ: „Es gibt einen Aufzug.“'],
]

export const courseMessages=Object.fromEntries([
  ...lessons.flatMap(lesson=>{
    const [title,summary,guide]=lessonRows[lesson.id]
    return [[lesson.title,title],[lesson.summary,summary],[lesson.guide,guide]]
  }),
  ...grammar.flatMap((rule,index)=>{
    const [title,explanation,gap]=grammarRows[index]
    return [[rule.title,title],[rule.explanation,explanation],...(gap?[[rule.gap,gap]]:[])]
  }),
])
