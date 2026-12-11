import { vowelPhonemes } from './data/vowel-models'

export function audioKey(text:string,voice='anna') {
  let hash=0x811c9dc5
  const word=text.normalize('NFC').trim()
  const phonemes=voice==='anna'?vowelPhonemes.get(word):undefined
  const value=voice+':'+word+(phonemes?':'+phonemes:'')
  for(let i=0;i<value.length;i++) hash=Math.imul(hash^value.charCodeAt(i),0x01000193)
  return (hash>>>0).toString(16).padStart(8,'0')
}
