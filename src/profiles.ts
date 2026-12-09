export type Profile = {id:string; name:string; teacher?:boolean}

export const initialProfiles: Profile[] = [
  {id:'tatiana',name:'Tatiana'},
  {id:'claudia-gaudencio',name:'Claudia Gaudencio'},
  {id:'cheila-bastos',name:'Cheila Bastos'},
  {id:'francisca-lopes',name:'Francisca Lopes'},
  {id:'ana-bela',name:'Professora Ana Bela',teacher:true},
  {id:'goncalo-melo',name:'Gonçalo Melo'},
  {id:'elisabete',name:'Elisabete'},
  {id:'flavia',name:'Flavia'},
  {id:'fabiana',name:'Fabiana'},
  {id:'marisa',name:'Marisa'},
  {id:'pedro',name:'Pedro'},
  {id:'cristiano',name:'Cristiano'},
  {id:'rodrigo',name:'Rodrigo'},
  {id:'diana',name:'Diana'},
  {id:'matondo',name:'Matondo'},
  {id:'adelia',name:'Adelia'},
  {id:'ana-borges',name:'Ana Borges'},
]

export function loadRoster():Profile[] {
  try {
    const saved:unknown=JSON.parse(localStorage.getItem('dmt-class-profiles')??'[]')
    if(Array.isArray(saved))return [...initialProfiles,...saved.filter(p=>
      /^custom-[a-f0-9-]{36}$/.test(p?.id)&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=60)]
  } catch {}
  return initialProfiles
}

export function loadActiveProfile(){
  try {return localStorage.getItem('dmt-active-profile')??'tatiana'}catch{return 'tatiana'}
}
