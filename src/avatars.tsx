import { Check } from 'lucide-react'
import { useT } from './i18n'

export const avatars=[
  {id:'owl',pt:'Mocho de óculos',de:'Eule mit Brille'},
  {id:'fox',pt:'Raposa de laço',de:'Fuchs mit Fliege'},
  {id:'frog',pt:'Sapo sorridente',de:'Fröhlicher Frosch'},
  {id:'penguin',pt:'Pinguim da receção',de:'Pinguin an der Rezeption'},
  {id:'raccoon',pt:'Guaxinim detetive',de:'Waschbär als Detektiv'},
  {id:'duck',pt:'Pato de chapéu',de:'Ente mit Hut'},
  {id:'pretzel',pt:'Brezel marota',de:'Freche Brezel'},
  {id:'robot',pt:'Robô de auscultadores',de:'Roboter mit Kopfhörern'},
  {id:'cat',pt:'Gato barista',de:'Katze als Barista'},
  {id:'llama',pt:'Lama de cachecol',de:'Lama mit Schal'},
  {id:'rabbit',pt:'Coelho bibliotecário',de:'Kaninchen in der Bibliothek'},
  {id:'bear',pt:'Urso cozinheiro',de:'Bär mit Kochmütze'},
  {id:'otter',pt:'Lontra com café',de:'Otter mit Kaffee'},
  {id:'cactus',pt:'Cato de óculos',de:'Kaktus mit Brille'},
  {id:'dog',pt:'Cão de mochila',de:'Hund mit Rucksack'},
  {id:'bee',pt:'Abelha de lápis na mão',de:'Biene mit Bleistift'},
  {id:'sloth-glasses',pt:'Preguiça de óculos',de:'Faultier mit Brille'},
  {id:'capybara-orange',pt:'Capivara com laranja',de:'Capybara mit Orange'},
  {id:'sloth-coffee',pt:'Preguiça com café',de:'Faultier mit Kaffee'},
  {id:'capybara-beret',pt:'Capivara de boina',de:'Capybara mit Baskenmütze'},
  {id:'red-panda',pt:'Panda-vermelho de cachecol',de:'Roter Panda mit Schal'},
  {id:'axolotl',pt:'Axolote sorridente',de:'Lächelnder Axolotl'},
  {id:'koala',pt:'Coala em festa',de:'Koala mit Partyhut'},
  {id:'hedgehog',pt:'Ouriço com maçã',de:'Igel mit Apfel'},
  {id:'hamster',pt:'Hamster com girassol',de:'Hamster mit Sonnenblumenkern'},
  {id:'alpaca',pt:'Alpaca de protetores de orelhas',de:'Alpaka mit Ohrenschützern'},
  {id:'seal',pt:'Foca de chapéu de chuva',de:'Robbe mit Regenhut'},
  {id:'puffin',pt:'Papagaio-do-mar de cachecol',de:'Papageitaucher mit Schal'},
  {id:'chameleon',pt:'Camaleão de óculos',de:'Chamäleon mit Brille'},
  {id:'quokka',pt:'Quokka a sorrir',de:'Grinsendes Quokka'},
  {id:'donkey',pt:'Burro de lenço',de:'Esel mit Halstuch'},
  {id:'chinchilla',pt:'Chinchila de auscultadores',de:'Chinchilla mit Kopfhörern'},
] as const

export function avatarFor(chosen?:string) {
  return avatars.find(item=>item.id===chosen)??avatars[0]
}

export function Avatar({id,className=''}:{id:string;className?:string}) {
  const index=Math.max(0,avatars.findIndex(item=>item.id===id))
  const x=index%4/3*100
  const y=Math.floor(index%16/4)/3*100
  const sheet=index>=16?' club-avatar-animals':''
  return <span aria-hidden="true" className={`club-avatar${sheet} ${className}`} style={{backgroundPosition:`${x}% ${y}%`}}/>
}

export function AvatarPicker({selected,onSelect,heading}:{selected:string;onSelect:(id:string)=>void;heading:string}) {
  const t=useT()
  return <div className="avatar-options" role="group" aria-labelledby={heading}>
    {avatars.map(item=><button type="button" className="avatar-option" key={item.id} aria-label={t(item.pt,item.de)}
      title={t(item.pt,item.de)} aria-pressed={selected===item.id} onClick={()=>onSelect(item.id)}>
      <Avatar id={item.id}/>
      {selected===item.id&&<span className="avatar-check"><Check size={12}/></span>}
    </button>)}
  </div>
}
