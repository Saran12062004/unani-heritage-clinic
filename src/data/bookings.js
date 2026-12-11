// Demo booking store. Bookings live in this browser's localStorage only.
// For real use across devices, replace these functions with a backend (for example Firebase or Google Sheets).
const KEY = 'nmc_bookings'
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I to avoid confusion when read aloud

export const STATUSES = ['New', 'Confirmed', 'In treatment', 'Completed', 'Cancelled']

export function makeToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  let s = ''
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length]
  return `NMC-${s.slice(0, 3)}-${s.slice(3)}`
}

export function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function createBooking(details) {
  const record = {
    token: makeToken(),
    createdAt: new Date().toISOString(),
    status: 'New',
    notes: '',
    ...details,
  }
  save([record, ...loadBookings()])
  return record
}

export function updateBooking(token, patch) {
  save(loadBookings().map((b) => (b.token === token ? { ...b, ...patch } : b)))
}

export function deleteBooking(token) {
  save(loadBookings().filter((b) => b.token !== token))
}
