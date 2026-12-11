export type Entry = {
  id: string; topic: string; de: string; pt: string; ipa?: string; hint?: string; example?: string; examplePt?: string;
  article?: 'der' | 'die' | 'das'; plural?: string; note?: string; wordClass: string
}

const askingHow = `Wie geht es Ihnen?|Como está? (formal)
Wie geht es dir?|Como estás? (informal)`

const groups: Record<string,string> = {
cumprimentos: `Hallo!|Olá!|haˈloː|ha-lô|Hallo, ich heiße Tatiana.|Olá, chamo-me Tatiana.|Entre conhecidos ou num contexto descontraído.
Guten Morgen!|Bom dia!|ˈɡuːtn̩ ˈmɔʁɡn̩|gú-ten mór-guen|Guten Morgen, Frau Weber!|Bom dia, senhora Weber!|Cumprimento de manhã.
Guten Tag!|Bom dia! / Boa tarde!|ˈɡuːtn̩ taːk|gú-ten ták|Guten Tag, wie kann ich Ihnen helfen?|Boa tarde, como posso ajudá-lo?|Cumprimento cortês durante o dia.
Guten Abend!|Boa noite!|ˈɡuːtn̩ ˈaːbn̩t|gú-ten áa-bent|Guten Abend, willkommen in unserem Hotel!|Boa noite, bem-vindo ao nosso hotel!|Cumprimento ao chegar à noite.
Gute Nacht!|Boa noite! (ao ir dormir)|ˈɡuːtə naxt|gú-te nakht|Gute Nacht und schlaf gut!|Boa noite e dorme bem!|Despedida antes de dormir.
Tschüss!|Adeus! (informal)|tʃʏs|tchüss|Tschüss, bis morgen!|Adeus, até amanhã!|Informal.
Auf Wiedersehen!|Adeus! (formal)|aʊ̯f ˈviːdɐˌzeːən|auf ví-da-zê-en|Auf Wiedersehen, Herr Klein!|Adeus, senhor Klein!|Formal.
Bis morgen!|Até amanhã!|bɪs ˈmɔʁɡn̩|bis mór-guen
Bis später!|Até logo!|bɪs ˈʃpɛːtɐ|bis chpê-ta
Vielen Dank!|Muito obrigada!|ˈfiːlən daŋk|fí-len dank|Vielen Dank für Ihre Hilfe!|Muito obrigada pela sua ajuda!
Bitte!|Por favor! / De nada!|ˈbɪtə|bí-te|Ein Wasser, bitte.|Uma água, por favor.
Entschuldigung!|Desculpe!|ɛntˈʃʊldɪɡʊŋ|ent-chúl-di-gung|Entschuldigung, wo ist der Bahnhof?|Desculpe, onde fica a estação?`,
apresentação: `Ich heiße Tatiana.|Chamo-me Tatiana.|ɪç ˈhaɪ̯sə taˈti̯aːna|ikh hái-se Ta-ti-á-na
Mein Name ist Tatiana.|O meu nome é Tatiana.
Ich komme aus Portugal.|Sou de Portugal.
Ich bin Portugiesin.|Sou portuguesa.
Ich wohne in Sintra.|Moro em Sintra.
Ich spreche Portugiesisch.|Falo português.
Ich lerne Deutsch.|Estou a aprender alemão.
Ich mache eine Ausbildung im Hotelwesen.|Estou a fazer uma formação na área da hotelaria.
Ich spreche noch nicht gut Deutsch.|Ainda não falo bem alemão.
Wie heißen Sie?|Como se chama? (formal)
Wie heißt du?|Como te chamas? (informal)
Woher kommen Sie?|De onde é? (formal)
Woher kommst du?|De onde és? (informal)
Wo wohnen Sie?|Onde mora? (formal)
Wo wohnst du?|Onde moras? (informal)
Wie alt sind Sie?|Que idade tem? (formal)
Wie alt bist du?|Que idade tens? (informal)
Welche Sprachen sprechen Sie?|Que línguas fala? (formal)
Welche Sprachen sprichst du?|Que línguas falas? (informal)
${askingHow}
der Vorname/Vornamen|nome próprio|ˈfoːɐ̯ˌnaːmə|fôr-ná-me|Mein Vorname ist Tatiana.|O meu nome próprio é Tatiana.
der Nachname/Nachnamen|apelido|ˈnaːxˌnaːmə|náakh-ná-me|Wie ist Ihr Nachname?|Qual é o seu apelido?
der Beruf/Berufe|profissão|bəˈʁuːf|be-rúf|Was sind Sie von Beruf?|Qual é a sua profissão?
Freut mich!|Prazer em conhecê-lo!`,
contactos: `die Telefonnummer/Telefonnummern|número de telefone|teleˈfoːnˌnʊmɐ|te-le-fôn-nu-ma|Wie ist Ihre Telefonnummer?|Qual é o seu número de telefone?
die Adresse/Adressen|morada|aˈdʁɛsə|a-dré-se|Wie lautet Ihre Adresse?|Qual é a sua morada?
die E-Mail-Adresse/E-Mail-Adressen|endereço de correio eletrónico|ˈiːmɛɪ̯lʔaˌdʁɛsə|í-meil a-dré-se|Wie lautet Ihre E-Mail-Adresse?|Qual é o seu endereço de correio eletrónico?
die Postleitzahl/Postleitzahlen|código postal
die Hausnummer/Hausnummern|número de porta
Wie schreibt man Ihren Namen?|Como se escreve o seu nome?
Können Sie das buchstabieren?|Pode soletrar?
Ich bin zwanzig Jahre alt.|Tenho vinte anos. (exemplo)`,
aula: `Ich verstehe das nicht.|Não compreendo isso.
Erklären Sie das bitte noch einmal.|Explique isso mais uma vez, por favor.
Können Sie das bitte wiederholen?|Pode repetir isso, por favor?
Wie schreibt man das?|Como se escreve isso?
Ist das richtig?|Está correto?
Wie heißt das?|Como se chama isto?
Wie spricht man das aus?|Como se pronuncia isto?
Hören Sie.|Ouça.
Lesen Sie.|Leia.
Schreiben Sie.|Escreva.
Ergänzen Sie.|Complete.
Kreuzen Sie an.|Assinale com uma cruz.
Ordnen Sie zu.|Faça a correspondência.
Wiederholen Sie das bitte.|Repita isso, por favor.
Sprechen Sie bitte langsamer.|Fale mais devagar, por favor.
Können Sie mir bitte helfen?|Pode ajudar-me, por favor?
Buchstabieren Sie bitte.|Soletre, por favor.
Was bedeutet das?|O que significa isto?`,
sons: `das Wasser/—|água|ˈvasɐ|vá-sa|Ich trinke Wasser.|Bebo água.
der Vater/Väter|pai|ˈfaːtɐ|fáa-ta|Mein Vater wohnt in Porto.|O meu pai mora no Porto.
die Vase/Vasen|jarra|ˈvaːzə|váa-ze
ja|sim|jaː|iáa
die Yogaübung/Yogaübungen|exercício de ioga
der Zug/Züge|comboio|tsuːk|tsúuk|Der Zug kommt gleich.|O comboio chega daqui a pouco.
die Schule/Schulen|escola|ˈʃuːlə|chúu-le
spielen|jogar / brincar|ˈʃpiːlən|chpíi-len
die Straße/Straßen|rua|ˈʃtʁaːsə|chtráa-se
ich|eu|ɪç|ikh
der Bach/Bäche|ribeiro|bax|bakh
das Eis/—|gelo / gelado|aɪ̯s|ais
das Lied/Lieder|canção|liːt|líit
neu|novo|nɔʏ̯|nói
die Häuser|as casas|ˈhɔʏ̯zɐ|hói-za
das Auto/Autos|carro|ˈaʊ̯to|áu-to
die Äpfel|as maçãs|ˈɛp͡fl̩|ép-fel
schön|bonito / agradável|ʃøːn|
die Tür/Türen|porta|tyːɐ̯|
der Fuß/Füße|pé|fuːs|fúus
das Bett/Betten|cama|bɛt|bét
das Beet/Beete|canteiro|beːt|bêet
das Rad/Räder|roda|ʁaːt|ráat
der Rat/—|conselho|ʁaːt|ráat
der Ratschlag/Ratschläge|conselho / sugestão|ˈʁaːtˌʃlaːk|
Die Tasche ist blau.|A mala é azul.
Ist die Tasche blau?|A mala é azul?
Welche Farbe hat die Tasche?|De que cor é a mala?`,
números: `einundzwanzig|vinte e um|ˈaɪ̯nʊntˌt͡svant͡sɪç|áin-unt-tsván-tsikh
sechzehn|dezasseis|ˈzɛçt͡seːn|
siebzehn|dezassete|ˈziːpt͡seːn|
dreißig|trinta|ˈdʁaɪ̯sɪç|
sechzig|sessenta|ˈzɛçt͡sɪç|
siebzig|setenta|ˈziːpt͡sɪç|
zweihundert|duzentos
eintausend|mil
eine Million|um milhão
Das kostet zwölf Euro fünfzig.|Custa doze euros e cinquenta cêntimos.`,
medidas: `das Gramm/Gramm|grama
das Kilo/Kilo|quilo
der Liter/Liter|litro
der Meter/Meter|metro
Ein Kilo Äpfel, bitte.|Um quilo de maçãs, por favor.
Ich brauche einen halben Liter Milch.|Preciso de meio litro de leite.
Die Tasche wiegt zwei Kilo.|A mala pesa dois quilos.
Die Straße ist drei Kilometer lang.|A rua tem três quilómetros de comprimento.`,
horas: `neun Uhr|09:00
halb neun|08:30
Viertel vor neun|08:45
Viertel nach neun|09:15
fünf vor neun|08:55
zehn nach neun|09:10
Wie spät ist es?|Que horas são?
Um wie viel Uhr fährt der Bus?|A que horas parte o autocarro?
Die Schicht beginnt um acht Uhr.|O turno começa às oito horas.
Das Mittagessen ist um halb eins.|O almoço é ao meio-dia e meia.
Der Termin ist um vierzehn Uhr dreißig.|O compromisso é às 14:30.`,
dias: `der Montag/Montage|segunda-feira|ˈmoːntaːk|môn-taak|Am Montag lerne ich Deutsch.|Na segunda-feira estudo alemão.
der Dienstag/Dienstage|terça-feira|ˈdiːnstaːk|díins-taak
der Mittwoch/Mittwoche|quarta-feira|ˈmɪtvɔx|mít-vokh
der Donnerstag/Donnerstage|quinta-feira|ˈdɔnɐstaːk|dó-ner-staak
der Freitag/Freitage|sexta-feira|ˈfʁaɪ̯taːk|frái-taak
der Samstag/Samstage|sábado|ˈzamstaːk|záms-taak
der Sonntag/Sonntage|domingo|ˈzɔntaːk|zón-taak
heute|hoje|ˈhɔʏ̯tə|hói-te
morgen|amanhã|ˈmɔʁɡn̩|mór-guen
gestern|ontem|ˈɡɛstɐn|gués-tern
übermorgen|depois de amanhã|ˈyːbɐˌmɔʁɡn̩|
vorgestern|anteontem|ˈfoːɐ̯ˌɡɛstɐn|
das Wochenende/Wochenenden|fim de semana|ˈvɔxn̩ˌʔɛndə|vó-khen-én-de`,
meses: `der Januar/Januare|janeiro|ˈjanu̯aːɐ̯|
der Februar/Februare|fevereiro|ˈfeːbʁu̯aːɐ̯|
der März/Märze|março|mɛʁt͡s|
der April/Aprile|abril|aˈpʁɪl|
der Mai/Maie|maio|maɪ̯|
der Juni/Junis|junho|ˈjuːni|
der Juli/Julis|julho|ˈjuːli|
der August/Auguste|agosto|aʊ̯ˈɡʊst|
der September/September|setembro|zɛpˈtɛmbɐ|
der Oktober/Oktober|outubro|ɔkˈtoːbɐ|
der November/November|novembro|noˈvɛmbɐ|
der Dezember/Dezember|dezembro|deˈt͡sɛmbɐ|`,
datas: `der Geburtstag/Geburtstage|aniversário|ɡəˈbʊʁt͡staːk|
Wann hast du Geburtstag?|Quando fazes anos?
Ich habe am dritten Mai Geburtstag.|Faço anos a três de maio.
Der Termin ist am ersten Juni.|A marcação é no dia um de junho.
Heute ist der zwanzigste April.|Hoje é dia vinte de abril.
der erste Januar|o primeiro de janeiro`,
estações: `der Frühling/Frühlinge|primavera|ˈfʁyːlɪŋ|
der Sommer/Sommer|verão|ˈzɔmɐ|zó-ma
der Herbst/Herbste|outono|hɛʁpst|
der Winter/Winter|inverno|ˈvɪntɐ|vín-ta
Im Frühling wird es wärmer.|Na primavera, o tempo aquece.
Im Sommer fahren wir ans Meer.|No verão, vamos para a praia.
Der Herbst beginnt im September.|O outono começa em setembro.
Im Winter schneit es manchmal.|No inverno por vezes neva.`,
tempo: `der Regen/—|chuva|ˈʁeːɡn̩|rê-guen
das Gewitter/Gewitter|trovoada|ɡəˈvɪtɐ|
der Regenbogen/Regenbogen|arco-íris|ˈʁeːɡn̩ˌboːɡn̩|
der Blitz/Blitze|relâmpago|blɪt͡s|
das schöne Wetter/—|bom tempo
die Wolke/Wolken|nuvem|ˈvɔlkə|vól-ke
die Wolken|nuvens
der Wind/Winde|vento|vɪnt|vint
der Nebel/Nebel|nevoeiro|ˈneːbl̩|nêe-bel
der Schnee/—|neve|ʃneː|chnê
heiß|muito quente|haɪ̯s|hais
kalt|frio|kalt|kalt
Es regnet.|Está a chover.
Es schneit.|Está a nevar.
Es ist kalt.|Está frio.
Es ist warm.|Está calor.
Die Sonne scheint.|Está sol.
Wie ist das Wetter heute?|Como está o tempo hoje?
Es sind zehn Grad.|Estão dez graus.`,
dia: `der Morgen/Morgen|manhã (início do dia)
der Vormittag/Vormittage|período da manhã antes do meio-dia
der Mittag/Mittage|meio-dia / hora de almoço
der Nachmittag/Nachmittage|tarde
der Abend/Abende|fim da tarde / noite
die Nacht/Nächte|noite
Am Morgen trinke ich Tee.|De manhã, bebo chá.
Morgens trinke ich Tee.|De manhã, costumo beber chá.
In der Nacht ist es ruhig.|À noite está sossegado.`,
rotina: `aufstehen|levantar-se|ˈaʊ̯fˌʃteːən|
anfangen|começar|ˈanˌfaŋən|
einkaufen|fazer compras|ˈaɪ̯nˌkaʊ̯fən|
Ich stehe um sieben auf.|Levanto-me às sete.
Am Montag arbeite ich.|Na segunda-feira, trabalho.
Abends sehe ich fern.|À noite, vejo televisão.
Ich gehe um elf ins Bett.|Vou para a cama às onze.`,
'bem-estar': `${askingHow}
Mir geht es gut.|Estou bem.
Sehr gut, danke.|Muito bem, obrigada.
Es geht.|Vai-se andando.
Mir geht es nicht so gut.|Não estou lá muito bem.
Ich bin heute müde.|Hoje estou cansado/a.
Ich bin froh.|Estou contente.
Mir geht es heute schlecht.|Hoje sinto-me mal.
Mir geht es schon besser.|Já me sinto melhor.
Und Ihnen?|E o senhor? / E a senhora?
Und dir?|E tu?`,
bebidas: `der Kaffee/Kaffees|café|ˈkafe|ká-fe|Ich trinke einen Kaffee.|Bebo um café.
der Tee/Tees|chá|teː|tê
die Milch/—|leite|mɪlç|milkh
der Saft/Säfte|sumo|zaft|zaft
Ein Wasser, bitte.|Uma água, por favor.
Möchten Sie Mineralwasser mit oder ohne Kohlensäure?|Quer água com ou sem gás?
Ich nehme einen Tee ohne Zucker.|Quero um chá sem açúcar.`,
compras: `der Preis/Preise|preço|pʁaɪ̯s|prais
die Kasse/Kassen|caixa de pagamento|ˈkasə|ká-se
der Euro/Euro|euro|ˈɔʏ̯ʁo|ói-ro
Was kostet das?|Quanto custa isto?
Das ist zu teuer.|Isso é demasiado caro.
Haben Sie etwas Günstigeres?|Tem algo mais barato?
Ich nehme zwei Stück.|Levo duas unidades.
Kann ich mit Karte zahlen?|Posso pagar com cartão?`,
objetos: `der Stift/Stifte|caneta / lápis
die Tasche/Taschen|mala
das Buch/Bücher|livro|buːx|buukh|Das Buch ist auf dem Tisch.|O livro está em cima da mesa.
der Schlüssel/Schlüssel|chave|ˈʃlʏsl̩|
das Handy/Handys|telemóvel
die Brille/Brillen|óculos
der Tisch/Tische|mesa
die Lampe/Lampen|candeeiro`,
alimentação: `das Brot/Brote|pão|bʁoːt|brôot
der Apfel/Äpfel|maçã|ˈap͡fl̩|áp-fel
die Kartoffel/Kartoffeln|batata
die Tomate/Tomaten|tomate
der Käse/Käse|queijo
das Gemüse/—|legumes
das Frühstück/Frühstücke|pequeno-almoço
das Mittagessen/Mittagessen|almoço
das Abendessen/Abendessen|jantar
Was darf es sein?|O que deseja?
Für die Suppe brauchen wir drei Kartoffeln.|Para a sopa precisamos de três batatas.
Schneiden Sie die Tomaten klein.|Corte os tomates em pedaços pequenos.
Ich möchte keinen Kaffee.|Não quero café.`,
família: `die Mutter/Mütter|mãe|ˈmʊtɐ|mú-ta
der Bruder/Brüder|irmão|ˈbʁuːdɐ|brúu-da
die Schwester/Schwestern|irmã
das Kind/Kinder|criança / filho
die Eltern|os pais
die Großeltern|os avós
Ich habe eine Schwester.|Tenho uma irmã.
Meine Mutter heißt Sofia.|A minha mãe chama-se Sofia. (exemplo)
Mein Bruder wohnt in Berlin.|O meu irmão mora em Berlim. (exemplo)`,
passado: `Ich war gestern zu Hause.|Ontem estive em casa.
Ich hatte gestern frei.|Ontem tive folga.
Ich habe in Porto gearbeitet.|Trabalhei no Porto.
Wir haben am Samstag eingekauft.|Fizemos compras no sábado.
Ich bin nach Berlin gefahren.|Fui a Berlim.
Was ist passiert?|O que aconteceu?
Der Bus ist zu spät gekommen.|O autocarro chegou atrasado.
Wir haben den Zug verpasst.|Perdemos o comboio.`,
viagem: `der Bahnhof/Bahnhöfe|estação ferroviária
die Haltestelle/Haltestellen|paragem
die Fahrkarte/Fahrkarten|bilhete de transporte
der Bus/Busse|autocarro|bʊs|
der Flughafen/Flughäfen|aeroporto
das Gleis/Gleise|via (numa estação ferroviária)|ɡlaɪ̯s|
Eine Fahrkarte nach Berlin, bitte.|Um bilhete para Berlim, por favor.
Von welchem Gleis fährt der Zug ab?|De que linha parte o comboio?
Wann kommt der Zug an?|Quando chega o comboio?
Muss ich umsteigen?|Tenho de mudar de transporte?
Wir bleiben zwei Nächte.|Ficamos duas noites.`,
orientação: `links|à esquerda
rechts|à direita
geradeaus|em frente
die Kreuzung/Kreuzungen|cruzamento
die Ampel/Ampeln|semáforo
Wo ist der Bahnhof?|Onde fica a estação?
Gehen Sie geradeaus bis zur Ampel.|Siga em frente até ao semáforo.
Biegen Sie links ab.|Vire à esquerda.
Die Rezeption ist neben dem Eingang.|A receção fica ao lado da entrada.
Sie können mit dem Bus fahren.|Pode ir de autocarro.`,
casa: `die Wohnung/Wohnungen|apartamento
die Küche/Küchen|cozinha
das Bad/Bäder|casa de banho
das Wohnzimmer/Wohnzimmer|sala de estar
der Schrank/Schränke|armário
die Miete/Mieten|renda
der Balkon/Balkone|varanda
Die Wohnung hat zwei Zimmer.|O apartamento tem duas divisões.
Das Sofa steht im Wohnzimmer.|O sofá está na sala de estar.
Wie hoch ist die Miete?|Qual é o valor da renda?
Ist die Wohnung noch frei?|O apartamento ainda está disponível?`,
trabalho: `die Arbeit/Arbeiten|trabalho
die Kollegin/Kolleginnen|colega (feminino)
der Kollege/Kollegen|colega (masculino)
der Koch/Köche|cozinheiro
die Köchin/Köchinnen|cozinheira
die Schicht/Schichten|turno
die Ausbildung/Ausbildungen|formação profissional
Ich arbeite in einem Hotel.|Trabalho num hotel.
Ich muss heute arbeiten.|Tenho de trabalhar hoje.
Wann beginnt Ihre Schicht?|Quando começa o seu turno?
Meine Kollegin ist heute nicht da.|A minha colega hoje não está cá.
Ich arbeite bei einer kleinen Firma.|Trabalho numa pequena empresa.`,
saúde: `der Kopf/Köpfe|cabeça
der Bauch/Bäuche|barriga
der Hals/Hälse|garganta / pescoço
die Apotheke/Apotheken|farmácia
das Rezept/Rezepte|receita médica
die Tablette/Tabletten|comprimido
Ich habe Kopfschmerzen.|Tenho dores de cabeça.
Mein Bauch tut weh.|Dói-me a barriga.
Ich möchte einen Termin machen.|Quero marcar uma consulta.
Seit wann haben Sie Schmerzen?|Desde quando tem dores?
Nehmen Sie bitte Platz.|Sente-se, por favor.
Gute Besserung!|As melhoras!`,
reservas: `die Reservierung/Reservierungen|reserva|ʁezɛʁˈviːʁʊŋ|
die Anreise/Anreisen|chegada
die Abreise/Abreisen|partida
die Nacht/Nächte|noite
Haben Sie eine Reservierung?|Tem uma reserva?
Ich möchte ein Zimmer reservieren.|Gostaria de reservar um quarto.
Für wie viele Nächte möchten Sie bleiben?|Por quantas noites deseja ficar?
Das Zimmer kostet neunzig Euro pro Nacht.|O quarto custa noventa euros por noite.
Ihre Anreise ist am dritten Mai.|Chega no dia três de maio.`,
receção: `die Rezeption/Rezeptionen|receção
der Ausweis/Ausweise|documento de identificação
die Zimmerkarte/Zimmerkarten|cartão do quarto
der Gast/Gäste|hóspede
Willkommen in unserem Hotel!|Bem-vindo ao nosso hotel!
Wie kann ich Ihnen helfen?|Como posso ajudá-lo?
Darf ich Ihren Ausweis sehen?|Posso ver o seu documento de identificação?
Hier ist Ihre Zimmerkarte.|Aqui está o cartão do seu quarto.
Ihr Zimmer ist im zweiten Stock.|O seu quarto fica no segundo andar.
Ich wünsche Ihnen einen angenehmen Aufenthalt.|Desejo-lhe uma estadia agradável.`,
quartos: `das Einzelzimmer/Einzelzimmer|quarto individual
das Doppelzimmer/Doppelzimmer|quarto duplo
das Familienzimmer/Familienzimmer|quarto familiar
das Zimmer/Zimmer|quarto
der Aufzug/Aufzüge|elevador
Gibt es ein ruhiges Zimmer?|Há um quarto sossegado?
Das Zimmer hat ein eigenes Bad.|O quarto tem casa de banho privativa.`,
serviços: `das Handtuch/Handtücher|toalha
die Reinigung/Reinigungen|limpeza
der Wäscheservice/—|serviço de lavandaria
das WLAN/—|Wi-Fi
Das Frühstück ist von sieben bis zehn Uhr.|O pequeno-almoço é das sete às dez horas.
Das Frühstück ist im Preis inbegriffen.|O pequeno-almoço está incluído no preço.
Brauchen Sie frische Handtücher?|Precisa de toalhas limpas?
Wir reinigen das Zimmer am Vormittag.|Fazemos a limpeza do quarto durante a manhã.`,
reclamações: `Das tut mir leid.|Lamento.
Ich kümmere mich darum.|Vou tratar disso.
Die Heizung funktioniert nicht.|O aquecimento não funciona.
Das Zimmer ist zu laut.|O quarto tem demasiado ruído.
Ich kann Ihnen ein anderes Zimmer anbieten.|Posso propor-lhe outro quarto.
Wir schicken jemanden in Ihr Zimmer.|Enviamos alguém ao seu quarto.`,
pagamentos: `die Rechnung/Rechnungen|fatura / conta
die Quittung/Quittungen|recibo
bar|em dinheiro
Möchten Sie mit Karte bezahlen?|Pretende pagar com cartão?
Hier ist Ihre Rechnung.|Aqui tem a sua fatura.
Bitte prüfen Sie die Rechnung.|Confira a fatura, por favor.
Vielen Dank für Ihren Besuch.|Muito obrigada pela sua visita.
Ich wünsche Ihnen eine gute Heimreise.|Desejo-lhe um bom regresso.`,
acesso: `barrierefrei|acessível
stufenlos|sem degraus
der Notausgang/Notausgänge|saída de emergência
der Rollstuhl/Rollstühle|cadeira de rodas
die Touristeninformation/Touristeninformationen|posto de turismo
Der Eingang ist stufenlos.|A entrada não tem degraus.
Der Notausgang ist rechts.|A saída de emergência fica à direita.
Brauchen Sie Hilfe?|Precisa de ajuda?
Rufen Sie bitte einen Krankenwagen.|Chame uma ambulância, por favor.`,
}

export function makeEntry(topic: string, line: string): Entry {
  const [label,pt,ipa,hint,example,examplePt,note] = line.split('|')
  const [de,plural] = label.split('/')
  const articleMatch = plural ? /^(der|die|das) /.exec(de) : null
  const article = articleMatch?.[1] as Entry['article']
  return {id:de.toLocaleLowerCase('de-DE').normalize('NFC'),topic,de,pt,ipa,hint,example,examplePt,article,plural,note,wordClass:article ? 'substantivo' : de.includes(' ') ? 'expressão' : 'palavra'}
}

export const coreVocabulary = Object.entries(groups).flatMap(([topic, rows]) => rows.split('\n').map(line => makeEntry(topic,line)))
