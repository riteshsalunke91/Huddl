import React, { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout.jsx'
import api from '../api/axios'
import { useToast } from '../context/ToastContext.jsx'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export default function CalendarView() {
  const toast = useToast()
  const [cursor, setCursor] = useState(new Date())
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/calendar/events?month=${monthKey(cursor)}`)
      .then((res) => setEvents(res.data))
      .catch(() => toast.error('Could not load calendar events'))
      .finally(() => setLoading(false))
  }, [cursor])

  const { weeks, monthLabel } = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const firstDay = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const startOffset = firstDay.getDay()

    const cells = []
    for (let i = 0; i < startOffset; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    while (cells.length % 7 !== 0) cells.push(null)

    const weeks = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

    const monthLabel = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    return { weeks, monthLabel }
  }, [cursor])

  function eventsForDay(day) {
    if (!day) return []
    const dayStr = day.toISOString().split('T')[0]
    return events.filter((ev) => {
      if (ev.type === 'deadline') return ev.date === dayStr
      // leave: show on every day within its range
      return dayStr >= ev.date && dayStr <= ev.endDate
    })
  }

  function goToMonth(offset) {
    setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1))
  }

  const today = new Date()

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Schedule</span>
          <h1>Calendar</h1>
        </div>
      </div>

      <div className="calendar-nav">
        <button className="btn" onClick={() => goToMonth(-1)}>&larr; Prev</button>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>{monthLabel}</div>
        <button className="btn" onClick={() => goToMonth(1)}>Next &rarr;</button>
      </div>

      {loading && <p style={{ color: 'var(--slate)' }}>Loading…</p>}

      {!loading && (
        <>
          <div className="calendar-grid" style={{ marginBottom: 4 }}>
            {DOW.map((d) => <div className="calendar-dow" key={d}>{d}</div>)}
          </div>
          {weeks.map((week, wi) => (
            <div className="calendar-grid" key={wi} style={{ marginBottom: 6 }}>
              {week.map((day, di) => (
                <div
                  key={di}
                  className={`calendar-cell ${!day ? 'empty' : ''} ${day && isSameDay(day, today) ? 'today' : ''}`}
                >
                  {day && (
                    <>
                      <div className="calendar-date">{day.getDate()}</div>
                      {eventsForDay(day).map((ev, i) => (
                        <span
                          key={i}
                          className={`calendar-event ${ev.type === 'leave' ? 'calendar-event-leave' : 'calendar-event-deadline'}`}
                          title={ev.title}
                        >
                          {ev.title}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}

          <div className="calendar-legend">
            <span><span className="calendar-legend-dot" style={{ background: 'var(--green)' }} />Leave</span>
            <span><span className="calendar-legend-dot" style={{ background: 'var(--brick)' }} />Task deadline</span>
          </div>
        </>
      )}
    </Layout>
  )
}
