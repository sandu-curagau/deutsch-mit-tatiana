import { makeEntry } from './vocabulary'

// Original PT-PT glosses. The manual's appendix remains a reference in the library.
const rows:Record<string,string>={
  apresentação:`sich vorstellen|apresentar-se
heißen|chamar-se
kommen|vir
wohnen|morar
sprechen|falar
lernen|aprender / estudar
buchstabieren|soletrar
das Land/Länder|país
die Sprache/Sprachen|língua
die Stadt/Städte|cidade
das Wort/Wörter|palavra
der Buchstabe/Buchstaben|letra
der Familienname/Familiennamen|apelido
die Herkunft/—|origem`,
  contactos:`die Nummer/Nummern|número
der Anruf/Anrufe|chamada telefónica
anrufen|telefonar
die Vorwahl/Vorwahlen|indicativo telefónico
das Telefon/Telefone|telefone
das Formular/Formulare|formulário
die Unterschrift/Unterschriften|assinatura
der Wohnort/Wohnorte|localidade de residência
die Nachricht/Nachrichten|mensagem`,
  bebidas:`das Bier/Biere|cerveja
der Wein/Weine|vinho
das Mineralwasser/Mineralwässer|água mineral
das Getränk/Getränke|bebida
die Sahne/—|natas
der Zucker/—|açúcar
bestellen|pedir / encomendar
trinken|beber`,
  objetos:`der Fernseher/Fernseher|televisor
das Wörterbuch/Wörterbücher|dicionário
der Herd/Herde|fogão
das Bügeleisen/Bügeleisen|ferro de engomar
die Kaffeemaschine/Kaffeemaschinen|máquina de café
die Schere/Scheren|tesoura
das Fahrrad/Fahrräder|bicicleta
der Kinderwagen/Kinderwagen|carrinho de bebé
das Papier/Papiere|papel
das Heft/Hefte|caderno
der Bleistift/Bleistifte|lápis
die Zeitung/Zeitungen|jornal
der Kugelschreiber/Kugelschreiber|esferográfica`,
  compras:`der Flohmarkt/Flohmärkte|mercado de usados
die Anzeige/Anzeigen|anúncio
kaufen|comprar
verkaufen|vender
bezahlen|pagar
kosten|custar
teuer|caro
günstig|em conta
billig|barato
gebraucht|usado
kaputt|avariado
das Angebot/Angebote|oferta
der Einkaufszettel/Einkaufszettel|lista de compras
die Öffnungszeit/Öffnungszeiten|horário de funcionamento`,
  rotina:`fernsehen|ver televisão
abwaschen|lavar a louça
frühstücken|tomar o pequeno-almoço
zu Hause|em casa
nach Hause|para casa
der Feierabend/Feierabende|fim do dia de trabalho
die Pause/Pausen|pausa
der Termin/Termine|marcação / compromisso
die Verabredung/Verabredungen|encontro marcado
aufmachen|abrir
zumachen|fechar`,
  alimentação:`die Bäckerei/Bäckereien|padaria
die Metzgerei/Metzgereien|talho
der Supermarkt/Supermärkte|supermercado
die Butter/—|manteiga
das Ei/Eier|ovo
die Nudel/Nudeln|massa (alimentação)
die Zwiebel/Zwiebeln|cebola
die Suppe/Suppen|sopa
das Fleisch/—|carne
der Fisch/Fische|peixe
der Reis/—|arroz
der Salat/Salate|salada
das Salz/Salze|sal
der Pfeffer/—|pimenta
die Zutat/Zutaten|ingrediente
das Kochrezept/Kochrezepte|receita de cozinha
die Zubereitung/Zubereitungen|preparação
die Zucchini/Zucchini|curgete
die Muskatnuss/Muskatnüsse|noz-moscada
das Brötchen/Brötchen|papo-seco
die Wurst/Würste|enchido / salsicha
mitbringen|trazer consigo
anbraten|alourar`,
  medidas:`die Flasche/Flaschen|garrafa
das Glas/Gläser|copo
die Packung/Packungen|embalagem
die Tasse/Tassen|chávena
das Pfund/Pfund|libra (500 gramas neste contexto)
das Stück/Stücke|pedaço / unidade
das Gewicht/Gewichte|peso`,
  familie:`der Sohn/Söhne|filho
die Tochter/Töchter|filha
der Großvater/Großväter|avô
die Großmutter/Großmütter|avó
das Ehepaar/Ehepaare|casal
das Geschenk/Geschenke|presente
verheiratet|casado
ledig|solteiro
geboren|nascido
das Geschwister/Geschwister|irmão ou irmã (normalmente no plural)`,
  orientação:`die Richtung/Richtungen|direção
der Stadtplan/Stadtpläne|mapa da cidade
die Nähe/—|proximidade
die Ecke/Ecken|esquina
das Museum/Museen|museu
die Sehenswürdigkeit/Sehenswürdigkeiten|atração turística
die Information/Informationen|informação / balcão de informações
der Eingang/Eingänge|entrada
der Ausgang/Ausgänge|saída
der Weg/Wege|caminho
das Zentrum/Zentren|centro`,
  viagem:`die U-Bahn/U-Bahnen|metro
die S-Bahn/S-Bahnen|comboio urbano
die Straßenbahn/Straßenbahnen|elétrico
das Ticket/Tickets|bilhete
die Durchsage/Durchsagen|anúncio por altifalante
die Abfahrt/Abfahrten|partida
die Ankunft/Ankünfte|chegada
der Fahrplan/Fahrpläne|horário de transportes
die Reise/Reisen|viagem
der Ausflug/Ausflüge|passeio / excursão
der Urlaub/Urlaube|férias
abfahren|partir (transporte)
umsteigen|mudar de transporte
aussteigen|sair (do transporte)
einsteigen|entrar (no transporte)
abfliegen|descolar
verpassen|perder (comboio, autocarro)
übernachten|pernoitar`,
  casa:`das Schlafzimmer/Schlafzimmer|quarto de dormir
das Sofa/Sofas|sofá
das Regal/Regale|estante
der Stuhl/Stühle|cadeira
der Kühlschrank/Kühlschränke|frigorífico
die Waschmaschine/Waschmaschinen|máquina de lavar roupa
der Garten/Gärten|jardim
die Etage/Etagen|andar
das Obergeschoss/Obergeschosse|andar acima do rés do chão
das Erdgeschoss/Erdgeschosse|rés do chão
das Stockwerk/Stockwerke|andar
die Haustür/Haustüren|porta de entrada
der Mietvertrag/Mietverträge|contrato de arrendamento
der Umzug/Umzüge|mudança de casa
die Nebenkosten|despesas adicionais
der Müll/—|lixo
die Mülltrennung/—|separação de resíduos
mieten|arrendar
umziehen|mudar de casa
abschließen|fechar à chave`,
  passado:`der Lebenslauf/Lebensläufe|currículo
die Erfahrung/Erfahrungen|experiência
die Vergangenheit/—|passado
letzte Woche|na semana passada
danach|a seguir
zuerst|primeiro
ankommen|chegar
passieren|acontecer
bleiben|ficar`,
  trabalho:`das Büro/Büros|escritório
die Arbeitsstelle/Arbeitsstellen|posto de trabalho
das Stellenangebot/Stellenangebote|oferta de emprego
die Stellenanzeige/Stellenanzeigen|anúncio de emprego
der Arbeitsplatz/Arbeitsplätze|local de trabalho
der Chef/Chefs|chefe (masculino)
die Chefin/Chefinnen|chefe (feminino)
die Firma/Firmen|empresa
der Verkäufer/Verkäufer|vendedor
die Verkäuferin/Verkäuferinnen|vendedora
der Fahrer/Fahrer|motorista
die Fahrerin/Fahrerinnen|motorista (feminino)
der Kellner/Kellner|empregado de mesa
die Kellnerin/Kellnerinnen|empregada de mesa
die Bewerbung/Bewerbungen|candidatura
der Stundenlohn/Stundenlöhne|remuneração por hora
arbeiten|trabalhar`,
  saúde:`das Gesicht/Gesichter|cara / rosto
das Auge/Augen|olho
die Nase/Nasen|nariz
das Ohr/Ohren|orelha / ouvido
der Mund/Münder|boca
der Arm/Arme|braço
die Hand/Hände|mão
der Finger/Finger|dedo da mão
das Bein/Beine|perna
der Rücken/Rücken|costas
der Arzt/Ärzte|médico
die Ärztin/Ärztinnen|médica
die Sprechstunde/Sprechstunden|horário de consultas
der Schmerz/Schmerzen|dor
das Fieber/—|febre
der Husten/—|tosse
krank|doente
gesund|saudável
müde|cansado
krankschreiben|dar baixa médica
weh tun|doer
absagen|cancelar`,
  reservas:`das Hotel/Hotels|hotel
die Übernachtung/Übernachtungen|dormida
buchen|reservar
reservieren|reservar
der Frühstücksraum/Frühstücksräume|sala de pequenos-almoços`,
  tempo:`das Wetter/—|tempo (meteorologia)
die Sonne/Sonnen|sol
der Grad/Grade|grau
die Temperatur/Temperaturen|temperatura
sonnig|com sol
bewölkt|nublado
regnen|chover
schneien|nevar`,
}

export const manualVocabulary=Object.entries(rows).flatMap(([topic,lines])=>
  lines.split('\n').map(line=>makeEntry(topic==='familie'?'família':topic,line)),
)
