import { makeEntry } from './vocabulary'
import { normalise } from '../language'

export type Country = {code:string; iso:string; pt:string; de:string; male:string; female:string; malePlural:string; languages:string; origin:string}
const countryRows = `pt|620|Portugal|Portugal|Portugiese|Portugiesin|Portugiesen|Portugiesisch
es|724|Espanha|Spanien|Spanier|Spanierin|Spanier|Spanisch; catalão/valenciano, galego, basco e aranês em certas regiões
fr|250|França|Frankreich|Franzose|Französin|Franzosen|Französisch
it|380|Itália|Italien|Italiener|Italienerin|Italiener|Italienisch; alemão, francês, esloveno e outras línguas em certas regiões
gr|300|Grécia|Griechenland|Grieche|Griechin|Griechen|Griechisch
gb-eng||Inglaterra|England|Engländer|Engländerin|Engländer|Englisch
ie|372|Irlanda|Irland|Ire|Irin|Iren|Irisch und Englisch
be|056|Bélgica|Belgien|Belgier|Belgierin|Belgier|Niederländisch, Französisch und Deutsch
nl|528|Países Baixos|die Niederlande|Niederländer|Niederländerin|Niederländer|Niederländisch; também frísio na Frísia|den Niederlanden
lu|442|Luxemburgo|Luxemburg|Luxemburger|Luxemburgerin|Luxemburger|Luxemburgisch, Französisch und Deutsch
de|276|Alemanha|Deutschland|Deutscher|Deutsche|Deutsche|Deutsch
at|040|Áustria|Österreich|Österreicher|Österreicherin|Österreicher|Deutsch; línguas minoritárias reconhecidas em certas regiões
ch|756|Suíça|die Schweiz|Schweizer|Schweizerin|Schweizer|Deutsch, Französisch, Italienisch und Rätoromanisch|der Schweiz
dk|208|Dinamarca|Dänemark|Däne|Dänin|Dänen|Dänisch
se|752|Suécia|Schweden|Schwede|Schwedin|Schweden|Schwedisch
ao|024|Angola|Angola|Angolaner|Angolanerin|Angolaner|Portugiesisch; também línguas nacionais, como umbundo e quimbundo
br|076|Brasil|Brasilien|Brasilianer|Brasilianerin|Brasilianer|Portugiesisch
us|840|Estados Unidos|die USA|Amerikaner|Amerikanerin|Amerikaner|Englisch; o espanhol também é muito falado|den USA
ca|124|Canadá|Kanada|Kanadier|Kanadierin|Kanadier|Englisch und Französisch
au|036|Austrália|Australien|Australier|Australierin|Australier|Englisch (predominante)
pl|616|Polónia|Polen|Pole|Polin|Polen|Polnisch
cz|203|Chéquia|Tschechien|Tscheche|Tschechin|Tschechen|Tschechisch
tr|792|Turquia|die Türkei|Türke|Türkin|Türken|Türkisch|der Türkei
ru|643|Rússia|Russland|Russe|Russin|Russen|Russisch
cn|156|China|China|Chinese|Chinesin|Chinesen|Chinesisch (mandarim padrão; também outras línguas e variedades)
jp|392|Japão|Japan|Japaner|Japanerin|Japaner|Japanisch
li|438|Listenstaine|Liechtenstein|Liechtensteiner|Liechtensteinerin|Liechtensteiner|Deutsch`
export const countries: Country[] = countryRows.split('\n').map(row => {
  const [code,iso,pt,de,male,female,malePlural,languages,origin=de] = row.split('|')
  return {code,iso,pt,de,male,female,malePlural,languages,origin}
})

export function countryOrigin(input:string) {
  const name=normalise(input)
  const country=countries.find(item=>[item.de,item.pt,item.origin,item.de.replace(/^(die|der|das) /,'')]
    .some(form=>normalise(form)===name))
  return country?.origin??input.trim()
}

export const states = [
  ['Baden-Württemberg','Stuttgart','Mannheim, Karlsruhe, Freiburg im Breisgau'],
  ['Bayern','München','Nürnberg, Augsburg, Regensburg'],
  ['Berlin','Berlin',''],
  ['Brandenburg','Potsdam','Cottbus, Brandenburg an der Havel'],
  ['Bremen','Bremen','Bremerhaven'],
  ['Hamburg','Hamburg',''],
  ['Hessen','Wiesbaden','Frankfurt am Main, Kassel, Darmstadt'],
  ['Mecklenburg-Vorpommern','Schwerin','Rostock, Stralsund'],
  ['Niedersachsen','Hannover','Braunschweig, Oldenburg, Osnabrück'],
  ['Nordrhein-Westfalen','Düsseldorf','Köln, Dortmund, Essen, Bonn'],
  ['Rheinland-Pfalz','Mainz','Koblenz, Trier, Ludwigshafen'],
  ['Saarland','Saarbrücken','Neunkirchen, Homburg'],
  ['Sachsen','Dresden','Leipzig, Chemnitz'],
  ['Sachsen-Anhalt','Magdeburg','Halle an der Saale, Dessau-Roßlau'],
  ['Schleswig-Holstein','Kiel','Lübeck, Flensburg'],
  ['Thüringen','Erfurt','Jena, Weimar, Gera'],
] as const
export const neighbours = ['Dänemark','Polen','Tschechien','Österreich','die Schweiz','Frankreich','Luxemburg','Belgien','die Niederlande']
function originPT(country:Country){
  if(['nl','us'].includes(country.code))return 'dos '+country.pt
  if(['lu','br','ca','jp','li'].includes(country.code))return 'do '+country.pt
  if(['pt','es','fr','it','ao'].includes(country.code))return 'de '+country.pt
  return 'da '+country.pt
}
export const geographyVocabulary = [
  ...countries.flatMap(c => [
    makeEntry('países', `${c.de}|${c.pt}|||${'Ich komme aus ' + c.origin + '.'}|Sou ${originPT(c)}.`),
    makeEntry('países', `der ${c.male === 'Deutscher' ? 'Deutsche' : c.male}/${c.male === 'Deutscher' ? 'Deutschen' : c.malePlural}|natural ${originPT(c)} (masculino)`),
    makeEntry('países', `die ${c.female}/${c.female === 'Deutsche' ? 'Deutschen' : c.female + 'nen'}|natural ${originPT(c)} (feminino)`),
  ]),
  ...states.map(([name,capital])=>makeEntry('geografia', `${name}|estado federado com capital em ${capital}`)),
  ...[
    'die Nordsee/—|Mar do Norte','die Ostsee/—|Mar Báltico','die Hauptstadt/Hauptstädte|capital',
    'das Bundesland/Bundesländer|estado federado','die Bundesrepublik Deutschland|República Federal da Alemanha',
    'der Holländer/Holländer|holandês|| |||Niederländer é a designação geral para um natural dos Países Baixos.',
    'die Holländerin/Holländerinnen|holandesa|| |||Niederländerin é a designação geral para uma natural dos Países Baixos.',
    'Ich komme aus Deutschland.|Sou da Alemanha.','Ich komme aus der Schweiz.|Sou da Suíça.',
    'Ich komme aus den Niederlanden.|Sou dos Países Baixos.','Ich komme aus den USA.|Sou dos Estados Unidos.',
    'Ich bin Deutsche.|Sou alemã.','Ich bin Deutscher.|Sou alemão.','Ich komme aus Österreich.|Sou da Áustria.',
  ].map(row=>makeEntry(row.includes('see/') || row.includes('Bundes') || row.includes('Hauptstadt') ? 'geografia' : 'países',row)),
  ...(`Deutsch|alemão
Portugiesisch|português
Spanisch|espanhol
Französisch|francês
Italienisch|italiano
Griechisch|grego
Englisch|inglês
Irisch|irlandês
Niederländisch|neerlandês
Luxemburgisch|luxemburguês
Rätoromanisch|romanche
Dänisch|dinamarquês
Schwedisch|sueco
Polnisch|polaco
Tschechisch|checo
Türkisch|turco
Russisch|russo
Chinesisch|chinês
Japanisch|japonês`).split('\n').map(row=>makeEntry('línguas',row)),
]
