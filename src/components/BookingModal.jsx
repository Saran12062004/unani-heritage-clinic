import { useEffect, useMemo, useState } from 'react'
import { CLINIC } from '../data/clinic'
import { createBooking } from '../data/bookings'

const EMPTY = { name: '', phone: '', age: '', gender: '', notes: '' }
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Next N days the doctor is open, skipping closed weekdays and closed dates.
function availableDays(slots) {
  const out = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let i = 0; out.length < slots.daysAhead && i < 60; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const iso = isoDate(d)
    if (!slots.openDays.includes(d.getDay())) continue
    if (slots.closedDates.includes(iso)) continue
    out.push({ iso, label: `${WEEKDAY[d.getDay()]}, ${d.getDate()} ${MONTH[d.getMonth()]}` })
  }
  return out
}

export default function BookingModal({ open, onClose, concerns, regionLabel }) {
  const [form, setForm] = useState(EMPTY)
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null) // { record, message } after a successful request
  const days = useMemo(() => availableDays(CLINIC.slots), [])

  useEffect(() => {
    if (!open) return
    setDone(null)
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const pickDate = (iso) => {
    setDate(iso)
    setSlot('')
  }
  const dayLabel = days.find((d) => d.iso === date)?.label

  const validate = () => {
    const err = {}
    if (form.name.trim().length < 2) err.name = 'Please enter your name.'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s|-/g, ''))) err.phone = 'Enter a valid 10-digit mobile number.'
    if (concerns.length === 0) err.concerns = 'Select at least one concern on the body map or list.'
    if (!date) err.date = 'Pick a date.'
    if (date && !slot) err.slot = 'Pick a time slot.'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const submit = (e) => {
    e.preventDefault()
    if (!validate()) return
    if (!CLINIC.whatsapp) {
      setErrors({ general: 'Online booking is not switched on yet. Please call the clinic directly.' })
      return
    }
    const record = createBooking({
      name: form.name.trim(),
      phone: form.phone.replace(/\s|-/g, ''),
      age: form.age.trim(),
      gender: form.gender,
      area: regionLabel || '',
      concerns: [...concerns],
      date: dayLabel,
      slot,
      notes: form.notes.trim(),
    })
    const lines = [
      `Booking token: ${record.token}`,
      `Hello ${CLINIC.name}, I would like to book a consultation.`,
      '',
      `Name: ${record.name}`,
      `Phone: ${record.phone}`,
      record.age && `Age: ${record.age}`,
      record.gender && `Gender: ${record.gender}`,
      record.area && `Area: ${record.area}`,
      `Concerns: ${record.concerns.join('; ')}`,
      `Preferred slot: ${record.date}, ${record.slot}`,
      record.notes && `Notes: ${record.notes}`,
      '',
      'Please confirm the slot.',
    ].filter(Boolean)
    const message = lines.join('\n')
    const url = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setDone({ record, message })
  }

  if (done) {
    const again = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(done.message)}`
    return (
      <div className="modal-backdrop" onMouseDown={onClose} role="presentation">
        <div className="modal confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
          <div className="eyebrow">Request sent on WhatsApp</div>
          <h3 id="confirm-title">Your booking token</h3>
          <div className="token-box" aria-live="polite">{done.record.token}</div>
          <p className="small">
            Preferred slot: <b>{done.record.date}, {done.record.slot}</b>
          </p>
          <p className="muted small">
            Keep this token. Show it when you visit. The clinic confirms your slot on WhatsApp. If WhatsApp did not open, use the button below.
          </p>
          <div className="modal-actions">
            <a className="btn ghost" href={again} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a>
            <button className="btn gold" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <div className="eyebrow">Book a consultation</div>
        <h3 id="booking-title">Choose a day and time</h3>
        <p className="muted small">
          Your request goes to the clinic on WhatsApp. The clinic confirms your slot there. This is a booking request, not a diagnosis.
        </p>

        <div className="chips">
          {concerns.length === 0 ? <span className="muted small">No concern selected yet.</span> : concerns.map((c) => <span className="chip" key={c}>{c}</span>)}
        </div>
        {errors.concerns && <p className="error">{errors.concerns}</p>}

        <form onSubmit={submit} noValidate>
          <div className="slot-label">1. Pick a day</div>
          <div className="day-grid" role="radiogroup" aria-label="Day">
            {days.map((d) => (
              <button
                type="button"
                key={d.iso}
                role="radio"
                aria-checked={date === d.iso}
                className={`day ${date === d.iso ? 'on' : ''}`}
                onClick={() => pickDate(d.iso)}
              >
                {d.label}
              </button>
            ))}
          </div>
          {errors.date && <span className="error">{errors.date}</span>}

          <div className="slot-label">2. Pick a time</div>
          {!date && <p className="muted small">Choose a day first.</p>}
          {date && (
            <div className="slot-grid" role="radiogroup" aria-label="Time">
              {CLINIC.slots.times.map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={slot === t}
                  className={`slot ${slot === t ? 'on' : ''}`}
                  onClick={() => setSlot(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          {errors.slot && <span className="error">{errors.slot}</span>}

          <div className="slot-label">3. Your details</div>
          <div className="grid2">
            <label>
              Full name *
              <input value={form.name} onChange={set('name')} autoComplete="name" />
              {errors.name && <span className="error">{errors.name}</span>}
            </label>
            <label>
              Mobile / WhatsApp *
              <input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="10-digit number" />
              {errors.phone && <span className="error">{errors.phone}</span>}
            </label>
            <label>
              Age
              <input value={form.age} onChange={set('age')} inputMode="numeric" />
            </label>
            <label>
              Gender
              <select value={form.gender} onChange={set('gender')}>
                <option value="">Select</option>
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </label>
          </div>
          <label>
            Anything else we should know?
            <textarea rows="3" value={form.notes} onChange={set('notes')} placeholder="Duration of symptoms, past treatment, current medicines" />
          </label>
          <p className="small muted">
            In an emergency (chest pain, breathlessness, heavy bleeding, sudden weakness or confusion), call 108 or 112 now.
          </p>
          {errors.general && <p className="error">{errors.general}</p>}
          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn gold">Send request on WhatsApp</button>
          </div>
        </form>
      </div>
    </div>
  )
}
