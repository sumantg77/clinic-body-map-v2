// ============================================================
// data.js - conditions for every body area.
// Row format: [specialty, name, flags]   flags: u = urgent,
// F = women only, M = men only.
// ============================================================
const LABELS = {
  head:"Head", eyes:"Eyes", ears:"Ears", mouth:"Mouth & teeth", neck:"Neck & throat",
  shoulders:"Shoulders", chest:"Chest", abdomen:"Abdomen", pelvis:"Pelvic area",
  hips:"Hips & buttocks", upperback:"Upper back", lowerback:"Lower back",
  arms:"Arms", hands:"Hands & wrists", thighs:"Thighs", knees:"Knees",
  legs:"Lower legs", feet:"Feet & ankles"
};
const ROWS = {
  head:[["Neurology","Headache or migraine"],["Neurology","Dizziness or vertigo"],["Neurology","Memory problems"],["Mental health","Stress or anxiety"],["Mental health","Poor sleep"],["Skin","Hair fall or scalp problems"],["Skin","Acne"]],
  eyes:[["Eye","Blurred vision"],["Eye","Red or watery eyes"],["Eye","Eye pain"],["Eye","Spectacles check"]],
  ears:[["ENT","Ear pain or infection"],["ENT","Hearing loss"],["ENT","Ringing in ears"],["ENT","Ear wax"]],
  mouth:[["Dental","Toothache"],["Dental","Bleeding gums"],["Dental","Cleaning or cavity check"],["ENT","Mouth ulcers"]],
  neck:[["ENT","Sore throat"],["ENT","Swollen glands"],["Thyroid","Thyroid check"],["Orthopedics","Neck pain or stiffness"]],
  shoulders:[["Orthopedics","Shoulder pain"],["Orthopedics","Stiff or frozen shoulder"],["Orthopedics","Injury"]],
  chest:[["Respiratory","Cough or cold"],["Respiratory","Asthma or wheezing"],["Cardiology","Chest discomfort","u"],["Cardiology","Palpitations"],["Cardiology","Blood pressure check"],["Women's health","Breast lump or pain","F"]],
  abdomen:[["Digestive","Acidity or gas"],["Digestive","Stomach pain"],["Digestive","Loose motions"],["Digestive","Constipation"],["Metabolic","Diabetes check"],["Women's health","Period problems","F"]],
  pelvis:[["Urology","Burning urine"],["Urology","Prostate problems","M"],["Women's health","Pregnancy check-up","F"],["Women's health","White discharge or infection","F"],["General surgery","Hernia or swelling"]],
  hips:[["Orthopedics","Hip pain"],["Digestive","Piles"],["Skin","Boils or sores"]],
  upperback:[["Orthopedics","Upper back pain"],["Orthopedics","Posture problems"]],
  lowerback:[["Orthopedics","Lower back pain"],["Orthopedics","Sciatica"],["Urology","Kidney stone pain"]],
  arms:[["Orthopedics","Arm pain"],["Orthopedics","Fracture or sprain"],["Neurology","Numbness or tingling"],["Skin","Rash or itching"]],
  hands:[["Orthopedics","Wrist pain"],["Orthopedics","Hand or finger injury"],["Orthopedics","Arthritis in hands"],["Skin","Allergy or eczema"]],
  thighs:[["Orthopedics","Thigh muscle pain"],["Orthopedics","Hip or thigh injury"]],
  knees:[["Orthopedics","Knee pain"],["Orthopedics","Ligament injury"],["Orthopedics","Arthritis"]],
  legs:[["Vascular","Varicose veins"],["Vascular","Swelling in legs"],["Orthopedics","Calf or shin pain"],["Orthopedics","Cramps"],["Skin","Wound care"]],
  feet:[["Orthopedics","Heel pain"],["Orthopedics","Ankle sprain"],["Diabetes care","Foot sore or ulcer"],["Skin","Fungal infection"]]
};
const Custom = {
  all() { try { return JSON.parse(localStorage.getItem("clinic_custom") || "{}"); } catch (e) { return {}; } },
  add(region, spec, name) {
    const d = this.all();
    (d[region] = d[region] || []).push({ spec: spec || "Other", name: name });
    try { localStorage.setItem("clinic_custom", JSON.stringify(d)); } catch (e) {}
  }
};
// Items for one area, filtered by the patient's gender
function getItems(region, gender) {
  const base = (ROWS[region] || [])
    .filter(r => !(r[2] === "F" && gender !== "Female") && !(r[2] === "M" && gender !== "Male"))
    .map(r => ({ spec: r[0], name: r[1], urgent: r[2] === "u" }));
  return base.concat(Custom.all()[region] || []);
}
