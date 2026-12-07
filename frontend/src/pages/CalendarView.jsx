import React, { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { calendarService } from '../api/services'
import { useToast } from '../context/ToastContext.jsx'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export default function CalendarView() {
  const toast = useToast()
  const [cursor, setCursor] = useState(new Date())
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState(null)

  useEffect(() => {
    setLoading(true)
    calendarService.getEvents(monthKey(cursor))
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
      const eventDate = ev.date || ev.startDate
      if (ev.type === 'deadline') return eventDate === dayStr
      // leave: span across every day within range
      const end = ev.endDate || eventDate
      return dayStr >= eventDate && dayStr <= end
    })
  }

  function goToMonth(offset) {
    setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1))
  }

  function goToToday() {
    setCursor(new Date())
  }

  const today = new Date()

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Shared Schedule</span>
          <h1>Company Calendar</h1>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 13 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green)' }} />
            Leave / Out of Office
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brass)' }} />
            Task Deadline
          </span>
        </div>
      </div>

      {/* Calendar Navigation Bar */}
      <div className="calendar-nav">
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => goToMonth(-1)}>&larr; Prev</button>
          <button className="btn" onClick={goToToday}>Today</button>
          <button className="btn" onClick={() => goToMonth(1)}>Next &rarr;</button>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600 }}>{monthLabel}</div>
        <div style={{ fontSize: 13, color: 'var(--slate)' }}>
          {events.length} event{events.length !== 1 ? 's' : ''} this month
        </div>
      </div>

      {loading && <p style={{ color: 'var(--slate)' }}>Loading calendar events…</p>}

      {!loading && (
        <>
          <div className="calendar-grid" style={{ marginBottom: 4 }}>
            {DOW.map((d) => (
              <div className="calendar-dow" key={d}>{d}</div>
            ))}
          </div>

          {weeks.map((week, wi) => (
            <div className="calendar-grid" key={wi} style={{ marginBottom: 6 }}>
              {week.map((day, di) => {
                const dayEvents = eventsForDay(day)
                const isCurrentDay = day && isSameDay(day, today)

                return (
                  <div
                    key={di}
                    className={`calendar-cell ${!day ? 'empty' : ''} ${isCurrentDay ? 'today' : ''}`}
                  >
                    {day && (
                      <>
                        <div className="calendar-date" style={{ fontWeight: isCurrentDay ? 700 : 500 }}>
                          {day.getDate()}
                        </div>
                        <div className="calendar-events-container">
                          {dayEvents.map((ev, i) => (
                            <button
                              key={i}
                              type="button"
                              className={`calendar-event ${ev.type === 'leave' ? 'calendar-event-leave' : 'calendar-event-deadline'}`}
                              onClick={() => setSelectedEvent(ev)}
                              title={ev.title}
                            >
                              <span className="calendar-event-dot" />
                              <span className="calendar-event-title">{ev.title}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </>
      )}

      {/* Event Details Popover / Modal */}
      {selectedEvent && (
        <div className="lightbox-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440, padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className={`stamp ${selectedEvent.type === 'leave' ? 'done' : 'progress'}`}>
                {selectedEvent.type === 'leave' ? 'Approved Leave' : 'Task Deadline'}
              </span>
              <button className="clear-search" onClick={() => setSelectedEvent(null)}>✕</button>
            </div>
            <h3 style={{ fontSize: 17, marginBottom: 8 }}>{selectedEvent.title}</h3>
            <div style={{ fontSize: 13, color: 'var(--slate)', lineHeight: 1.6 }}>
              <div><strong>Dates:</strong> {selectedEvent.date || selectedEvent.startDate} {selectedEvent.endDate ? `to ${selectedEvent.endDate}` : ''}</div>
              <div><strong>Status:</strong> {selectedEvent.status}</div>
            </div>
            <button className="btn primary" onClick={() => setSelectedEvent(null)} style={{ marginTop: 18, width: '100%' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </Layout>
  )
}
