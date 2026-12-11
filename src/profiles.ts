import { legacyIdentity, loadPreferences, loadProgress, parseProgress, readLocalData, writeLocalData, type Preferences, type Progress } from './storage'

export type Profile = {id:string; name:string; avatar:string; teacher:boolean}
export type ProfileDraft = Omit<Profile,'id'>
export type LegacyProfile = {draft:ProfileDraft; prefs:Preferences; progress:Progress}
export type ProfileBackup = {format:'deutsch-mit-tatiana-backup'; version:1; profile:Profile; progress:Progress}
type ImportedBackup = ProfileBackup | {profile:null; progress:Progress}

export const localProfileKey='dmt-local-profile-v1'
export const profileIdPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const legacyIdPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const maxProfileNameLength=60

function parseProfile(value:unknown):Profile|null {
  if(value&&typeof value==='object'){
    const saved=value as Partial<Profile>
    if(typeof saved.id==='string'&&profileIdPattern.test(saved.id)&&
      typeof saved.name==='string'&&saved.name.trim()&&saved.name.length<=maxProfileNameLength&&
      typeof saved.avatar==='string'&&typeof saved.teacher==='boolean') {
      return {id:saved.id,name:saved.name.trim(),avatar:saved.avatar,teacher:saved.teacher}
    }
  }
  return null
}

export function profileBackup(profile:Profile,progress:Progress):ProfileBackup {
  return {format:'deutsch-mit-tatiana-backup',version:1,profile,progress}
}

export function parseProfileBackup(value:unknown):ImportedBackup {
  if(value&&typeof value==='object'&&'format' in value&&value.format==='deutsch-mit-tatiana-backup'){
    const profile='profile' in value?parseProfile(value.profile):null
    if(!('version' in value)||value.version!==1||!profile||!('progress' in value)){
      throw new Error('Cópia de segurança inválida.')
    }
    return profileBackup(profile,parseProgress(value.progress))
  }
  return {profile:null,progress:parseProgress(value)}
}

export function loadLocalProfile():Profile|null {
  try {return parseProfile(JSON.parse(localStorage.getItem(localProfileKey)??'null'))}
  catch {return null}
}

export function saveLocalProfile(profile:Profile) {
  localStorage.setItem(localProfileKey,JSON.stringify(profile))
}

export async function saveProfileCopy(profile:Profile) {
  try {await writeLocalData(localProfileKey,profile)} catch {}
}

export async function recoverLocalProfile():Promise<Profile|null> {
  try {
    const copy=parseProfile(await readLocalData(localProfileKey))
    const current=loadLocalProfile()
    if(current)return current
    if(copy){
      try {saveLocalProfile(copy)} catch {}
      return copy
    }
  } catch {}
  return null
}

export async function loadLegacyProfile():Promise<LegacyProfile|null> {
  let active:string|null=null
  let hasPreferences=false
  let customName:string|undefined
  try {
    const savedId=localStorage.getItem('dmt-active-profile')
    if(savedId&&savedId.length<=80&&legacyIdPattern.test(savedId))active=savedId
    hasPreferences=localStorage.getItem(active&&active!=='tatiana'?'dmt-preferences:'+active:'dmt-preferences')!==null
    if(active?.startsWith('custom-')){
      const roster:unknown=JSON.parse(localStorage.getItem('dmt-class-profiles')??'[]')
      if(Array.isArray(roster)){
        const entry=roster.find(item=>item?.id===active&&typeof item.name==='string')
        customName=entry?.name.trim().slice(0,maxProfileNameLength)
      }
    }
  } catch {}
  const id=active??'tatiana'
  const progress=await loadProgress(id)
  const practiced=progress.minutes>0||progress.lessons.length>0||progress.days.length>0||progress.watched.length>0||
    progress.history.length>0||progress.conversations.length>0||progress.recent!=='t1'||!!progress.goal||
    Object.keys(progress.practice).length>0||Object.values(progress.favorites).some(items=>items.length>0)
  if(!active&&!hasPreferences&&!practiced)return null
  const teacher=id==='ana-bela'
  const fallback=customName||(teacher?'Professora Ana Bela':id.startsWith('custom-')?'':id.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' '))
  const identity=legacyIdentity(id)
  const name=typeof identity.name==='string'&&identity.name.trim()?identity.name.trim().slice(0,maxProfileNameLength):fallback
  return {draft:{name,avatar:typeof identity.avatar==='string'?identity.avatar:'',teacher},prefs:loadPreferences(id),progress}
}
