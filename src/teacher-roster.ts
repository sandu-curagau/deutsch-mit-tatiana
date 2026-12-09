import type { ClassReport } from './classroom'
import { maxProfileNameLength, profileIdPattern } from './profiles'

export type RosterStudent={id:string;name:string;reportId?:string|null}
export type TeacherRoster={students:RosterStudent[];since:string}
const rosterKey='dmt-teacher-roster-v1'

export function matchStudentName(name:string) {
  return name.trim().replace(/\s+/g,' ').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
}

function isRosterStudent(value:unknown):value is RosterStudent {
  if(!value||typeof value!=='object')return false
  const {id,name,reportId}=value as Partial<RosterStudent>
  return typeof id==='string'&&profileIdPattern.test(id)&&typeof name==='string'&&!!name.trim()&&
    name.length<=maxProfileNameLength&&(reportId==null||typeof reportId==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(reportId)&&reportId.length<=80)
}

export function loadTeacherRoster():TeacherRoster {
  try {
    const saved:Partial<TeacherRoster>|null=JSON.parse(localStorage.getItem(rosterKey)??'null')
    if(saved&&Array.isArray(saved.students)&&saved.students.every(isRosterStudent)){
      const since=typeof saved.since==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(saved.since)?saved.since:''
      return {students:saved.students,since}
    }
  } catch {}
  return {students:[],since:''}
}

export function saveTeacherRoster(roster:TeacherRoster) {
  localStorage.setItem(rosterKey,JSON.stringify(roster))
}

export function updateRosterNames(roster:TeacherRoster,names:string[]) {
  const remaining=[...roster.students]
  return {...roster,students:names.map(name=>{
    const index=remaining.findIndex(student=>matchStudentName(student.name)===matchStudentName(name))
    return index<0?{id:crypto.randomUUID(),name}:{...remaining.splice(index,1)[0],name}
  })}
}

export function matchRosterReports(roster:TeacherRoster,reports:ClassReport[]) {
  const linked=new Set(roster.students.flatMap(student=>student.reportId?[student.reportId]:[]))
  const unlinked=roster.students.filter(student=>student.reportId===undefined)
  let changed=false
  const students=roster.students.map(student=>{
    if(student.reportId!==undefined)return student
    const name=matchStudentName(student.name)
    if(unlinked.filter(item=>matchStudentName(item.name)===name).length!==1)return student
    const candidates=reports.filter(report=>!linked.has(report.studentId)&&matchStudentName(report.studentName)===name)
    if(candidates.length!==1)return student
    linked.add(candidates[0].studentId)
    changed=true
    return {...student,reportId:candidates[0].studentId}
  })
  return changed?{...roster,students}:roster
}

export function rosterStatus(roster:TeacherRoster,reports:ClassReport[]) {
  const reportsById=new Map(reports.map(report=>[report.studentId,report]))
  const since=roster.since?new Date(roster.since+'T00:00:00').getTime():0
  return roster.students.map(student=>{
    const report=student.reportId?reportsById.get(student.reportId):undefined
    const similar=reports.some(item=>matchStudentName(item.studentName)===matchStudentName(student.name))
    const status=report?(report.exportedAt>=since?'received':'outdated'):similar?'review':'pending'
    return {student,report,status}
  })
}
