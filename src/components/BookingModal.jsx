import { useEffect, useState } from 'react'
import { CLINIC } from '../data/clinic'

const EMPTY = { name: '', phone: '', age: '', gender: '', date: '', time: '', notes: '' }
const TIMES = ['Morning (9 AM – 12 PM)', 'Afternoon (12 PM – 4 PM)', 'Evening (4 PM – 8 PM)']

export default function BookingModal({ open, onClose, concerns, regionLabel }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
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

  const validate = () => {
    const err = {}
    if (form.name.trim().length < 2) err.name = 'Please enter your name.'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s|-/g, ''))) err.phone = 'Enter a valid 10-digit mobile number.'
    if (concerns.length === 0) err.concerns = 'Select at least one concern on the body map or list.'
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
    const lines = [
      `Hello ${CLINIC.name}, I would like to book a consultation.`,
      '',
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.age && `Age: ${form.age}`,
      form.gender && `Gender: ${form.gender}`,
      regionLabel && `Area: ${regionLabel}`,
      `Concerns: ${concerns.join('; ')}`,
      form.date && `Preferred date: ${form.date}`,
      form.time && `Preferred time: ${form.time}`,
      form.notes.trim() && `Notes: ${form.notes.trim()}`,
    ].filter(Boolean)
    const url = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank', 'noopener,noreferrer')
    onClose()
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <div className="eyebrow">Book a consultation</div>
        <h3 id="booking-title">Tell us a little about you</h3>
        <p className="muted small">
          Your request is sent to {CLINIC.doctor} on WhatsApp. This is a booking request, not a diagnosis.
        </p>

        <div className="chips">
          {concerns.length === 0 ? <span className="muted small">No concern selected yet.</span> : concerns.map((c) => <span className="chip" key={c}>{c}</span>)}
        </div>
        {errors.concerns && <p className="error">{errors.concerns}</p>}

        <form onSubmit={submit} noValidate>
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
            <label>
              Preferred date
              <input type="date" value={form.date} onChange={set('date')} min={new Date().toISOString().slice(0, 10)} />
            </label>
            <label>
              Preferred time
              <select value={form.time} onChange={set('time')}>
                <option value="">Any time</option>
                {TIMES.map((t) => <option key={t}>{t}</option>)}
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
