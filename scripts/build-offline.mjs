import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const dist=new URL('../dist/',import.meta.url)
const shell=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./berlin.webp','./club-avatars.webp','./club-avatars-animals.webp','./audio/index.json','./conteudo-local.json']
for (const dir of ['assets','flags']){
  for (const file of await readdir(new URL(dir+'/',dist))) {
    if(!file.endsWith('.txt')) shell.push(`./${dir}/${file}`)
  }
}
const hash=createHash('sha256')
for(const file of shell.slice(1)) hash.update(await readFile(new URL(file,dist)))
const source=await readFile(new URL('./service-worker.js',import.meta.url),'utf8')
const version=hash.update(source).digest('hex').slice(0,12)
await writeFile(new URL('sw.js',dist),source.replace('APP_VERSION',version).replace('APP_SHELL',JSON.stringify(shell)))
