import { useCallback, useMemo, useState } from 'react'
import BodyMap from './components/BodyMap'
import BookingModal from './components/BookingModal'
import { CATEGORIES, REGIONS, conditionsFor } from './data/regions'
import { CLINIC } from './data/clinic'

// Until the WhatsApp number is confirmed, WhatsApp links fall back to the contact section.
const whatsappLink = CLINIC.whatsapp
  ? `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(
      `Hello ${CLINIC.name}, I would like to know about a consultation.`,
    )}`
  : '#visit'

export default function App() {
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [hoverLabel, setHoverLabel] = useState(null)

  const region = REGIONS.find((r) => r.id === selected)
  const groups = useMemo(() => conditionsFor(selected), [selected])

  const pick = useCallback((id) => {
    setSelected((prev) => {
      if (prev !== id) setChecked([])
      return id
    })
  }, [])

  const toggle = (item) =>
    setChecked((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))

  const openBooking = () => setModalOpen(true)
  const closeBooking = useCallback(() => setModalOpen(false), [])

  return (
    <>
      <header className="site-header">
        <div className="wrap nav">
          <a className="brand" href="#top">
            <span className="mark" aria-hidden="true">UH</span>
            <span>
              <strong>UNANI HERITAGE</strong>
              <small>{CLINIC.tagline}</small>
            </span>
          </a>
          <nav aria-label="Main">
            <a href="#body-map">Find your concern</a>
            <a href="#legacy">Our legacy</a>
            <a href="#conditions">Conditions</a>
            <a href="#visit">Visit</a>
          </nav>
          <button className="btn gold small" onClick={openBooking}>Book consultation</button>
        </div>
      </header>

      <main id="top">
        <section className="hero" id="body-map">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">Unani consultation · Pernambut, Tamil Nadu</div>
              <h1>Where does it hurt?<br /><span>Tap it. We'll take it from there.</span></h1>
              <p className="lead">
                Find the part of the body that is bothering you on the figure, tick the concerns that match, and send a
                consultation request to {CLINIC.doctor} in a few taps.
              </p>
              <div className="hero-actions">
                <button className="btn gold" onClick={openBooking}>Book a consultation</button>
                <a className="btn ghost dark" href={whatsappLink} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
              </div>
              <ol className="steps">
                <li><b>1</b> Tap a glowing point</li>
                <li><b>2</b> Pick your concerns</li>
                <li><b>3</b> Send your request</li>
              </ol>
            </div>

            <div className="hero-figure">
              <BodyMap selected={selected} onSelect={pick} onHoverChange={setHoverLabel} />
              <div className="panel" aria-live="polite">
                {!region && (
                  <p className="muted">
                    {hoverLabel ? `Click to see concerns for ${REGIONS.find((r) => r.id === hoverLabel)?.label}.` : 'Select a body area above or choose one below to see related concerns.'}
                  </p>
                )}
                {region && (
                  <>
                    <div className="panel-head">
                      <div>
                        <div className="eyebrow">Selected area</div>
                        <h3>{region.label}</h3>
                      </div>
                      <button className="link" onClick={() => { setSelected(null); setChecked([]) }}>Clear</button>
                    </div>
                    {groups.map((g) => (
                      <fieldset key={g.id}>
                        <legend>{g.title}</legend>
                        {g.items.map((item) => (
                          <label className="check" key={item}>
                            <input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} />
                            <span>{item}</span>
                          </label>
                        ))}
                      </fieldset>
                    ))}
                    <button className="btn gold full" disabled={checked.length === 0} onClick={openBooking}>
                      {checked.length ? `Continue with ${checked.length} concern${checked.length > 1 ? 's' : ''}` : 'Tick a concern to continue'}
                    </button>
                  </>
                )}
              </div>
              <div className="area-buttons" role="group" aria-label="Choose a body area">
                {REGIONS.map((r) => (
                  <button key={r.id} className={r.id === selected ? 'on' : ''} onClick={() => pick(r.id)}>{r.label}</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="legacy" className="story">
          <div className="wrap story-grid">
            <div>
              <div className="eyebrow">Our legacy · Three generations</div>
              <h2>Knowledge that is carried forward with care.</h2>
              <p className="lead">
                Some knowledge is too valuable to be lost with time. Our family's Unani heritage began with the late
                <b> Dr. Hakeem Mubarak Ali of Pernambut</b>, whose clinical experience and traditional formulations form
                the foundation of this practice.
              </p>
              <p>
                He passed his knowledge to his son, <b>Dr. Hakeem Noorul Ameen</b>, who continued the tradition. Today,
                <b> {CLINIC.doctor}</b>, carries it forward with consultation, documentation and a commitment to patient safety.
              </p>
            </div>
            <div className="generations">
              <div className="tile"><span className="tag">First generation</span><h3>Late Dr. Hakeem Mubarak Ali</h3><p>Pernambut · the family knowledge and formulation legacy.</p></div>
              <div className="tile"><span className="tag">Second generation</span><h3>Dr. Hakeem Noorul Ameen</h3><p>Preserving and carrying forward the knowledge passed through the family.</p></div>
              <div className="tile"><span className="tag">Third generation</span><h3>{CLINIC.doctor}</h3><p>Consultation, documentation and bringing the heritage to a new generation.</p></div>
            </div>
          </div>
        </section>

        <section className="cream" id="approach">
          <div className="wrap">
            <div className="eyebrow">How we work</div>
            <h2>Preserve. Understand. Treat with care.</h2>
            <div className="pillars">
              <div className="tile"><span className="tag">01 · Assess</span><h3>Listen first</h3><p>Every consultation starts with your history, symptoms and what you have tried so far.</p></div>
              <div className="tile"><span className="tag">02 · Explain</span><h3>Clear information</h3><p>We explain what we think is going on, what the options are, and what to watch for.</p></div>
              <div className="tile"><span className="tag">03 · Treat</span><h3>Personal plan</h3><p>Treatment is not one-size-fits-all. Dosage and advice are tailored to you.</p></div>
              <div className="tile"><span className="tag">04 · Follow up</span><h3>Keep in touch</h3><p>Follow-up and lifestyle guidance support recovery, alongside any necessary tests.</p></div>
            </div>
          </div>
        </section>

        <section id="conditions">
          <div className="wrap">
            <div className="eyebrow">Conditions we consult for</div>
            <h2>Find the area on the map, or browse by concern.</h2>
            <div className="cond-grid">
              {CATEGORIES.map((c) => (
                <div className="tile cond" key={c.id}>
                  <h3>{c.title}</h3>
                  <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cream" id="public">
          <div className="wrap">
            <div className="eyebrow">Good to know</div>
            <h2>Understanding Unani, beyond the myths.</h2>
            <div className="myths">
              <div className="tile"><span className="tag">Myth / fact</span><h3>Unani is more than home remedies.</h3><p>It is an established system of medicine involving clinical consultation and treatment approaches.</p></div>
              <div className="tile"><span className="tag">Safety</span><h3>Natural does not always mean risk-free.</h3><p>Traditional medicines can have side effects and interactions. Dosage and medical supervision matter.</p></div>
              <div className="tile"><span className="tag">Timely care</span><h3>Do not delay necessary medical care.</h3><p>Seek timely investigations and emergency care when needed. Do not stop prescribed medicines without advice.</p></div>
              <div className="tile"><span className="tag">Quality</span><h3>Quality matters.</h3><p>Choose medicines from reliable, appropriately licensed manufacturers and follow professional advice.</p></div>
            </div>
          </div>
        </section>

        <section id="visit" className="visit">
          <div className="wrap visit-grid">
            <div>
              <div className="eyebrow">Visit & contact</div>
              <h2>Book a consultation.</h2>
              <p className="lead">Send your request in a few minutes, or message us directly on WhatsApp.</p>
              <div className="hero-actions">
                <button className="btn gold" onClick={openBooking}>Book a consultation</button>
                <a className="btn ghost dark" href={whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
              </div>
            </div>
            <div className="contact-card">
              <h3>{CLINIC.doctor}</h3>
              <p className="muted">{CLINIC.doctorRole}</p>
              <dl>
                <dt>Location</dt><dd>{CLINIC.location}</dd>
                <dt>Phone / WhatsApp</dt><dd>{CLINIC.phoneDisplay ? <a href={`tel:+${CLINIC.whatsapp}`}>{CLINIC.phoneDisplay}</a> : 'To be added'}</dd>
                <dt>Email</dt><dd>{CLINIC.email ? <a href={`mailto:${CLINIC.email}`}>{CLINIC.email}</a> : 'To be added'}</dd>
                <dt>Timings</dt><dd>{CLINIC.hours ?? 'Please call or WhatsApp to confirm timings.'}</dd>
              </dl>
            </div>
          </div>
        </section>

        <section className="disclaimer">
          <div className="wrap">
            <p>
              This website is for general information and to help you request a consultation. It does not replace an
              individual medical examination, diagnosis or emergency care. For chest pain, breathlessness, heavy bleeding,
              sudden weakness or confusion, call 108 or 112 immediately.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <div className="brand">
            <span className="mark" aria-hidden="true">UH</span>
            <span><strong>UNANI HERITAGE</strong><small>{CLINIC.tagline}</small></span>
          </div>
          <p>A family-rooted practice preserving traditional Unani knowledge for responsible modern care.</p>
        </div>
      </footer>

      <BookingModal
        open={modalOpen}
        onClose={closeBooking}
        concerns={checked}
        regionLabel={region?.label}
      />
    </>
  )
}
