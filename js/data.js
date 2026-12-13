// ============================================================
// data.js - body areas and the conditions/services under each.
// To add a built-in condition, add a line to the right area.
// urgent: true shows an emergency warning for that item.
// ============================================================

const REGIONS = {
  head: {
    label: "Head",
    items: [
      { spec: "Neurology", name: "Migraine" },
      { spec: "Neurology", name: "Dizziness or vertigo" },
      { spec: "ENT",       name: "Sinusitis" },
      { spec: "ENT",       name: "Ear pain or infection" },
      { spec: "Dental",    name: "Toothache" },
      { spec: "Eye",       name: "Blurred vision" }
    ]
  },
  chest: {
    label: "Chest",
    items: [
      { spec: "Respiratory", name: "Cough or cold" },
      { spec: "Respiratory", name: "Asthma or wheezing" },
      { spec: "Cardiology",  name: "Chest discomfort", urgent: true },
      { spec: "Cardiology",  name: "Palpitations" }
    ]
  },
  abdomen: {
    label: "Abdomen",
    items: [
      { spec: "Digestive", name: "Acidity or gas" },
      { spec: "Digestive", name: "Stomach pain" },
      { spec: "Digestive", name: "Loose motions" },
      { spec: "Metabolic", name: "Diabetes check" }
    ]
  },
  arms: {
    label: "Arms",
    items: [
      { spec: "Orthopedics", name: "Joint pain" },
      { spec: "Orthopedics", name: "Fracture or sprain" },
      { spec: "Skin",        name: "Rash or itching" }
    ]
  },
  legs: {
    label: "Legs",
    items: [
      { spec: "Orthopedics", name: "Knee pain" },
      { spec: "Orthopedics", name: "Sprain or injury" },
      { spec: "Vascular",    name: "Swelling or varicose veins" },
      { spec: "Skin",        name: "Wound care" }
    ]
  }
};

// Doctor-added conditions are kept in this browser for now.
// Later we will move them to Firebase so every patient sees them.
const Custom = {
  all() {
    try { return JSON.parse(localStorage.getItem("clinic_custom") || "{}"); }
    catch (e) { return {}; }
  },
  add(region, spec, name) {
    const data = this.all();
    (data[region] = data[region] || []).push({ spec: spec || "Other", name: name });
    try { localStorage.setItem("clinic_custom", JSON.stringify(data)); } catch (e) {}
  }
};

// Built-in plus doctor-added items for one area
function getItems(region) {
  const extra = Custom.all()[region] || [];
  return REGIONS[region].items.concat(extra);
}
