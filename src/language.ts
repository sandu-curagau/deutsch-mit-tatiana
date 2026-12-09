const units = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
const tens = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']

export function numberDE(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 1_000_000) throw new RangeError('Escreve um número inteiro de 0 a 1 000 000.')
  if (n === 1_000_000) return 'eine Million'
  if (n >= 1000) return (n < 2000 ? 'ein' : numberDE(Math.floor(n / 1000)).replace(/eins$/,'ein')) + 'tausend' + (n % 1000 ? numberDE(n % 1000) : '')
  if (n >= 100) return (n < 200 ? 'ein' : units[Math.floor(n / 100)]) + 'hundert' + (n % 100 ? numberDE(n % 100) : '')
  if (n >= 20) return (n % 10 ? (n % 10 === 1 ? 'ein' : units[n % 10]) + 'und' : '') + tens[Math.floor(n / 10)]
  return units[n]
}

export function numberChunks(n:number):string[] {
  if(n<=200||n===1_000_000)return [numberDE(n)]
  if(n>=1000) {
    const thousands=Math.floor(n/1000)
    const remainder=n%1000
    // In a compound before „tausend“, a final „eins“ becomes „ein“.
    const prefix=thousands%100===1
      ? [...(thousands===1?[]:numberChunks(thousands-1)),'eintausend']
      : [...numberChunks(thousands),'tausend']
    return [...prefix,...(remainder?numberChunks(remainder):[])]
  }
  return [numberDE(n-n%100),...(n%100?[numberDE(n%100)]:[])]
}

export function ordinalDE(n: number, ending = 'e') {
  const irregular: Record<number, string> = { 1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht' }
  return (irregular[n] ?? numberDE(n) + (n < 20 ? 't' : 'st')) + ending
}

export function timeDE(h: number, m: number, informal = false) {
  const shown = (hour: number) => numberDE(hour % 12 || 12)
  const hour = (value: number) => value === 1 ? 'ein' : numberDE(value)
  if (!informal) return hour(h) + ' Uhr' + (m ? ' ' + numberDE(m) : '')
  if (m === 0) return hour(h % 12 || 12) + ' Uhr'
  if (m === 15) return 'Viertel nach ' + shown(h)
  if (m === 45) return 'Viertel vor ' + shown(h + 1)
  if (m === 30) return 'halb ' + shown(h + 1)
  if (m === 25) return 'fünf vor halb ' + shown(h + 1)
  if (m === 35) return 'fünf nach halb ' + shown(h + 1)
  if (m < 30) return numberDE(m) + ' nach ' + shown(h)
  return numberDE(60 - m) + ' vor ' + shown(h + 1)
}

export const monthNames = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
export const dateDE = (day: number, month: number) => 'am ' + ordinalDE(day, 'en') + ' ' + monthNames[month]
export const displayTime = (h: number, m: number) => [h, m].map(n => String(n).padStart(2, '0')).join(':')
export const MINUTE = 60_000
export const DAY = 24 * 60 * MINUTE

export function normalise(value: string) {
  return value.normalize('NFC').trim().toLocaleLowerCase('de-DE').replace(/[.,!?;:„“"'’¡¿]/g, '').replace(/\s+/g, ' ')
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
