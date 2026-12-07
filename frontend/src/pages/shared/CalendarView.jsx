import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import Modal from "../../components/Modal.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { calendarService, extractErrorMessage } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function CalendarView() {
  const toast = useToast();
  const [cursor, setCursor] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    setLoading(true);
    calendarService
      .getEvents(monthKey(cursor))
      .then((res) => setEvents(res.data || []))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load calendar events")))
      .finally(() => setLoading(false));
  }, [cursor]);

  const { weeks, monthLabel } = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = firstDay.getDay();

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);

    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

    return {
      weeks: rows,
      monthLabel: firstDay.toLocaleDateString(undefined, { month: "long", year: "numeric" })
    };
  }, [cursor]);

  function eventsForDay(day) {
    if (!day) return [];
    const y = day.getFullYear();
    const m = String(day.getMonth() + 1).padStart(2, "0");
    const d = String(day.getDate()).padStart(2, "0");
    const dayStr = `${y}-${m}-${d}`;
    return events.filter((ev) => {
      const eventDate = ev.date || ev.startDate;
      if (ev.type === "deadline") return eventDate === dayStr;
      const end = ev.endDate || eventDate;
      return dayStr >= eventDate && dayStr <= end;
    });
  }

  const today = new Date();

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Schedule &amp; Milestones</span>
          <h1 className="page-title">Team Calendar</h1>
          <p className="page-subtitle">
            View approved/pending leaves and task deadlines across the selected month.
          </p>
        </div>

        <div style={{ display: "flex", gap: 14, alignItems: "center", fontSize: 12.5 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--success)" }} />
            Leave / Out of Office
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--brand-primary)" }} />
            Task Deadline
          </span>
        </div>
      </div>

      <div className="saas-card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn sm"
              onClick={() => setCursor((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1))}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button type="button" className="btn sm" onClick={() => setCursor(new Date())}>
              Today
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() => setCursor((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1))}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>

          <h2 style={{ fontSize: 18 }}>{monthLabel}</h2>

          <span className="status-badge neutral">
            {events.length} event{events.length !== 1 ? "s" : ""} this month
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--text-muted)" }}>
            Loading schedule…
          </div>
        ) : (
          <>
            <div className="calendar-grid" style={{ marginBottom: 6 }}>
              {DOW.map((d) => (
                <div key={d} className="calendar-dow">
                  {d}
                </div>
              ))}
            </div>

            {weeks.map((week, wi) => (
              <div className="calendar-grid" key={wi} style={{ marginBottom: 6 }}>
                {week.map((day, di) => {
                  const dayEvents = eventsForDay(day);
                  const isToday = day && isSameDay(day, today);
                  return (
                    <div
                      key={di}
                      className={`calendar-cell ${!day ? "empty" : ""} ${isToday ? "today" : ""}`}
                    >
                      {day && (
                        <>
                          <div
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: 11.5,
                              fontWeight: isToday ? 700 : 500,
                              color: isToday ? "var(--brand-primary)" : "var(--text-muted)"
                            }}
                          >
                            {day.getDate()}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 3, overflowY: "auto", maxHeight: 74 }}>
                            {dayEvents.map((ev, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className={`calendar-event-pill ${ev.type === "leave" ? "leave" : "deadline"}`}
                                onClick={() => setSelectedEvent(ev)}
                                title={ev.title}
                              >
                                {ev.title}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </>
        )}
      </div>

      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.type === "leave" ? "Leave Schedule Event" : "Task Deadline Event"}
        maxWidth={440}
        footer={
          <button type="button" className="btn primary" onClick={() => setSelectedEvent(null)}>
            Close
          </button>
        }
      >
        {selectedEvent && (
          <div>
            <div style={{ marginBottom: 12 }}>
              <StatusBadge status={selectedEvent.status} />
            </div>
            <h3 style={{ fontSize: 17, marginBottom: 10 }}>{selectedEvent.title}</h3>
            <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.7 }}>
              <div>
                <strong>Date:</strong> {selectedEvent.date || selectedEvent.startDate}
                {selectedEvent.endDate ? ` to ${selectedEvent.endDate}` : ""}
              </div>
              <div>
                <strong>Status:</strong> {selectedEvent.status}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
