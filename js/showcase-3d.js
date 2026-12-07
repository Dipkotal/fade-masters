(() => {
  "use strict";

  const canvas = document.getElementById("studio-3d-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const hudCards = Array.from(document.querySelectorAll("[data-hud-beat]"));
  const chapterBtns = Array.from(document.querySelectorAll("[data-jump-chapter]"));
  const scrollBeats = Array.from(document.querySelectorAll(".scroll-beat"));
  const builderSection = document.getElementById("builder-section");
  const scrubberFill = document.getElementById("scrubber-fill");
  const scrubberPct = document.getElementById("scrubber-pct");
  const scrubberLabel = document.getElementById("scrubber-chapter-label");
  const motionToggle = document.getElementById("studio-motion-toggle");
  const metricGuard = document.getElementById("metric-guard");
  const specGuardName = document.getElementById("spec-guard-name");
  const metricTemp = document.getElementById("metric-temp");
  const vaporFill = document.getElementById("vapor-gauge-fill");
  const vaporText = document.getElementById("vapor-gauge-text");

  const CHAPTER_LABELS = [
    "01 // ARCHITECTURE",
    "02 // SPECIFICATIONS · THE FADE",
    "03 // 42°C STEAM & BLADE",
    "04 // BUILD YOUR GROOMING PASS",
  ];

  const reducedMotionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  let motionPaused = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  if (motionPaused && motionToggle) motionToggle.textContent = "Resume Motion";

  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      motionPaused = !motionPaused;
      motionToggle.textContent = motionPaused ? "Resume Motion" : "Pause Motion";
      if (!motionPaused) requestTick();
      renderScene(performance.now());
    });
  }

  // Interactive Builder Cart
  const SERVICE_CATALOG = {
    haircut: { name: "Signature Skin Fade", price: 299, mins: 35 },
    beardshape: { name: "Precision Beard Shape", price: 149, mins: 20 },
    faceclean: { name: "42°C Charcoal Detox Steam", price: 399, mins: 30 },
  };
  const selected = new Set(["haircut"]);

  function syncBuilderDock() {
    let total = 0;
    let mins = 0;
    document.querySelectorAll(".builder-card").forEach((card) => {
      const id = card.getAttribute("data-service-id");
      const active = selected.has(id);
      card.classList.toggle("is-selected", active);
      const btn = card.querySelector("[data-toggle-service]");
      if (btn) btn.textContent = active ? "✓ ADDED TO PASS" : "+ ADD TO PASS";
      if (active && SERVICE_CATALOG[id]) {
        total += SERVICE_CATALOG[id].price;
        mins += SERVICE_CATALOG[id].mins;
      }
    });
    const dockCount = document.getElementById("dock-count");
    const dockPrice = document.getElementById("dock-price");
    const dockLink = document.getElementById("dock-book-link");
    if (dockCount) dockCount.textContent = `${selected.size} service${selected.size === 1 ? "" : "s"} · ${mins} min`;
    if (dockPrice) dockPrice.textContent = `₹${total}`;
    if (dockLink) {
      const ids = Array.from(selected).join(",");
      dockLink.href = ids ? `./?pass=${encodeURIComponent(ids)}` : "./";
    }
  }

  document.querySelectorAll("[data-toggle-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-toggle-service");
      if (!id) return;
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      syncBuilderDock();
    });
  });
  syncBuilderDock();

  // Chapter Jump Buttons
  chapterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-jump-chapter") || 0);
      const target = idx === 3 ? builderSection : scrollBeats[idx];
      if (target) target.scrollIntoView({ behavior: motionPaused ? "auto" : "smooth", block: "start" });
    });
  });

  // Viewport & Scroll State
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let scrollProgress = 0; // 0..1 across track
  let smoothScroll = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", () => {
    resize();
    renderScene(performance.now());
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, height) - 0.5) * 2;
      if (motionPaused) renderScene(performance.now());
    },
    { passive: true },
  );

  const supportsNativeScrollTimeline =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-timeline: scroll()") &&
    CSS.supports("animation-range: 0% 100%");

  function updateScroll() {
    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const trackMax = Math.max(1, (scrollBeats.length - 0.15) * window.innerHeight);
    const y = window.scrollY || 0;
    scrollProgress = Math.max(0, Math.min(1, y / trackMax));

    const totalPct = Math.round((Math.max(0, Math.min(1, y / docMax))) * 100);
    if (scrubberPct) scrubberPct.textContent = `${String(totalPct).padStart(2, "0")}%`;
    if (!supportsNativeScrollTimeline && scrubberFill) {
      scrubberFill.style.transform = `scaleX(${Math.max(0, Math.min(1, y / docMax))})`;
    }

    // Determine active chapter 0..3
    let beatIdx = 0;
    if (builderSection && builderSection.getBoundingClientRect().top <= window.innerHeight * 0.55) {
      beatIdx = 3;
    } else if (scrollProgress >= 0.62) {
      beatIdx = 2;
    } else if (scrollProgress >= 0.28) {
      beatIdx = 1;
    }

    hudCards.forEach((card) => {
      const cardBeat = Number(card.getAttribute("data-hud-beat"));
      card.classList.toggle("is-visible", cardBeat === beatIdx);
    });
    chapterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-jump-chapter")) === beatIdx);
    });
    if (scrubberLabel) scrubberLabel.textContent = CHAPTER_LABELS[beatIdx] || CHAPTER_LABELS[0];

    // Update kinetic HUD telemetry
    if (metricGuard && specGuardName) {
      const localP = Math.max(0, Math.min(1, (scrollProgress - 0.25) / 0.4));
      const mm = (0.5 + localP * 1.5).toFixed(1);
      metricGuard.textContent = mm;
      specGuardName.textContent = Number(mm) < 1.0 ? "#0.5 SKIN FADE" : Number(mm) < 1.6 ? "#1 SHADOW TAPER" : "#2 CLASSIC BLEND";
    }
    if (metricTemp && vaporFill && vaporText) {
      const tempP = Math.max(0, Math.min(1, (scrollProgress - 0.58) / 0.42));
      const deg = Math.round(38 + tempP * 6);
      metricTemp.textContent = String(deg);
      vaporFill.style.height = `${Math.round(45 + tempP * 50)}%`;
      vaporText.textContent = deg >= 42 ? "PEAK 42°C+" : "WARMING";
    }
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // 3D Geometry Helpers (Sculpted Matte Clipper Mesh)
  function createBoxMesh(cx, cy, cz, sx, sy, sz, colorBase, roughness = 0.4, accent = false) {
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    const verts = [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz],
    ];
    const faces = [
      [0, 3, 2, 1], // back
      [4, 5, 6, 7], // front
      [0, 1, 5, 4], // top
      [3, 7, 6, 2], // bottom
      [0, 4, 7, 3], // left
      [1, 2, 6, 5], // right
    ];
    return { verts, faces, colorBase, roughness, accent };
  }

  function rotPoint([x, y, z], rx, ry, rz) {
    // Rotate X
    const cy = Math.cos(rx), sy = Math.sin(rx);
    let y1 = y * cy - z * sy;
    let z1 = y * sy + z * cy;
    // Rotate Y
    const cx = Math.cos(ry), sx = Math.sin(ry);
    let x2 = x * cx + z1 * sx;
    let z2 = -x * sx + z1 * cx;
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    let x3 = x2 * cz - y1 * sz;
    let y3 = x2 * sz + y1 * cz;
    return [x3, y3, z2];
  }

  function norm([ax, ay, az], [bx, by, bz], [cx, cy, cz]) {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    return [nx / len, ny / len, nz / len];
  }

  // Floating ember + steam particle pool
  const particles = Array.from({ length: 68 }, (_, idx) => ({
    x: (Math.random() - 0.5) * 900,
    y: Math.random() * 540 - 140,
    r: idx < 38 ? Math.random() * 2.2 + 0.8 : Math.random() * 44 + 18,
    vy: idx < 38 ? -(Math.random() * 0.9 + 0.45) : -(Math.random() * 0.55 + 0.25),
    vx: (Math.random() - 0.5) * 0.4,
    alpha: idx < 38 ? Math.random() * 0.7 + 0.25 : Math.random() * 0.08 + 0.02,
    isSteam: idx >= 38,
    phase: Math.random() * Math.PI * 2,
  }));

  function buildClipperParts(explodeOffset, leverShift) {
    const parts = [
      // Main stealth anodized chassis
      createBoxMesh(0, 12, 0, 72, 168, 44, [26, 20, 18], 0.45),
      // Ergonomic grip spine
      createBoxMesh(0, 26, -18, 60, 130, 18, [18, 13, 12], 0.6),
      // Brushed copper emblem ring
      createBoxMesh(0, -14, 21, 50, 74, 6, [215, 118, 46], 0.2, true),
      // Gold badge accent
      createBoxMesh(0, -26, 25, 22, 22, 4, [255, 205, 120], 0.15, true),
      // Neck collar
      createBoxMesh(0, -76 - explodeOffset * 0.35, 2, 78, 18, 40, [145, 92, 54], 0.25, true),
      // Titanium fixed blade backing
      createBoxMesh(0, -96 - explodeOffset * 0.75, 4, 86, 26, 12, [196, 198, 204], 0.12),
      // Taper lever (slides with guard scroll!)
      createBoxMesh(-42, -54 + leverShift, 6, 10, 34, 14, [255, 168, 76], 0.18, true),
    ];

    // Serrated blade teeth along top edge
    for (let i = -3; i <= 3; i++) {
      parts.push(
        createBoxMesh(i * 11, -114 - explodeOffset * 1.1, 6, 6, 18, 8, [225, 228, 234], 0.1),
      );
    }
    return parts;
  }

  function renderScene(now) {
    const t = now * 0.001;
    smoothPtrX += (pointerX - smoothPtrX) * 0.08;
    smoothPtrY += (pointerY - smoothPtrY) * 0.08;
    smoothScroll += (scrollProgress - smoothScroll) * 0.1;

    ctx.clearRect(0, 0, width, height);

    const cx = width >= 900 ? width * 0.64 : width * 0.5;
    const cy = width >= 900 ? height * 0.48 : height * 0.36;
    const fov = Math.min(width, height) * 0.92;

    // 1. Sizzling / Glowing Ember Plinth Cone
    const glowIntensity = 0.65 + smoothScroll * 0.35;
    const stageGrad = ctx.createRadialGradient(cx, cy + 165, 10, cx, cy + 165, 290);
    stageGrad.addColorStop(0, `rgba(255, 145, 48, ${0.42 * glowIntensity})`);
    stageGrad.addColorStop(0.45, `rgba(218, 74, 18, ${0.18 * glowIntensity})`);
    stageGrad.addColorStop(1, "rgba(8, 5, 4, 0)");
    ctx.fillStyle = stageGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 165, 290, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing studio floor rings
    ctx.save();
    ctx.strokeStyle = `rgba(255, 166, 82, ${0.22 + smoothScroll * 0.18})`;
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 3; r++) {
      const rx = 115 + r * 58;
      const ry = rx * 0.27;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 165, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Steam Plumes & Rising Studio Embers
    const steamBoost = Math.max(0.15, (smoothScroll - 0.35) * 1.5);
    particles.forEach((p) => {
      if (!motionPaused) {
        p.y += p.vy * (p.isSteam ? 1 + steamBoost * 1.3 : 1);
        p.x += p.vx + Math.sin(t + p.phase) * 0.25;
        if (p.y < -300) {
          p.y = 210;
          p.x = (Math.random() - 0.5) * 520;
        }
      }
      const px = cx + p.x;
      const py = cy + p.y;
      if (p.isSteam) {
        const g = ctx.createRadialGradient(px, py, 2, px, py, p.r * (0.9 + steamBoost * 0.4));
        g.addColorStop(0, `rgba(255, 168, 92, ${p.alpha * (0.5 + steamBoost)})`);
        g.addColorStop(1, "rgba(255, 110, 40, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, p.r * (0.9 + steamBoost * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 206, 128, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3. Sculpted 3D Assembly Transform driven by Scroll + Mouse Parallax
    const hoverBob = motionPaused ? 0 : Math.sin(t * 1.5) * 8;
    const rotY = -0.45 + smoothScroll * Math.PI * 1.45 + smoothPtrX * 0.38 + (motionPaused ? 0 : Math.sin(t * 0.5) * 0.08);
    const rotX = 0.22 + Math.sin(smoothScroll * Math.PI) * 0.28 - smoothPtrY * 0.24;
    const rotZ = -0.18 + smoothScroll * 0.32;

    // Explode blade teeth during chapter 2 ("Specifications")
    const explodeFactor = Math.sin(Math.min(1, Math.max(0, (smoothScroll - 0.15) / 0.65)) * Math.PI);
    const explodeOffset = explodeFactor * 28;
    const leverShift = smoothScroll * 18;

    // Orbital Gyroscopic Ring (around clipper)
    ctx.save();
    ctx.translate(cx, cy + hoverBob);
    ctx.rotate(rotZ * 0.5);
    ctx.strokeStyle = "rgba(255, 186, 108, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 168, 54 + Math.abs(Math.sin(rotX)) * 32, rotY * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Build and project 3D faces
    const lightDir = [0.55, -0.55, 0.62];
    const rimDir = [-0.7, 0.2, 0.45];
    const lLen = Math.hypot(...lightDir);
    const rLen = Math.hypot(...rimDir);
    const L = lightDir.map((v) => v / lLen);
    const R = rimDir.map((v) => v / rLen);

    const renderFaces = [];
    const parts = buildClipperParts(explodeOffset, leverShift);

    parts.forEach((part) => {
      const transformed = part.verts.map((v) => {
        const p = rotPoint(v, rotX, rotY, rotZ);
        const scale = fov / (fov + 460 - p[2]);
        return {
          world: p,
          sx: cx + p[0] * scale,
          sy: cy + hoverBob + p[1] * scale,
          z: p[2],
        };
      });

      part.faces.forEach((f) => {
        const p0 = transformed[f[0]].world;
        const p1 = transformed[f[1]].world;
        const p2 = transformed[f[2]].world;
        const n = norm(p0, p1, p2);
        // Backface cull relative to camera at +Z
        if (n[2] <= -0.08) return;

        const avgZ = (transformed[f[0]].z + transformed[f[1]].z + transformed[f[2]].z + transformed[f[3]].z) * 0.25;
        const diff = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
        const rim = Math.max(0, n[0] * R[0] + n[1] * R[1] + n[2] * R[2]);
        const spec = Math.pow(Math.max(0, diff), part.accent ? 8 : 14);

        const [br, bg, bb] = part.colorBase;
        const rCol = Math.min(255, Math.round(br * (0.28 + diff * 0.95) + rim * 120 + spec * 140));
        const gCol = Math.min(255, Math.round(bg * (0.25 + diff * 0.9) + rim * 55 + spec * 110));
        const bCol = Math.min(255, Math.round(bb * (0.22 + diff * 0.85) + rim * 16 + spec * 80));

        renderFaces.push({
          pts: f.map((idx) => transformed[idx]),
          depth: avgZ,
          fill: `rgb(${rCol}, ${gCol}, ${bCol})`,
          stroke: part.accent ? "rgba(255, 214, 146, 0.45)" : "rgba(255, 175, 108, 0.16)",
        });
      });
    });

    renderFaces.sort((a, b) => a.depth - b.depth);
    renderFaces.forEach((face) => {
      ctx.beginPath();
      ctx.moveTo(face.pts[0].sx, face.pts[0].sy);
      for (let i = 1; i < face.pts.length; i++) {
        ctx.lineTo(face.pts[i].sx, face.pts[i].sy);
      }
      ctx.closePath();
      ctx.fillStyle = face.fill;
      ctx.fill();
      ctx.strokeStyle = face.stroke;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });

    // Precision Laser Spec Callout Line when Chapter 2 active
    if (smoothScroll > 0.2 && smoothScroll < 0.72) {
      const alpha = Math.sin(((smoothScroll - 0.2) / 0.52) * Math.PI);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 200, 118, ${alpha * 0.65})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 48, cy + hoverBob - 108);
      ctx.lineTo(cx - 145, cy + hoverBob - 135);
      ctx.lineTo(cx - 210, cy + hoverBob - 135);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 212, 132, ${alpha})`;
      ctx.beginPath();
      ctx.arc(cx - 48, cy + hoverBob - 108, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  let rafId = 0;
  function tick(now) {
    renderScene(now);
    if (!motionPaused) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }
  function requestTick() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  renderScene(performance.now());
  if (!motionPaused) requestTick();
})();
