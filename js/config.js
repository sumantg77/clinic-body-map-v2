// ============================================================
// config.js  -  EDIT THIS FILE to set up a new clinic.
// Every page reads these values, so nothing else needs changing.
// ============================================================

const CLINIC = {
  name: "Sunrise Family Clinic",
  tagline: "Care for the whole family, close to home.",
  city: "Karad",
  address: "Main Road, Karad, Maharashtra",
  phone: "+91 90116 11820",
  whatsapp: "919011611820",          // country code first, digits only
  email: "sumantjadhav.077@gmail.com",
  emergencyNumber: "112",
  mapLink: "https://maps.google.com/?q=Karad",

  timings: [
    { days: "Mon - Sat", hours: "9:00 am - 1:00 pm, 5:00 pm - 9:00 pm" },
    { days: "Sunday",    hours: "Emergencies only" }
  ],

  doctors: [
    { name: "Dr. A. Patil",    role: "General Medicine", photo: "images/doctor1.jpg", about: "Family physician with 12 years of experience." },
    { name: "Dr. S. Kulkarni", role: "Pediatrics",       photo: "images/doctor2.jpg", about: "Child health, vaccinations and growth care." }
  ],

  highlights: [
    { title: "Our doctors",  text: "Experienced doctors who listen first." },
    { title: "Timings",      text: "Open six days a week, morning and evening." },
    { title: "What we treat", text: "Fever, infections, diabetes and BP care, child health, minor injuries." },
    { title: "Find us",      text: "On the main road with parking, lab and pharmacy on site." }
  ]
};
