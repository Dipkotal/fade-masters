/* Fade Masters — Luxury 3D Orchestrator (Queue #1–#85)
 * Clean modular UI layer with strict Profile Isolation (Men vs Women vs Owner/Barber),
 * deterministic SVG scissor/razor physics, pointer-anchored B+ zoom, and zero form/table interference.
 */
(() => {
  "use strict";

  const selectedPrefs = new Map();
  let hairRaf = 0;
  let beardRaf = 0;
  let walkinTokenNum = 14;
  let doorClosed = false;
  let breakActive = false;
  let stockFull = false;

  function activeProfileMode(ctx = {}) {
    if (ctx.currentUser === "owner") return "owner";
    if (ctx.currentUser === "barber") return "barber";
    if (ctx.currentUser === "customer") {
      const g = String(ctx.customerGender || "").toLowerCase();
      if (g === "female") return "female";
      if (g === "male") return "male";
    }
    const seg = String(ctx.activeSegment || "all").toLowerCase();
    if (seg === "female") return "female";
    if (seg === "male") return "male";
    return "all";
  }

  /* ==================== 1. POINTER-ANCHORED PHOTO ZOOM (CONCEPT B+) ==================== */
  function initPointerSpotlight() {
    const fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    document.addEventListener(
      "pointermove",
      (ev) => {
        const frame = ev.target?.closest?.(".shop-card .shop-photo, .directory-card .shop-photo, .service-card .service-art");
        if (!frame) return;
        const r = frame.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const ox = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
        const oy = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
        frame.style.setProperty("--img-ox", `${ox.toFixed(1)}%`);
        frame.style.setProperty("--img-oy", `${oy.toFixed(1)}%`);
      },
      { passive: true },
    );
  }

  /* ==================== 2. ANIMATED 3D CATEGORY TILES (QUEUE #4) ==================== */
  function runHairSnip(tile) {
    const top = tile.querySelector(".fm-sc-top");
    const btm = tile.querySelector(".fm-sc-btm");
    const fall = tile.querySelector(".fm-hair-fall");
    const flash = tile.querySelector(".fm-snip-flash");
    if (!top || !btm || !fall || !flash) return;
    cancelAnimationFrame(hairRaf);
    const start = performance.now();
    const dur = 940;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      let topDeg = 0;
      let btmDeg = 0;
      if (p < 0.16) {
        const k = easeOut(p / 0.16);
        topDeg = 5 * k;
        btmDeg = -5 * k;
      } else if (p < 0.45) {
        const k = easeInOut((p - 0.16) / 0.29);
        topDeg = 5 - 33 * k;
        btmDeg = -5 + 33 * k;
      } else if (p < 0.72) {
        const k = easeOut((p - 0.45) / 0.27);
        topDeg = -28 * (1 - k);
        btmDeg = 28 * (1 - k);
      }
      top.setAttribute("transform", `rotate(${topDeg.toFixed(2)} 19 22)`);
      btm.setAttribute("transform", `rotate(${btmDeg.toFixed(2)} 19 22)`);
      if (p >= 0.36 && p <= 0.58) {
        const fk = (p - 0.36) / 0.22;
        flash.setAttribute("r", (2.2 + fk * 5).toFixed(1));
        flash.setAttribute("opacity", (0.85 * (1 - fk)).toFixed(2));
      } else {
        flash.setAttribute("opacity", "0");
      }
      if (p < 0.4) {
        fall.setAttribute("transform", "translate(0 0)");
        fall.setAttribute("opacity", "1");
      } else if (p < 0.92) {
        const dk = easeOut((p - 0.4) / 0.52);
        fall.setAttribute("transform", `translate(${(3.5 * dk).toFixed(1)} ${(12.5 * dk).toFixed(1)}) rotate(${(20 * dk).toFixed(1)} 32 22)`);
        fall.setAttribute("opacity", Math.max(0, 1 - dk * 1.12).toFixed(2));
      } else {
        fall.setAttribute("transform", "translate(0 0)");
        fall.setAttribute("opacity", ((p - 0.92) / 0.08).toFixed(2));
      }
      if (p < 1) hairRaf = requestAnimationFrame(tick);
    }
    hairRaf = requestAnimationFrame(tick);
  }

  function runBeardShave(tile) {
    const clipRect = tile.querySelector(".fm-beard-clip-rect");
    const razor = tile.querySelector(".fm-razor-glider");
    const sparkle = tile.querySelector(".fm-shave-sparkle");
    if (!clipRect || !razor || !sparkle) return;
    cancelAnimationFrame(beardRaf);
    const start = performance.now();
    const dur = 1150;
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      if (p < 0.72) {
        const k = easeInOut(p / 0.72);
        clipRect.setAttribute("x", (10 + 24 * k).toFixed(1));
        razor.setAttribute("transform", `translate(${(-10 + 24 * k).toFixed(1)} ${(Math.sin(k * Math.PI) * 3).toFixed(1)})`);
        razor.setAttribute("opacity", p < 0.1 ? (p / 0.1).toFixed(2) : "1");
        sparkle.setAttribute("opacity", "0");
      } else if (p < 0.92) {
        clipRect.setAttribute("x", "34");
        razor.setAttribute("opacity", "0");
        sparkle.setAttribute("opacity", Math.sin(((p - 0.72) / 0.2) * Math.PI).toFixed(2));
      } else {
        clipRect.setAttribute("x", "10");
        razor.setAttribute("opacity", "0");
        sparkle.setAttribute("opacity", "0");
      }
      if (p < 1) beardRaf = requestAnimationFrame(tick);
    }
    beardRaf = requestAnimationFrame(tick);
  }

  function svgForCategory(cat) {
    const c = String(cat || "").toLowerCase();
    if (c === "all") {
      return `<svg viewBox="0 0 44 44" fill="none"><path class="fm-all-star" d="M22 5 26.5 17.5 39 22 26.5 26.5 22 39 17.5 26.5 5 22 17.5 17.5 22 5Z" stroke="currentColor" stroke-width="2.2" fill="var(--accent-glow)" stroke-linejoin="round"/></svg>`;
    }
    if (c === "hair") {
      return `<svg viewBox="0 0 44 44" fill="none">
        <path d="M31.5 6.5c1.8 4.2 1.6 9.4 0 15.2M34.6 8c1.5 3.8 1.2 8.2 0 13.7" stroke="var(--hair-color)" stroke-width="2.1" stroke-linecap="round"/>
        <g class="fm-hair-fall" transform="translate(0 0)"><path d="M31.5 22.3c1 4.2.2 8.2-1.8 12.2M34.6 22.3c.8 3.6.1 7-1.6 10.2" stroke="var(--hair-color)" stroke-width="2" stroke-linecap="round"/></g>
        <circle class="fm-snip-flash" cx="31.5" cy="22" r="2.2" stroke="#ffd3ad" stroke-width="1.8" opacity="0"/>
        <g class="fm-sc-top" transform="rotate(0 19 22)"><circle cx="8.2" cy="14.5" r="4.1" stroke="currentColor" stroke-width="2.1"/><path d="M11.6 17.2 L19.2 21.1 L36.8 32.6 L34.6 33.4 L18.2 22.8 Z" fill="currentColor"/></g>
        <g class="fm-sc-btm" transform="rotate(0 19 22)"><circle cx="8.2" cy="29.5" r="4.1" stroke="currentColor" stroke-width="2.1"/><path d="M11.6 26.8 L19.2 22.9 L36.8 11.4 L34.6 10.6 L18.2 21.2 Z" fill="currentColor"/></g>
        <circle cx="19" cy="22" r="2.1" fill="var(--accent-stroke)"/>
      </svg>`;
    }
    if (c === "beard") {
      const uid = "fmBeardClip" + Math.random().toString(36).slice(2, 7);
      return `<svg viewBox="0 0 44 44" fill="none">
        <defs><clipPath id="${uid}"><rect class="fm-beard-clip-rect" x="10" y="16" width="24" height="22"/></clipPath></defs>
        <path d="M12 17c0 10.5 4.5 17 10 17s10-6.5 10-17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <g clip-path="url(#${uid})">
          <path d="M11.5 18.5c0 9.4 4.6 15.8 10.5 15.8s10.5-6.4 10.5-15.8c-2.8 2.2-6 3.3-10.5 3.3s-7.7-1.1-10.5-3.3Z" fill="var(--accent-glow)" stroke="currentColor" stroke-width="2"/>
          <path d="M15.5 24.5l1 3.5M19.5 25.5v4.5M24.5 25.5v4.5M28.5 24.5l-1 3.5" stroke="var(--accent-stroke)" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <g class="fm-razor-glider" transform="translate(-14 -2)" opacity="0"><rect x="15" y="18" width="12" height="4.8" rx="1.3" fill="#fa9753" stroke="#120701" stroke-width="1.3"/><path d="M21 22.8v8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></g>
        <path class="fm-shave-sparkle" d="M29 24l1.3 2.8 2.8 1.3-2.8 1.3-1.3 2.8-1.3-2.8-2.8-1.3 2.8-1.3 1.3-2.8Z" fill="#ffd3ad" opacity="0"/>
      </svg>`;
    }
    if (c === "face" || c === "spa" || c === "facial" || c === "care") {
      return `<svg viewBox="0 0 44 44" fill="none">
        <circle class="fm-facial-aura" cx="22" cy="24" r="14" fill="var(--accent-glow)"/>
        <ellipse cx="22" cy="24" rx="9" ry="11" stroke="currentColor" stroke-width="2.1"/>
        <path d="M17.5 22c.9.9 2 .9 2.9 0M23.6 22c.9.9 2 .9 2.9 0M19 28.5c1.6 1.2 4.4 1.2 6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    }
    if (c.includes("bridal") || c.includes("makeup")) {
      return `<svg viewBox="0 0 44 44" fill="none"><g class="fm-crown-spin"><path d="M7 30 9.8 13.5l8.8 6.5L22 9.5l3.4 10.5 8.8-6.5L37 30H7Z" fill="var(--accent-glow)" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><rect x="8.5" y="30" width="27" height="4.4" rx="1.8" fill="currentColor"/></g></svg>`;
    }
    if (c === "combos") {
      return `<svg viewBox="0 0 44 44" fill="none"><g class="fm-all-star"><rect x="9" y="13" width="18" height="22" rx="4" fill="var(--accent-glow)" stroke="currentColor" stroke-width="2"/><rect x="17" y="8" width="18" height="22" rx="4" fill="var(--surface, #1d110b)" stroke="var(--accent-stroke)" stroke-width="2"/><path d="M26 14v9m-4.5-4.5h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></g></svg>`;
    }
    if (c === "nails") {
      return `<svg viewBox="0 0 44 44" fill="none"><g class="fm-crown-spin"><path d="M16 34V18a6 6 0 0 1 12 0v16" stroke="currentColor" stroke-width="2.1"/><rect x="18" y="13" width="8" height="12" rx="4" fill="var(--accent-glow)" stroke="var(--accent-stroke)" stroke-width="1.8"/><path d="M22 6v4" stroke="var(--accent-stroke)" stroke-width="2" stroke-linecap="round"/></g></svg>`;
    }
    if (c === "threading") {
      return `<svg viewBox="0 0 44 44" fill="none"><g class="fm-all-star"><path d="M8 12 36 32M36 12 8 32" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="22" r="5" fill="var(--accent-glow)" stroke="var(--accent-stroke)" stroke-width="1.8"/></g></svg>`;
    }
    if (c === "waxing") {
      return `<svg viewBox="0 0 44 44" fill="none"><g class="fm-facial-aura"><path d="M22 7c5.5 7 9 12.2 9 17.5a9 9 0 0 1-18 0C13 19.2 16.5 14 22 7Z" fill="var(--accent-glow)" stroke="currentColor" stroke-width="2.1"/><path d="M19 25c0 2.2 1.4 4 3.5 4" stroke="var(--accent-stroke)" stroke-width="1.9" stroke-linecap="round"/></g></svg>`;
    }
    return null;
  }

  function enhanceCategoryRail(profile) {
    const rail = document.querySelector(".cat-story-rail");
    if (!rail) return;
    rail.querySelectorAll(".cat-story").forEach((tile) => {
      const cat = tile.dataset.discoveryCat || "";
      const lower = cat.toLowerCase();
      // Strict Profile Isolation on category tiles
      if (profile === "female" && lower === "beard") {
        tile.hidden = true;
        return;
      }
      if (profile === "male" && (lower.includes("bridal") || lower === "nails" || lower === "makeup" || lower === "threading" || lower === "waxing")) {
        tile.hidden = true;
        return;
      }
      tile.hidden = false;
      const svg = svgForCategory(cat);
      if (svg && !tile.dataset.cat3d) {
        tile.dataset.cat3d = "1";
        tile.classList.add("cat-3d-enhanced");
        const img = tile.querySelector("img");
        if (img) img.style.display = "none";
        const spanLabel = tile.querySelector("span");
        const ico = document.createElement("span");
        ico.className = "cat-3d-ico";
        ico.innerHTML = svg;
        tile.insertBefore(ico, spanLabel || tile.firstChild);

        const trigger = () => {
          tile.classList.remove("is-playing");
          void tile.offsetWidth;
          tile.classList.add("is-playing");
          setTimeout(() => tile.classList.remove("is-playing"), 1150);
          if (lower === "hair") runHairSnip(tile);
          if (lower === "beard") runBeardShave(tile);
        };
        tile.addEventListener("pointerenter", trigger);
      }
    });
  }

  /* ==================== 4. FLOATING 3D CART CAPSULE DOCK (QUEUE #8) ==================== */
  let lastDockSummary = "";
  function syncFloatingCartDock() {
    const bar = document.getElementById("booking-cart-bar");
    const summaryEl = document.getElementById("cart-bar-summary");
    if (!bar || !summaryEl) return;
    const text = summaryEl.textContent || "";
    if (!bar.hidden && text !== lastDockSummary) {
      lastDockSummary = text;
      bar.classList.remove("is-popped");
      void bar.offsetWidth;
      bar.classList.add("is-popped");
      setTimeout(() => bar.classList.remove("is-popped"), 300);
    }
  }

  /* ==================== 5. EXPLORE VIEW DISCOVERY ENHANCEMENTS ==================== */
  function enhanceExplore(ctx, profile) {
    const filterBar = document.querySelector(".filter-bar");
    if (filterBar && !document.getElementById("fm-sonar-badge")) {
      const sonar = document.createElement("div");
      sonar.id = "fm-sonar-badge";
      sonar.style.cssText = "display:flex;align-items:center;gap:10px";
      sonar.innerHTML = `<div class="fm-sonar-stage" title="Live 3D Radius Sonar"><span class="fm-sonar-beam"></span><div class="fm-sonar-ripple"></div><strong style="font-size:10px;z-index:2;color:#fff2e6 !important;text-shadow:0 1px 4px #000">${ctx.maxDistanceKm || 25}km</strong></div>`;
      filterBar.insertBefore(sonar, filterBar.firstChild);
    }

    // Queue #36 Happy Hour Slab + #42 Amenity Pills + #59 Welcome Scratch + #83 Live Activity
    const summary = document.querySelector(".discovery-summary");
    if (summary && !document.getElementById("fm-explore-lux-bar")) {
      const box = document.createElement("section");
      box.id = "fm-explore-lux-bar";
      box.className = "lux-module-box";
      box.innerHTML = `
        <div class="lux-module-head">
          <div><div class="eyebrow">Live Discovery Suite</div><h3>Instant Studio Perks &amp; Comfort Preferences</h3></div>
          <span class="lux-tag"><span class="fm-live-hb-dot"></span>Active Studios Nearby</span>
        </div>
        <div class="lux-pill-row" id="fm-amenity-pills">
          <button type="button" class="lux-3d-btn" data-pref-k="Amenity" data-pref-v="Fast Wi-Fi">📶 Fast Wi-Fi</button>
          <button type="button" class="lux-3d-btn" data-pref-k="Mood" data-pref-v="Quiet Chair Mode">🤫 Quiet Chair</button>
          <button type="button" class="lux-3d-btn" data-pref-k="Budget" data-pref-v="₹50 Token Hold Only">🪙 Token Hold</button>
          <button type="button" class="lux-3d-btn" id="fm-welcome-scratch">✨ Reveal First-Visit Pass</button>
        </div>
      `;
      summary.parentNode.insertBefore(box, summary.nextSibling);
      box.addEventListener("click", (e) => {
        const b = e.target.closest(".lux-3d-btn");
        if (!b) return;
        if (b.id === "fm-welcome-scratch") {
          b.classList.toggle("on");
          b.textContent = b.classList.contains("on") ? "🎉 Code: WELCOME100 (₹100 Off)" : "✨ Reveal First-Visit Pass";
          return;
        }
        const on = b.classList.toggle("on");
        if (on) selectedPrefs.set(b.dataset.prefK, b.dataset.prefV);
        else selectedPrefs.delete(b.dataset.prefK);
      });
    }
  }

  /* ==================== 6. SHOP DETAIL 3D SUITE (STRICT MEN vs WOMEN ISOLATION) ==================== */
  function enhanceShopDetail(profile) {
    const hero = document.querySelector(".shop-detail-hero");
    if (!hero || document.getElementById("fm-detail-customizer")) return;

    // Upgrade Before/After portfolio frame with interactive 3D Pull Slider (#7) when portfolio photos exist
    document.querySelectorAll(".portfolio-card .portfolio-photos").forEach((wrap) => {
      const imgs = wrap.querySelectorAll("img");
      if (imgs.length === 2 && !wrap.dataset.baReady) {
        wrap.dataset.baReady = "1";
        wrap.classList.add("ba-3d-frame");
        wrap.style.height = "190px";
        imgs[0].style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;clip-path:inset(0 50% 0 0);z-index:2;";
        imgs[1].style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;";
        const div = document.createElement("div");
        div.className = "ba-3d-div";
        div.style.zIndex = "3";
        div.innerHTML = `<div class="ba-3d-knob">↔</div>`;
        wrap.appendChild(div);
        let drag = false;
        const move = (cx) => {
          const r = wrap.getBoundingClientRect();
          const pct = Math.max(8, Math.min(92, ((cx - r.left) / r.width) * 100));
          imgs[0].style.clipPath = `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`;
          div.style.left = `${pct.toFixed(1)}%`;
        };
        wrap.addEventListener("pointerdown", (e) => { drag = true; wrap.setPointerCapture(e.pointerId); move(e.clientX); });
        wrap.addEventListener("pointermove", (e) => { if (drag) move(e.clientX); });
        wrap.addEventListener("pointerup", () => { drag = false; });
      }
    });

    // Inject Unisex + Strictly Profile-Isolated Studio Preferences right above .columns
    const cols = document.querySelector("#app-content > .columns");
    if (!cols) return;

    const showWomen = profile === "female" || profile === "all";
    const showMen = profile === "male" || profile === "all";

    const section = document.createElement("section");
    section.id = "fm-detail-customizer";
    section.className = "lux-module-box";
    section.innerHTML = `
      <div class="lux-module-head">
        <div>
          <div class="eyebrow">3D Style Blueprint · Saved Automatically to Your Booking Note</div>
          <h3>${profile === "female" ? "Women's Beauty, Bridal & Hair Preferences" : profile === "male" ? "Men's Grooming, Fade & Beard Blueprint" : "Unisex Studio & Grooming Preferences"}</h3>
        </div>
        <span class="lux-tag" id="fm-pref-summary-tag">${selectedPrefs.size ? `${selectedPrefs.size} Selected` : "Tap Options Below"}</span>
      </div>
      <div style="display:grid;gap:14px">
        <div>
          <strong style="font-size:12px;display:block;margin-bottom:8px">Universal Care &amp; Session Comfort</strong>
          <div class="lux-pill-row">
            ${["Straight Hair", "Wavy Hair", "Curly / Coily", "Rose + Vit-C Serum", "Charcoal Detox", "Quiet Chair (No Small Talk)", "Free Hygiene + Reschedule ✓"]
              .map((v) => `<button type="button" class="lux-3d-btn ${selectedPrefs.get("Universal:" + v) ? "on" : ""}" data-group="Universal:${v}" data-val="${v}">${v}</button>`)
              .join("")}
          </div>
        </div>
        ${
          showWomen
            ? `<div data-profile-block="women">
                <strong style="font-size:12px;display:block;margin-bottom:8px;color:var(--accent,#fa9753)">Women's Wing · Nail Polish, Blowout, Mehndi, Drape &amp; Privacy Suite</strong>
                <div class="lux-curtain-booth" id="fm-curtain-booth">
                  <span style="font-size:12.5px;font-weight:800">☀ Sunlit Styling Chairs (Or Close Curtains for Private VIP Suite)</span>
                  <div class="lux-curtain left"></div><div class="lux-curtain right"></div>
                </div>
                <div class="lux-pill-row">
                  <button type="button" class="lux-3d-btn" id="fm-curtain-toggle">🔒 Toggle Private VIP / Hijab Suite</button>
                  ${["Rose Quartz Gel Nails", "Almond Nail Shape", "Warm Silk Blowout", "Half-Arm Bridal Mehndi", "HD Satin Finish", "Classic Nivi Saree Pin", "Aloe Ice Eyebrow Soother"]
                    .map((v) => `<button type="button" class="lux-3d-btn ${selectedPrefs.get("Women:" + v) ? "on" : ""}" data-group="Women:${v}" data-val="${v}">${v}</button>`)
                    .join("")}
                </div>
              </div>`
            : ""
        }
        ${
          showMen
            ? `<div data-profile-block="men">
                <strong style="font-size:12px;display:block;margin-bottom:8px;color:var(--accent,#fa9753)">Men's Wing · Guard Depth, Fade Curve, Shave Steam &amp; Micro Tidy</strong>
                <div class="lux-pill-row">
                  ${["Guard #0.5 Skin (1.5mm)", "Guard #1 Shadow (3mm)", "Mid Drop Fade", "Razor Sharp Cheekline", "Warm Eucalyptus Towel", "Sensitive Shave Foil", "Medium Champi Massage", "Cedarwood Beard Balm", "+₹49 Discreet Ear/Brow Tidy"]
                    .map((v) => `<button type="button" class="lux-3d-btn ${selectedPrefs.get("Men:" + v) ? "on" : ""}" data-group="Men:${v}" data-val="${v}">${v}</button>`)
                    .join("")}
                </div>
              </div>`
            : ""
        }
      </div>
    `;
    cols.parentNode.insertBefore(section, cols);

    section.addEventListener("click", (e) => {
      if (e.target.id === "fm-curtain-toggle") {
        const booth = document.getElementById("fm-curtain-booth");
        const priv = booth.classList.toggle("private");
        e.target.classList.toggle("on", priv);
        if (priv) selectedPrefs.set("Suite", "Private VIP / Hijab-Friendly Suite");
        else selectedPrefs.delete("Suite");
        document.getElementById("fm-pref-summary-tag").textContent = `${selectedPrefs.size} Selected`;
        return;
      }
      const btn = e.target.closest(".lux-3d-btn[data-group]");
      if (!btn) return;
      const g = btn.dataset.group;
      const on = btn.classList.toggle("on");
      if (on) selectedPrefs.set(g, btn.dataset.val);
      else selectedPrefs.delete(g);
      document.getElementById("fm-pref-summary-tag").textContent = selectedPrefs.size ? `${selectedPrefs.size} Selected` : "Tap Options Below";
    });
  }

  /* ==================== 7. CUSTOMER BOOKINGS: FLIP CHECK-IN PIN PASS (QUEUE #5, #14, #74) ==================== */
  function enhanceCustomerView() {
    const nv = document.querySelector(".next-visit");
    if (!nv || nv.dataset.flipReady === "1") return;
    nv.dataset.flipReady = "1";
    nv.classList.add("flip-3d-pass");
    const origHtml = nv.innerHTML;
    const pinMatch = origHtml.match(/<strong>(\d{4})<\/strong>/);
    const pinCode = pinMatch ? pinMatch[1] : "LIVE";
    nv.innerHTML = `
      <div class="nv-flipper">
        <div class="nv-side nv-front">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span class="nv-countdown-pill"><span class="bell-swing-ico">🔔</span> Live Check-In Pass</span>
            <span style="font-size:11px;opacity:0.75">Click to flip PIN ↻</span>
          </div>
          ${origHtml}
        </div>
        <div class="nv-side nv-back">
          <span style="font-size:10px;font-weight:800;letter-spacing:0.14em;background:#140c08;color:#fa9753;padding:4px 10px;border-radius:999px">SALON CHECK-IN PIN</span>
          <div class="mono-pin-digits">${pinCode}</div>
          <span style="font-size:12px;font-weight:700">Show at reception · Click card to flip back</span>
        </div>
      </div>
    `;
    nv.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      nv.querySelector(".nv-flipper")?.classList.toggle("flipped");
    });
  }

  /* ==================== 8. OWNER & BARBER OPS WIDGETS (#43, #69–#73, #82, #85) ==================== */
  function enhanceManagerOps(mode) {
    const statsEl = document.querySelector("#app-content > .stats");
    if (!statsEl || document.getElementById("fm-manager-ops")) return;
    const box = document.createElement("section");
    box.id = "fm-manager-ops";
    box.className = "lux-module-box";
    if (mode === "owner") {
      box.innerHTML = `
        <div class="lux-module-head">
          <div><div class="eyebrow">Owner Quick Live Controls</div><h3>3D Studio Floor &amp; Counter Status</h3></div>
          <span class="lux-tag" id="fm-owner-op-tag">${doorClosed ? "Chairs Full" : "Walk-Ins Open"} · 24m Avg ⚡</span>
        </div>
        <div class="lux-pill-row">
          <button type="button" class="lux-3d-btn ${!doorClosed ? "on" : ""}" id="fm-door-flip">🚪 ${doorClosed ? "Sign: CHAIRS FULL (Flip)" : "Sign: OPEN FOR WALK-INS ↻"}</button>
          <button type="button" class="lux-3d-btn" id="fm-token-print">🖨 Print Walk-In Token (#A-${walkinTokenNum})</button>
          <button type="button" class="lux-3d-btn ${stockFull ? "on" : ""}" id="fm-stock-toggle">📦 ${stockFull ? "Stock: All Full ✓" : "Stock Alert: Wax 2 Left"}</button>
          <button type="button" class="lux-3d-btn on" id="fm-qr-stand-btn">📱 Desk QR Standee Ready</button>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div class="lux-module-head">
          <div><div class="eyebrow">Stylist / Barber Chair Floor</div><h3>1-Tap Shift &amp; Break Controls</h3></div>
          <span class="lux-tag" id="fm-barber-op-tag">${breakActive ? "On 15m Break" : "On Floor · Active"}</span>
        </div>
        <div class="lux-pill-row">
          <button type="button" class="lux-3d-btn ${!breakActive ? "on" : ""}" id="fm-break-toggle">${breakActive ? "☕ Resuming Floor (Tap)" : "🟢 Active at Chair (Tap for Break)"}</button>
        </div>
      `;
    }
    statsEl.parentNode.insertBefore(box, statsEl.nextSibling);
    box.addEventListener("click", (e) => {
      if (e.target.id === "fm-door-flip") {
        doorClosed = !doorClosed;
        e.target.classList.toggle("on", !doorClosed);
        e.target.textContent = doorClosed ? "🚪 Sign: CHAIRS FULL (Flip)" : "🚪 Sign: OPEN FOR WALK-INS ↻";
        document.getElementById("fm-owner-op-tag").textContent = `${doorClosed ? "Chairs Full" : "Walk-Ins Open"} · 24m Avg ⚡`;
      } else if (e.target.id === "fm-token-print") {
        walkinTokenNum += 1;
        e.target.textContent = `🖨 Issued Walk-In Token #A-${walkinTokenNum} ✓`;
      } else if (e.target.id === "fm-stock-toggle") {
        stockFull = !stockFull;
        e.target.classList.toggle("on", stockFull);
        e.target.textContent = stockFull ? "📦 Stock: All Full ✓" : "📦 Stock Alert: Wax 2 Left";
      } else if (e.target.id === "fm-break-toggle") {
        breakActive = !breakActive;
        e.target.classList.toggle("on", !breakActive);
        e.target.textContent = breakActive ? "☕ Resuming Floor (Tap)" : "🟢 Active at Chair (Tap for Break)";
        document.getElementById("fm-barber-op-tag").textContent = breakActive ? "On 15m Break" : "On Floor · Active";
      }
    });
  }

  /* ==================== 9. CHECKOUT SAFE ENHANCERS (SYNC SELECTED PREFS TO BOOKING NOTE) ==================== */
  function syncPrefsToCheckoutNote() {
    const noteEl = document.getElementById("booking-note");
    if (!noteEl || selectedPrefs.size === 0) return;
    const summary = Array.from(selectedPrefs.values()).join(", ");
    if (!noteEl.value.includes(summary)) {
      noteEl.value = noteEl.value ? `${noteEl.value.trim()} | Preferences: ${summary}` : `Preferences: ${summary}`;
    }
  }

  function enforceProfileFilters(profile) {
    document.querySelectorAll('.filter-chip[data-filter-chip="bridal"]').forEach((el) => {
      el.hidden = profile === "male";
    });
    document.querySelectorAll('.filter-chip[data-filter-chip="fade"]').forEach((el) => {
      el.hidden = profile === "female";
    });
    document.querySelectorAll(".shortcut-pill[data-category-shortcut]").forEach((el) => {
      const k = String(el.dataset.categoryShortcut || "").toLowerCase();
      if (profile === "male" && (k.includes("bridal") || k.includes("nail") || k.includes("wax") || k.includes("layer"))) {
        el.hidden = true;
      } else if (profile === "female" && (k.includes("beard") || k === "fade" || k.includes("hotshave"))) {
        el.hidden = true;
      } else {
        el.hidden = false;
      }
    });
  }

  window.FadeLuxury3D = {
    init() {
      initPointerSpotlight();
    },
    onRender(ctx = {}) {
      const profile = activeProfileMode(ctx);
      syncFloatingCartDock();
      enforceProfileFilters(profile);
      if (ctx.view === "shops" || !ctx.currentUser) {
        enhanceCategoryRail(profile);
        enhanceExplore(ctx, profile);
      }
      if (ctx.view === "shop-detail") {
        enhanceShopDetail(profile);
      }
      if (ctx.view === "customer") {
        enhanceCustomerView();
      }
      if (ctx.view === "owner" || ctx.view === "barber") {
        enhanceManagerOps(ctx.view);
      }
    },
    onCheckoutOpen(ctx = {}) {
      syncPrefsToCheckoutNote();
      syncFloatingCartDock();
    },
    onCartSync() {
      syncFloatingCartDock();
    },
  };
})();
