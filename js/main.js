// ============================================================
// main.js - shared by every page.
// Needs config.js loaded first (it provides CLINIC).
// ============================================================

// 1. Small data store: keeps patient details and selections
//    while the visitor moves between pages (cleared when the tab closes).
const Store = {
  get(key, fallback) {
    try {
      const v = sessionStorage.getItem("clinic_" + key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { sessionStorage.setItem("clinic_" + key, JSON.stringify(value)); } catch (e) {}
  },
  clear() {
    try { sessionStorage.clear(); } catch (e) {}
  }
};

// 2. Navigation bar
const NAV_PAGES = [
  ["index.html", "Home"],
  ["about.html", "About"],
  ["bodymap.html", "Body map"],
  ["contact.html", "Contact"]
];

function buildNav() {
  const slot = document.getElementById("site-nav");
  if (!slot) return;
  const current = location.pathname.split("/").pop() || "index.html";

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Main");

  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = "index.html";
  brand.textContent = CLINIC.name;
  const sub = document.createElement("small");
  sub.textContent = CLINIC.city;
  brand.appendChild(sub);

  const links = document.createElement("div");
  links.className = "nav-links";
  NAV_PAGES.forEach(([href, label]) => {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    if (href === current) a.className = "active";
    links.appendChild(a);
  });
  const book = document.createElement("a");
  book.href = "register.html";
  book.className = "btn";
  book.textContent = "Book a visit";
  links.appendChild(book);

  nav.appendChild(brand);
  nav.appendChild(links);
  slot.replaceWith(nav);
}

// 3. Footer
function buildFooter() {
  const slot = document.getElementById("site-footer");
  if (!slot) return;
  const f = document.createElement("footer");
  f.className = "footer";
  const l1 = document.createElement("div");
  l1.textContent = CLINIC.name + " · " + CLINIC.address;
  const l2 = document.createElement("div");
  l2.textContent = "Phone " + CLINIC.phone + " · For emergencies call " + CLINIC.emergencyNumber;
  const l3 = document.createElement("div");
  l3.textContent = "This site lists services related to body areas. It does not give a diagnosis.";
  f.append(l1, l2, l3);
  slot.replaceWith(f);
}

// 4. Fill any element marked data-clinic="name" (or tagline, phone, city, address)
function fillClinicText() {
  document.querySelectorAll("[data-clinic]").forEach((el) => {
    const v = CLINIC[el.dataset.clinic];
    if (typeof v === "string") el.textContent = v;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  buildNav();
  buildFooter();
  fillClinicText();
});
