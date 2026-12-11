import { writeFileSync } from 'node:fs'
import { audioKey } from '../src/audio-key'
import { vocabulary, motto } from '../src/curriculum'
import { grammar } from '../src/data/grammar'
import { dialogues } from '../src/data/dialogues'
import { alphabet, soundGuides } from '../src/data/phonetics'
import { states, countries } from '../src/data/geography'
import { dateDE, monthNames, numberDE, timeDE } from '../src/language'
import { reading, sentenceCorrections } from '../src/data/reading'
import { challengeThemes } from '../src/data/challenges'
import { a2ExtraPractice, a2Questions, a2Units } from '../src/data/a2'
import { duelCards, hotelScenes, mimeCards } from '../src/data/group-games'
import { pronunciationPhonemes } from '../src/data/pronunciation-models'

const clips=new Map<string,{key:string;text:string;spoken:string;voice:string}>()
function add(text:string|undefined,voice='anna',spoken?:string) {
  if(!text?.trim())return
  const word=text.normalize('NFC').trim()
  const key=audioKey(word,voice)
  if(clips.has(key)&&clips.get(key)?.text!==text.trim())throw Error('Colisão de áudio para '+text)
  const phonemes=voice==='anna'?pronunciationPhonemes.get(word):undefined
  const value=spoken??(phonemes?'[['+phonemes+']]':word)
  clips.set(key,{key,text:text.trim(),spoken:value,voice})
}
vocabulary.forEach(entry=>{
  add(entry.de)
  add(entry.example)
  if(entry.article) add(entry.de.slice(4))
})
grammar.forEach(rule=>{add(rule.example);add(rule.gap.replace('___',rule.answer).replace(/ \([^()]+\)/g,''))})
reading.forEach(item=>add(item.question.stem))
sentenceCorrections.forEach(item=>add(item.question.answer))
challengeThemes.forEach(theme=>theme.tasks.forEach(task=>{add(task.audio);add(task.reveal)}))
a2Units.forEach(unit=>{
  unit.examples.forEach(([example])=>add(example))
  add(unit.sample[0])
  a2Questions(unit).forEach(task=>{add(task.audio);add(task.reveal)})
})
Object.values(a2ExtraPractice).forEach(task=>add(task?.audio))
duelCards.forEach(card=>add(card.answer))
mimeCards.forEach(card=>add(card.model))
hotelScenes.forEach(scene=>scene.model.forEach(line=>add(line)))
dialogues.forEach(scene=>scene.turns.forEach(turn=>{add(turn.cue);add(turn.reply,'gast');add(turn.distractor,'gast')}))
alphabet.forEach(([letter,,ex,,ex2])=>{
  add(letter,'anna',letter==='ß'?'Eszett':letter+'.')
  add(ex)
  add(ex2)
})
soundGuides.forEach(guide=>guide.examples.forEach(({word})=>add(word)))
states.forEach(([state,capital,cities])=>{add(state);add(capital);cities.split(', ').forEach(city=>add(city))})
countries.forEach(country=>{
  add(country.de)
  add('Ich komme aus '+country.origin+'.')
  add('Ich bin '+country.female+'.')
  add('Ich bin '+country.male+'.')
})
for(let n=0;n<=200;n++) add(numberDE(n))
for(let n=100;n<=900;n+=100) add(numberDE(n))
for(let n=1000;n<=10_000;n+=1000) add(numberDE(n))
for(let n=1;n<24;n++) add(timeDE(n,0))
add(timeDE(0,0))
for(let h=0;h<24;h++)for(let m=0;m<60;m+=5){
  add(timeDE(h,m))
  add(timeDE(h,m,true))
}
for(let month=0;month<12;month++){
  add(monthNames[month])
  const length=new Date(2028,month+1,0).getDate()
  for(let day=1;day<=length;day++)add(dateDE(day,month))
}
for(const n of [0,5,8,10,12,15,18,19,21,24,26,29,30,32]) add('Es sind '+numberDE(n)+' Grad.')
;[
  motto,'Hallo Tatiana!','Du schaffst das!','Hallo! Das ist der Audiotest.','tausend','eine Million',
  'Guten Tag! Ich heiße Tatiana. Ich komme aus Portugal. Ich wohne in Sintra. Ich spreche Portugiesisch. Ich lerne Deutsch.',
  'Es ist sonnig.','Es ist bewölkt.','Es gibt ein Gewitter.','Es ist neblig.','Es ist windig.',
  'die Niederlande','das Vereinigte Königreich','Liechtenstein','München','Berlin','ein','Uhr',
].forEach(value=>add(value))
const out=process.argv[2]
if(!out)throw Error('Indica o caminho para o plano JSON de áudio.')
writeFileSync(out,JSON.stringify([...clips.values()]))
console.log(clips.size+' ficheiros planeados')
