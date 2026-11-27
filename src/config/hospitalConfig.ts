/**
 * Central editable hospital configuration.
 * Replace these placeholder details with your clinic or hospital's live information before deployment.
 */
export const HOSPITAL_CONFIG = {
  name: "St. Jude's Multi-Speciality Hospital",
  shortName: "St. Jude's Hospital",
  tagline: 'Compassionate Clinical Excellence',
  accreditation: 'NABH & ISO 9001:2015 Accredited Care Standards (Placeholder)',
  address: {
    line1: '420 Meridian Medical Parkway',
    line2: 'Healthcare District, Suite 100',
    city: 'Brookfield',
    postalCode: '53005',
    country: 'United States',
    full: '420 Meridian Medical Parkway, Healthcare District, Brookfield, 53005',
  },
  coordinates: {
    lat: 43.0606,
    lng: -88.1065,
  },
  contact: {
    emergencyPhoneDisplay: '+1 (800) 555-0199',
    emergencyPhoneHref: 'tel:+18005550199',
    mainPhoneDisplay: '+1 (262) 555-0140',
    mainPhoneHref: 'tel:+12625550140',
    email: 'care@stjudeshealth-example.org',
    appointmentsEmail: 'appointments@stjudeshealth-example.org',
    whatsappNumber: '[WHATSAPP_NUMBER]',
  },
  hours: {
    emergency: '24 Hours · 7 Days a Week',
    opd: 'Mon – Sat: 8:00 AM – 8:00 PM',
    sunday: 'Sun: 9:00 AM – 2:00 PM (Urgent OPD)',
    diagnostics: 'Daily: 6:30 AM – 9:00 PM',
  },
  social: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    youtube: 'https://youtube.com',
  },
  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=43.0606,-88.1065',
} as const;
