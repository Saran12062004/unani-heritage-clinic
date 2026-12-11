import { useMemo, useState } from 'react'
import { CLINIC } from '../data/clinic'
import { STATUSES, createBooking, deleteBooking, loadBookings, updateBooking } from '../data/bookings'

const UNLOCK_KEY = 'nmc_dash_unlocked'

const SAMPLE = [
  { name: 'Demo patient 1', phone: '9800000001', age: '45', gender: 'Male', area: 'Joints', concerns: ['Back pain'], date: 'Mon, 14 Dec', slot: '10:00 AM', notes: 'Sample booking' },
  { name: 'Demo patient 2', phone: '9800000002', age: '29', gender: 'Female', area: 'Stomach & Gut', concerns: ['Acidity and heartburn'], date: 'Tue, 15 Dec', slot: '5:00 PM', notes: 'Sample booking' },
]

function csvEscape(v) {
  const s = String(v ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function exportCsv(rows) {
  const head = ['Token', 'Booked on', 'Name', 'Phone', 'Age', 'Gender', 'Area', 'Concerns', 'Preferred day', 'Preferred time', 'Status', 'Notes']
  const lines = rows.map((b) => [
    b.token, b.createdAt, b.name, b.phone, b.age, b.gender, b.area, (b.concerns || []).join('; '), b.date, b.slot, b.status, b.notes,
  ].map(csvEscape).join(','))
  const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'nature-medicure-bookings.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function Dashboard() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(UNLOCK_KEY) === '1')
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [bookings, setBookings] = useState(loadBookings)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')

  const refresh = () => setBookings(loadBookings())

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bookings.filter((b) => {
      if (filter !== 'All' && b.status !== filter) return false
      if (!q) return true
      return [b.token, b.name, b.phone].some((v) => String(v || '').toLowerCase().includes(q))
    })
  }, [bookings, query, filter])

  const counts = useMemo(() => {
    const c = { total: bookings.length }
    for (const s of STATUSES) c[s] = bookings.filter((b) => b.status === s).length
    return c
  }, [bookings])

  if (!unlocked) {
    return (
      <div className="dash-gate">
        <form
          className="dash-card"
          onSubmit={(e) => {
            e.preventDefault()
            if (pin === CLINIC.adminPin) {
              sessionStorage.setItem(UNLOCK_KEY, '1')
              setUnlocked(true)
            } else {
              setPinError('Wrong PIN.')
            }
          }}
        >
          <div className="eyebrow">Staff dashboard</div>
          <h3>Enter PIN</h3>
          <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          {pinError && <p className="error">{pinError}</p>}
          <button className="btn gold full" type="submit">Open dashboard</button>
          <a className="link-back" href="#top">Back to website</a>
        </form>
      </div>
    )
  }

  const setStatus = (token, status) => {
    updateBooking(token, { status })
    refresh()
  }
  const setNotes = (token, notes) => {
    updateBooking(token, { notes })
    refresh()
  }
  const remove = (token) => {
    if (!window.confirm(`Delete booking ${token}? This cannot be undone.`)) return
    deleteBooking(token)
    refresh()
  }
  const addSamples = () => {
    SAMPLE.forEach((s) => createBooking(s))
    refresh()
  }

  return (
    <div className="dash">
      <header className="dash-top">
        <div>
          <div className="eyebrow">Staff dashboard · demo</div>
          <h2>Bookings</h2>
          <p className="muted small">Stored in this browser only. Use a real backend before going live.</p>
        </div>
        <div className="dash-actions">
          <button className="btn ghost small" onClick={addSamples}>Add sample bookings</button>
          <button className="btn gold small" onClick={() => exportCsv(visible)} disabled={visible.length === 0}>Export CSV</button>
          <a className="btn ghost small" href="#top">Website</a>
        </div>
      </header>

      <section className="dash-stats">
        <div><b>{counts.total}</b><span>Total</span></div>
        <div><b>{counts.New}</b><span>New</span></div>
        <div><b>{counts.Confirmed}</b><span>Confirmed</span></div>
        <div><b>{counts['In treatment']}</b><span>In treatment</span></div>
        <div><b>{counts.Completed}</b><span>Completed</span></div>
      </section>

      <div className="dash-tools">
        <input placeholder="Search token, name or phone" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {visible.length === 0 && <p className="muted">No bookings yet. Bookings made on the website show here in this browser.</p>}

      <div className="dash-list">
        {visible.map((b) => {
          const digits = String(b.phone || '').replace(/\D/g, '')
          return (
            <article className="dash-item" key={b.token}>
              <div className="dash-head">
                <div>
                  <span className="token">{b.token}</span>
                  <h3>{b.name}</h3>
                  <p className="muted small">
                    {[b.age && `${b.age} yrs`, b.gender, b.area].filter(Boolean).join(' · ')} · booked {new Date(b.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <select value={b.status} onChange={(e) => setStatus(b.token, e.target.value)} aria-label="Status">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <p className="small">
                <b>Slot:</b> {b.date} · {b.slot} &nbsp; <b>Phone:</b> <a href={`tel:+91${digits}`}>{b.phone}</a> &nbsp;
                <a href={`https://wa.me/91${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </p>
              <p className="small"><b>Concerns:</b> {(b.concerns || []).join('; ')}</p>
              <label className="small">
                Treatment notes
                <textarea
                  rows="2"
                  defaultValue={b.notes}
                  onBlur={(e) => e.target.value !== b.notes && setNotes(b.token, e.target.value)}
                />
              </label>
              <div className="dash-foot">
                <button className="link danger" onClick={() => remove(b.token)}>Delete</button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
