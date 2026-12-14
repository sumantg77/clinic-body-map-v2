// bodymap.js - body map with scan intro, flip, pain markers, severity, voice.
// Needs config.js, main.js, data.js, shapes.js loaded first.
document.addEventListener("DOMContentLoaded", function () {
  var patient = Store.get("patient", null);
  if (!patient) { location.href = "register.html"; return; }
  var selected = Store.get("selection", {});   // id -> {region,label,spec,name,urgent,sev}
  var current = null, view = "front";
  var NS = "http://www.w3.org/2000/svg";
  var COLORS = { Mild: "#4ADE80", Moderate: "#FBBF24", Severe: "#F87171" };
  var RANK = { Mild: 1, Moderate: 2, Severe: 3 };
  var $ = function (id) { return document.getElementById(id); };
  var svg = $("fig"), stage = document.querySelector(".stage");
  $("who").textContent = patient.name + " · " + patient.age + " · " + patient.gender;

  // ---------- markers and counts ----------
  function regionSeverity() {
    var out = {};
    Object.keys(selected).forEach(function (k) {
      var s = selected[k], r = s.region;
      if (!out[r] || RANK[s.sev] > RANK[out[r]]) out[r] = s.sev || "Moderate";
    });
    return out;
  }
  function mark() {
    var sev = regionSeverity();
    svg.querySelectorAll(".r").forEach(function (r) {
      r.classList.toggle("has", !!sev[r.dataset.r]);
      r.classList.toggle("act", r.dataset.r === current);
    });
    svg.querySelectorAll(".pulse").forEach(function (n) { n.remove(); });
    svg.querySelectorAll(".r").forEach(function (r) {
      var sv = sev[r.dataset.r]; if (!sv) return;
      var b = r.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "pulse");
      g.setAttribute("pointer-events", "none");
      var ring = document.createElementNS(NS, "circle");
      ring.setAttribute("cx", cx); ring.setAttribute("cy", cy); ring.setAttribute("r", 26);
      ring.setAttribute("class", "pring"); ring.setAttribute("stroke", COLORS[sv]);
      var dot = document.createElementNS(NS, "circle");
      dot.setAttribute("cx", cx); dot.setAttribute("cy", cy); dot.setAttribute("r", 11);
      dot.setAttribute("fill", COLORS[sv]);
      g.append(ring, dot); svg.appendChild(g);
    });
  }
  function updateCount() {
    var n = Object.keys(selected).length;
    $("count").textContent = n ? n + " selected" : "Nothing selected yet";
    $("review").disabled = !n;
    Store.set("selection", selected);
    mark(); renderSeverity();
  }

  // ---------- severity chooser for items picked in the open area ----------
  function renderSeverity() {
    var box = $("sevbox"); box.innerHTML = "";
    var ids = Object.keys(selected).filter(function (k) { return selected[k].region === current; });
    if (!ids.length) return;
    var h = document.createElement("div"); h.className = "spec"; h.textContent = "How strong is it?"; box.appendChild(h);
    ids.forEach(function (id) {
      var s = selected[id];
      var row = document.createElement("div"); row.className = "sevrow";
      var name = document.createElement("span"); name.textContent = s.name; row.appendChild(name);
      var seg = document.createElement("div"); seg.className = "sevseg";
      ["Mild", "Moderate", "Severe"].forEach(function (lv) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = lv;
        b.style.setProperty("--c", COLORS[lv]);
        b.setAttribute("aria-pressed", s.sev === lv ? "true" : "false");
        b.addEventListener("click", function () { s.sev = lv; updateCount(); });
        seg.appendChild(b);
      });
      row.appendChild(seg); box.appendChild(row);
    });
  }

  // ---------- drawing the figure ----------
  function bindRegions() {
    svg.querySelectorAll(".r").forEach(function (r) {
      r.addEventListener("click", function () { showRegion(r.dataset.r); });
      r.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showRegion(r.dataset.r); }
      });
    });
  }
  function draw(scan) {
    buildFigure(svg, patient.gender, view);
    bindRegions(); mark();
    if (scan) {
      stage.classList.remove("scanning"); void stage.offsetWidth; stage.classList.add("scanning");
      $("scantext").textContent = "SCANNING " + patient.name.toUpperCase() + "…";
    }
  }
  function flipTo(v) {
    view = v; current = null;
    document.querySelectorAll(".view button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === v ? "true" : "false"); });
    $("ptitle").textContent = "Choose a body area"; $("plist").innerHTML = ""; $("sevbox").innerHTML = "";
    svg.classList.add("flipout");
    setTimeout(function () { draw(false); svg.classList.remove("flipout"); svg.classList.add("flipin");
      setTimeout(function () { svg.classList.remove("flipin"); }, 260); }, 240);
  }

  // ---------- area panel ----------
  function showRegion(key) {
    current = key;
    $("ptitle").textContent = LABELS[key] || key;
    $("psub").textContent = "Services and concerns related to this area. Pick all that apply.";
    var box = $("plist"); box.innerHTML = "";
    var groups = {}, urgent = false;
    getItems(key, patient.gender).forEach(function (it) { (groups[it.spec] = groups[it.spec] || []).push(it); });
    Object.keys(groups).forEach(function (spec) {
      var h = document.createElement("div"); h.className = "spec"; h.textContent = spec; box.appendChild(h);
      var wrap = document.createElement("div"); wrap.className = "chips"; box.appendChild(wrap);
      groups[spec].forEach(function (it) {
        var id = key + "|" + spec + "|" + it.name;
        var b = document.createElement("button");
        b.type = "button"; b.className = "chip" + (it.urgent ? " urgent" : ""); b.textContent = it.name;
        b.setAttribute("aria-pressed", selected[id] ? "true" : "false");
        b.addEventListener("click", function () {
          if (selected[id]) delete selected[id];
          else selected[id] = { region: key, label: LABELS[key], spec: spec, name: it.name, urgent: !!it.urgent, sev: "Moderate" };
          b.setAttribute("aria-pressed", selected[id] ? "true" : "false");
          updateCount();
        });
        wrap.appendChild(b);
        if (it.urgent) urgent = true;
      });
    });
    if (urgent) {
      var w = document.createElement("div"); w.className = "warn";
      w.textContent = "For sudden or severe chest pain, do not wait. Call " + CLINIC.emergencyNumber + " or go to the nearest emergency room.";
      box.appendChild(w);
    }
    syncDoctorBox(); updateCount();
  }

  // ---------- doctor mode ----------
  function syncDoctorBox() { $("docbox").classList.toggle("hidden", !($("docmode").checked && current)); }
  $("docmode").addEventListener("change", syncDoctorBox);
  $("cadd").addEventListener("click", function () {
    var name = $("cname").value.trim(), spec = $("cspec").value.trim() || "Other";
    if (!current || !name) return;
    Custom.add(current, spec, name); $("cname").value = ""; $("cspec").value = ""; showRegion(current);
  });

  // ---------- voice: say where it hurts ----------
  var WORDS = {
    head:["head","headache","migraine","सिर","डोके","डोकं"], eyes:["eye","eyes","vision","आंख","आँख","डोळा","डोळे"],
    ears:["ear","ears","hearing","कान"], mouth:["tooth","teeth","gum","mouth","दांत","दात","मुंह","तोंड"],
    neck:["neck","throat","गला","घसा","मान"], shoulders:["shoulder","कंधा","खांदा"],
    chest:["chest","heart","breath","cough","सीना","छाती"], abdomen:["stomach","belly","abdomen","acidity","पेट","पोट"],
    pelvis:["urine","pelvis","groin","पेशाब","लघवी"], upperback:["upper back"],
    lowerback:["back","lower back","spine","कमर","पीठ","पाठ","कंबर"], arms:["arm","arms","elbow","बाजू","हाथ","हात"],
    hands:["hand","wrist","finger","पंजा","बोट"], thighs:["thigh","जांघ","मांडी"], knees:["knee","घुटना","गुडघा","गुडघे"],
    legs:["leg","calf","shin","पैर","पाय","पिंडरी"], feet:["foot","feet","ankle","heel","तलवा","टाच"]
  };
  var VIEW_OF = { upperback:"back", lowerback:"back", hips:"back" };
  function understand(text) {
    var t = text.toLowerCase(), hit = null;
    Object.keys(WORDS).forEach(function (k) {
      WORDS[k].forEach(function (w) { if (t.indexOf(w) > -1 && (!hit || w.length > hit.len)) hit = { k: k, len: w.length }; });
    });
    return hit && hit.k;
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $("mic").addEventListener("click", function () {
    var out = $("vtext");
    if (!SR) { out.textContent = "Voice is not supported in this browser. Try Chrome."; return; }
    var rec = new SR(); rec.lang = $("vlang").value; rec.interimResults = false;
    out.textContent = "Listening… say where it hurts."; $("mic").classList.add("live");
    rec.onresult = function (e) {
      var said = e.results[0][0].transcript, key = understand(said);
      if (!key) { out.textContent = "Heard “" + said + "”, but I could not match a body area. Please tap the body."; return; }
      out.textContent = "Heard “" + said + "”. Opening " + (LABELS[key] || key) + ".";
      var need = VIEW_OF[key] || "front";
      if (need !== view) { flipTo(need); setTimeout(function () { showRegion(key); }, 560); } else showRegion(key);
    };
    rec.onerror = function () { out.textContent = "Could not hear that. Check the microphone permission and try again."; };
    rec.onend = function () { $("mic").classList.remove("live"); };
    try { rec.start(); } catch (e) { out.textContent = "Please wait a moment and try again."; }
  });

  document.querySelectorAll(".view button").forEach(function (b) {
    b.addEventListener("click", function () { if (b.dataset.v !== view) flipTo(b.dataset.v); });
  });
  $("review").addEventListener("click", function () { location.href = "summary.html"; });
  draw(true); updateCount();
});
