import { createContext, useContext } from 'react'
import type { Locale } from './storage'
import german from './data/interface-de.json'
import { courseMessages } from './data/content-de'

export type Translate = (text:string,germanText?:string)=>string
const messages:Record<string,string>={...german,...courseMessages}
export const LanguageContext=createContext<Locale>('pt')
export const useLocale=()=>useContext(LanguageContext)
export const useT=():Translate=>{
  const locale=useLocale()
  return (text,translation)=>{
    if(locale!=='de')return text
    if(translation)return translation
    const key=text.trim()
    return key&&Object.hasOwn(messages,key)?text.replace(key,()=>messages[key]):text
  }
}
export const localeTag=(locale:Locale)=>locale==='de'?'de-DE':'pt-PT'
