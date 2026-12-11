// Central place for clinic details. Verify every value before launch.
export const CLINIC = {
  name: 'Nature Medi-Cure',
  tagline: 'Tradition · Knowledge · Tomorrow',
  doctor: 'Dr. H. Waseem Aathir, B.U.M.S.',
  doctorRole: 'Unani Physician',
  location: 'Pernambut, Tamil Nadu',
  // Country code + number, digits only, used for the WhatsApp link.  VERIFY.
  whatsapp: '919786367015',
  phoneDisplay: '+91 97863 67015', // VERIFY
  email: null,
  // null = not confirmed yet; the site then asks visitors to call / WhatsApp for timings.
  hours: null,
  // PIN for the staff dashboard (#/dashboard). Demo only: client-side PINs are not real security.
  adminPin: '1234',
  // Booking slots. PLACEHOLDER until the doctor confirms the real timings.
  // Days use JS weekday numbers: 0 = Sunday ... 6 = Saturday.
  slots: {
    openDays: [1, 2, 3, 4, 5, 6],
    times: ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM'],
    // Dates (YYYY-MM-DD) the doctor is not available, e.g. holidays.
    closedDates: [],
    daysAhead: 14,
  },
}
