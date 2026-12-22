import { CalendarBoard } from '../components/CalendarBoard'
import { PageHead } from '../components/ui'
import { navigate, todayISO, useRoute } from '../store'
import { calendarDate } from '../today'

export default function CalendarPage() {
  const route = useRoute()
  const params = new URLSearchParams(route.split('?')[1])
  const date = calendarDate(params.get('date')) ?? todayISO()
  const title = params.get('rencana')?.trim().slice(0, 500)
  return <>
    <PageHead id="calendar" title="Kalender" sub="Kegiatan belajar, target roadmap, dan tenggat lamaran dalam satu kalender.">
      <a className="btn" href={`#/roadmap?tab=kalender&date=${date}`}>Kalender roadmap</a>
    </PageHead>
    <CalendarBoard key={route} initialDate={date} draftTitle={title} onDraftClose={title ? ((day) => navigate(`/calendar?date=${day}`)) : undefined} />
  </>
}
