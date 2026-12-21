/** Date helpers. Calendar days are YYYY-MM-DD strings in the app timezone (Asia/Jakarta). */

export function toDay(d: Date | null | undefined): string | undefined {
  if (!d) return undefined
  return d.toISOString().slice(0, 10) // @db.Date values come back as UTC midnight
}

export function fromDay(s: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error(`Tanggal tidak valid: ${s}`)
  return new Date(`${s}T00:00:00.000Z`)
}

export function todayIn(tz: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(day: string, n: number): string {
  const d = fromDay(day)
  d.setUTCDate(d.getUTCDate() + n)
  return toDay(d)!
}

export function mondayOf(day: string): string {
  const d = fromDay(day)
  const wd = (d.getUTCDay() + 6) % 7
  return addDays(day, -wd)
}

export function daysBetween(a: string, b: string): number {
  return Math.round((fromDay(b).getTime() - fromDay(a).getTime()) / 86400000)
}
