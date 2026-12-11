# Unani Heritage — clinic website

React + Vite site with an interactive 3D body map (React Three Fiber). Visitors tap a glowing point on the figure, tick the matching concerns, and send a consultation request via WhatsApp.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build      # output in dist/
npm run preview    # check the production build
```

## Before going live — check these

All clinic details live in `src/data/clinic.js`. Values set to `null` are not confirmed yet:

- WhatsApp number (`whatsapp`) — online booking stays off until this is set.
- Phone (`phoneDisplay`) and email (`email`) — show "To be added" until set.
- Clinic timings (`hours`).
- Doctor's name spelling (`Dr. H. Waseem Aathir, B.U.M.S.`) — confirm against the registration certificate.
- Logo: none supplied yet, so the header uses a "UH" monogram. Replace with the real logo in `public/` when available.
- Medical wording: the site describes consultation requests, not cures. Have the doctor review all condition text.
- Domain and hosting.

## Structure

- `src/components/BodyMap.jsx` — 3D figure, clickable regions and pulsing hotspots.
- `src/components/BookingModal.jsx` — booking form; builds a WhatsApp message.
- `src/data/regions.js` — body regions and the condition categories they map to.
- `src/data/clinic.js` — clinic and doctor details.
