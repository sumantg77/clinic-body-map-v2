// ============================================================
// bodymap.js - behaviour of the body map page.
// Needs config.js, main.js and data.js loaded first.
// ============================================================

document.addEventListener("DOMContentLoaded", function () {
  var patient = Store.get("patient", null);
  if (!patient) { location.href = "register.html"; return; }

  var selected = Store.get("selection", {});   // key -> {region, spec, name, urgent}
  var current = null;

  var $ = function (id) { return document.getElementById(id); };
  var regions = document.querySelectorAll(".r");

  // Patient label and gender-based body shape
  $("who").textContent = patient.name + " · " + patient.age + " · " + patient.gender;
  var female = patient.gender === "Female";
  $("chest").setAttribute("x", female ? 66 : 60);
  $("chest").setAttribute("width", female ? 68 : 80);
  $("abd").setAttribute("x", female ? 58 : 64);
  $("abd").setAttribute("width", female ? 84 : 72);

  function updateCount() {
    var n = Object.keys(selected).length;
    $("count").textContent = n ? n + " selected" : "Nothing selected yet";
    $("review").disabled = !n;
    regions.forEach(function (r) {
      var has = Object.keys(selected).some(function (k) { return selected[k].region === r.dataset.r; });
      r.classList.toggle("has", has);
    });
    Store.set("selection", selected);
  }

  function showRegion(key) {
    current = key;
    regions.forEach(function (r) { r.classList.toggle("act", r.dataset.r === key); });
    $("ptitle").textContent = REGIONS[key].label;
    $("psub").textContent = "Services and concerns related to this area. Pick all that apply.";

    var box = $("plist");
    box.innerHTML = "";
    var groups = {};
    var urgent = false;
    getItems(key).forEach(function (it) {
      (groups[it.spec] = groups[it.spec] || []).push(it);
    });

    Object.keys(groups).forEach(function (spec) {
      var h = document.createElement("div");
      h.className = "spec";
      h.textContent = spec;
      box.appendChild(h);
      var wrap = document.createElement("div");
      wrap.className = "chips";
      box.appendChild(wrap);

      groups[spec].forEach(function (it) {
        var id = key + "|" + spec + "|" + it.name;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (it.urgent ? " urgent" : "");
        b.textContent = it.name;
        b.setAttribute("aria-pressed", selected[id] ? "true" : "false");
        b.addEventListener("click", function () {
          if (selected[id]) delete selected[id];
          else selected[id] = { region: key, spec: spec, name: it.name, urgent: !!it.urgent };
          b.setAttribute("aria-pressed", selected[id] ? "true" : "false");
          updateCount();
        });
        wrap.appendChild(b);
        if (it.urgent) urgent = true;
      });
    });

    if (urgent) {
      var w = document.createElement("div");
      w.className = "warn";
      w.textContent = "For sudden or severe chest pain, do not wait. Call " + CLINIC.emergencyNumber + " or go to the nearest emergency room.";
      box.appendChild(w);
    }
    updateCount();
    syncDoctorBox();
  }

  regions.forEach(function (r) {
    r.addEventListener("click", function () { showRegion(r.dataset.r); });
    r.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showRegion(r.dataset.r); }
    });
  });

  // Doctor mode: add a custom condition to the open area
  function syncDoctorBox() {
    $("docbox").classList.toggle("hidden", !($("docmode").checked && current));
  }
  $("docmode").addEventListener("change", syncDoctorBox);
  $("cadd").addEventListener("click", function () {
    var name = $("cname").value.trim();
    var spec = $("cspec").value.trim() || "Other";
    if (!current || !name) return;
    Custom.add(current, spec, name);
    $("cname").value = "";
    $("cspec").value = "";
    showRegion(current);
  });

  $("review").addEventListener("click", function () { location.href = "summary.html"; });

  updateCount();
});
