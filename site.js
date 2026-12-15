(function () {
  const safeSite = typeof SITE !== "undefined" ? SITE : { name: "ARCH.SKP", tagline: "" };
  const safeModels = typeof MODELS !== "undefined" && Array.isArray(MODELS) ? MODELS : [];
  const defaultCats = ["Kiến trúc", "Nội thất", "Plugin SketchUp", "Lisp CAD", "Other"];
  const safeCategories =
    typeof CATEGORIES !== "undefined" && Array.isArray(CATEGORIES) && CATEGORIES.length
      ? CATEGORIES
      : defaultCats;

  // ---------- High-Impact Depth Light-Trails, Volumetric Beams & Bokeh ----------
  (function initDepthLightMotion() {
    const canvas = document.getElementById("archCanvas");
    const bgPhoto = document.getElementById("bgPhoto");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    const pointer = { x: 0.65, y: 0.48, tx: 0.65, ty: 0.48, active: false };

    // 96 multi-depth luminous bokeh & ember particles (far -> mid -> near)
    const motes = Array.from({ length: 96 }, (_, i) => {
      const z = 0.2 + ((i * 23) % 100) / 115;
      return {
        x: (i * 0.173 + 0.03) % 1,
        y: (i * 0.269 + 0.05) % 1,
        z: z,
        r: 1.0 + ((i * 11) % 10) * 0.38,
        vx: (i % 4 === 0 ? -1 : 1) * (0.00025 + (i % 7) * 0.00014),
        vy: -0.00022 - (i % 6) * 0.00012,
        phase: i * 0.85,
        hue: i % 5 === 0 ? "cool" : "gold"
      };
    });

    // 18 dynamic sweeping architectural light-trails (multi-lane, bi-directional)
    const basePaths = [
      { x0: 0.54, y0: 1.04, x1: 0.78, y1: 0.72, x2: 1.08, y2: 0.42 },
      { x0: 0.60, y0: 1.05, x1: 0.84, y1: 0.68, x2: 1.08, y2: 0.36 },
      { x0: 0.48, y0: 1.02, x1: 0.74, y1: 0.78, x2: 1.06, y2: 0.54 },
      { x0: 0.66, y0: 1.03, x1: 0.88, y1: 0.64, x2: 1.08, y2: 0.30 },
      { x0: 1.06, y0: 0.48, x1: 0.78, y1: 0.68, x2: 0.46, y2: 1.04 },
      { x0: 1.06, y0: 0.58, x1: 0.74, y1: 0.74, x2: 0.42, y2: 1.02 },
      { x0: 0.44, y0: 0.48, x1: 0.76, y1: 0.34, x2: 0.94, y2: -0.04 },
      { x0: 0.48, y0: 0.44, x1: 0.80, y1: 0.28, x2: 0.98, y2: -0.04 },
      { x0: 0.96, y0: 0.02, x1: 0.78, y1: 0.32, x2: 0.42, y2: 0.52 },
      { x0: 1.06, y0: 0.64, x1: 0.70, y1: 0.56, x2: 0.36, y2: 0.66 },
      { x0: 0.36, y0: 0.62, x1: 0.72, y1: 0.52, x2: 1.06, y2: 0.58 },
      { x0: 0.58, y0: 1.06, x1: 0.82, y1: 0.75, x2: 1.06, y2: 0.48 },
      { x0: 0.70, y0: 1.04, x1: 0.92, y1: 0.70, x2: 1.08, y2: 0.40 },
      { x0: 1.08, y0: 0.38, x1: 0.86, y1: 0.62, x2: 0.56, y2: 1.04 },
      { x0: 0.40, y0: 0.52, x1: 0.70, y1: 0.40, x2: 1.04, y2: 0.22 },
      { x0: 0.52, y0: 1.04, x1: 0.76, y1: 0.80, x2: 1.04, y2: 0.62 },
      { x0: 0.88, y0: -0.02, x1: 0.74, y1: 0.36, x2: 0.54, y2: 0.56 },
      { x0: 0.62, y0: 1.04, x1: 0.85, y1: 0.66, x2: 1.06, y2: 0.34 }
    ];

    const streams = basePaths.map((p, i) => ({
      x0: p.x0,
      y0: p.y0,
      x1: p.x1,
      y1: p.y1,
      x2: p.x2,
      y2: p.y2,
      speed: 0.32 + (i % 5) * 0.14,
      offset: (i * 0.19) % 1.4,
      len: 0.22 + (i % 4) * 0.07,
      width: 1.6 + (i % 3) * 1.0,
      warm: i % 4 !== 1,
      flare: i % 2 === 0
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth || document.documentElement.clientWidth || 1280;
      height = window.innerHeight || document.documentElement.clientHeight || 720;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!width || !height) return;
        pointer.tx = e.clientX / width;
        pointer.ty = e.clientY / height;
        pointer.active = true;
      },
      { passive: true }
    );

    function quadPoint(p0, p1, p2, tVal) {
      const inv = 1 - tVal;
      return inv * inv * p0 + 2 * inv * tVal * p1 + tVal * tVal * p2;
    }

    function drawStarFlare(x, y, size, alpha) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, size * 2.8);
      g.addColorStop(0, "rgba(255, 248, 228, " + alpha.toFixed(3) + ")");
      g.addColorStop(0.28, "rgba(255, 200, 118, " + (alpha * 0.6).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255, 180, 90, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, size * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal anamorphic lens streak
      ctx.strokeStyle = "rgba(255, 232, 185, " + (alpha * 0.55).toFixed(3) + ")";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x - size * 3.8, y);
      ctx.lineTo(x + size * 3.8, y);
      ctx.stroke();
    }

    function drawFrame() {
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      const ox = (pointer.x - 0.5) * 38;
      const oy = (pointer.y - 0.5) * 24;

      // Dynamic 3D camera parallax + breathing drift on the architectural photo
      if (bgPhoto) {
        const driftX = Math.sin(time * 0.28) * 14 - ox * 0.85;
        const driftY = Math.cos(time * 0.22) * 9 - oy * 0.7;
        const zoom = 1.07 + Math.sin(time * 0.18) * 0.015;
        bgPhoto.style.transform =
          "translate3d(" + driftX.toFixed(1) + "px, " + driftY.toFixed(1) + "px, 0) scale(" + zoom.toFixed(4) + ")";
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // 1. Sweeping Volumetric Light Shafts (God Rays) across skyline
      for (let r = 0; r < 3; r++) {
        const sweep = Math.sin(time * (0.26 + r * 0.09) + r * 2.1);
        const rayX = width * (0.48 + r * 0.2) + sweep * width * 0.14 - ox * 0.5;
        const rayW = width * (0.12 + r * 0.04);
        const rayAlpha = 0.055 + (Math.sin(time * 0.7 + r * 1.7) * 0.5 + 0.5) * 0.05;

        ctx.save();
        ctx.translate(rayX, -height * 0.1);
        ctx.rotate(-0.34 + sweep * 0.08);
        const rayGrad = ctx.createLinearGradient(0, 0, 0, height * 1.35);
        rayGrad.addColorStop(0, "rgba(255, 214, 145, " + rayAlpha.toFixed(3) + ")");
        rayGrad.addColorStop(0.55, "rgba(232, 166, 86, " + (rayAlpha * 0.45).toFixed(3) + ")");
        rayGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rayGrad;
        ctx.fillRect(-rayW * 0.5, 0, rayW, height * 1.35);
        ctx.restore();
      }

      // 2. Pulsing Atmospheric Golden Bloom & Cursor Light Aura
      const pulse = 0.8 + Math.sin(time * 1.4) * 0.2;
      const bloomX = width * 0.78 - ox * 0.6;
      const bloomY = height * 0.62 - oy * 0.6;
      const bloom = ctx.createRadialGradient(
        bloomX,
        bloomY,
        10,
        bloomX,
        bloomY,
        Math.max(width, height) * 0.5
      );
      bloom.addColorStop(0, "rgba(255, 198, 114, " + (0.24 * pulse).toFixed(3) + ")");
      bloom.addColorStop(0.45, "rgba(225, 138, 62, " + (0.09 * pulse).toFixed(3) + ")");
      bloom.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);

      if (pointer.active) {
        const cx = pointer.x * width;
        const cy = pointer.y * height;
        const cursorGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 240);
        cursorGlow.addColorStop(0, "rgba(255, 214, 148, 0.16)");
        cursorGlow.addColorStop(0.5, "rgba(230, 165, 86, 0.05)");
        cursorGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = cursorGlow;
        ctx.fillRect(cx - 240, cy - 240, 480, 480);
      }

      // 3. High-Speed Double-Layer Glowing Light-Trails + Headlight Flares
      streams.forEach((s) => {
        const cycle = (time * s.speed + s.offset) % 1.45;
        const tail = Math.max(0, cycle - s.len);
        const head = Math.min(1, cycle);
        if (head <= tail + 0.005) return;

        const x0 = s.x0 * width - ox * 0.9;
        const y0 = s.y0 * height - oy * 0.9;
        const x1 = s.x1 * width - ox * 1.25;
        const y1 = s.y1 * height - oy * 1.25;
        const x2 = s.x2 * width - ox * 0.7;
        const y2 = s.y2 * height - oy * 0.7;

        const steps = 20;
        for (let k = 0; k < steps; k++) {
          const tA = tail + ((head - tail) * k) / steps;
          const tB = tail + ((head - tail) * (k + 1)) / steps;
          const ax = quadPoint(x0, x1, x2, tA);
          const ay = quadPoint(y0, y1, y2, tA);
          const bx = quadPoint(x0, x1, x2, tB);
          const by = quadPoint(y0, y1, y2, tB);

          const ratio = (k + 1) / steps;
          const intensity = Math.pow(ratio, 1.35) * Math.sin(Math.min(1, head) * Math.PI);

          // Outer warm amber aura
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = s.warm
            ? "rgba(255, 178, 86, " + (intensity * 0.42).toFixed(3) + ")"
            : "rgba(210, 230, 255, " + (intensity * 0.28).toFixed(3) + ")";
          ctx.lineWidth = s.width * 3.4 * (0.4 + ratio * 0.8);
          ctx.lineCap = "round";
          ctx.stroke();

          // Inner razor-bright core
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = s.warm
            ? "rgba(255, 245, 220, " + (intensity * 0.92).toFixed(3) + ")"
            : "rgba(245, 250, 255, " + (intensity * 0.78).toFixed(3) + ")";
          ctx.lineWidth = s.width * (0.4 + ratio * 0.75);
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Bright leading star flare at the head of fast trails
        if (s.flare && cycle < 1.02) {
          const hx = quadPoint(x0, x1, x2, head);
          const hy = quadPoint(y0, y1, y2, head);
          const headAlpha = Math.sin(head * Math.PI) * 0.85;
          if (headAlpha > 0.05) {
            drawStarFlare(hx, hy, 5 + s.width * 1.4, headAlpha);
          }
        }
      });

      // 4. Multi-Depth Floating Luminous Bokeh & Golden Sparks
      motes.forEach((m) => {
        m.x = (m.x + m.vx * (0.6 + m.z) + 1) % 1;
        m.y = (m.y + m.vy * (0.6 + m.z) + 1) % 1;

        const px = m.x * width - ox * m.z * 1.85;
        const py = m.y * height - oy * m.z * 1.85;
        const twinkle = 0.35 + 0.65 * (Math.sin(time * 2.6 + m.phase) * 0.5 + 0.5);
        const radius = m.r * (0.75 + m.z * 1.25);
        const alpha = (0.18 + m.z * 0.5) * twinkle;

        const g = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.8);
        if (m.hue === "cool") {
          g.addColorStop(0, "rgba(235, 244, 255, " + alpha.toFixed(3) + ")");
          g.addColorStop(0.4, "rgba(170, 200, 245, " + (alpha * 0.32).toFixed(3) + ")");
          g.addColorStop(1, "rgba(170, 200, 245, 0)");
        } else {
          g.addColorStop(0, "rgba(255, 238, 196, " + alpha.toFixed(3) + ")");
          g.addColorStop(0.4, "rgba(240, 172, 86, " + (alpha * 0.42).toFixed(3) + ")");
          g.addColorStop(1, "rgba(240, 172, 86, 0)");
        }

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, radius * 3.8, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalCompositeOperation = "source-over";
      time += 0.018;
      requestAnimationFrame(drawFrame);
    }

    resize();
    drawFrame();
  })();

  // ---------- Bilingual (VI / EN) Dictionary & State ----------
  const I18N = {
    vi: {
      nav_library: "Thư viện",
      nav_guide: "Hướng dẫn",
      nav_faq: "Hỏi đáp",
      nav_about: "Giới thiệu",
      nav_contact: "Liên hệ",
      hero_eyebrow: "01 / ARCHIVE STUDIO",
      hero_title: "Thư viện tài nguyên<br>kiến trúc",
      hero_desc: "Thư viện model SketchUp, Plugin, Lisp CAD & Tài nguyên kiến trúc chọn lọc, chia sẻ miễn phí",
      stat_total: "Tổng tài nguyên:",
      stat_visits: "Truy cập:",
      stat_format: "Định dạng:",
      search_placeholder: "Tìm nhanh theo tên, định dạng, từ khóa...",
      search_btn: "Tìm kiếm",
      tag_label: "Thẻ phổ biến:",
      scroll_hint: "Cuộn xuống để khám phá thư viện",
      all: "Tất cả",
      showing: "Hiển thị",
      items: "mục",
      empty_msg: "Chưa có tài nguyên nào phù hợp với từ khóa hoặc chuyên mục này.",
      reset_btn: "Xem tất cả thư viện",
      click_detail: "Chi tiết",
      dl_unit: "lượt tải",
      dl_from_drive: "Tải file ({fmt}) từ Google Drive",
      no_link: "Chưa có link tải",
      footer_note: "Chia sẻ tài nguyên Kiến trúc & SketchUp miễn phí.",
      copied: "Đã sao chép ",
      copy_fail: "Không thể tự sao chép",
      menu_open: "MENU",
      menu_close: "ĐÓNG",
      cat_map: {
        "Tất cả": "Tất cả",
        "Kiến trúc": "Kiến trúc",
        "Nội thất": "Nội thất",
        "Plugin SketchUp": "Plugin SketchUp",
        "Lisp CAD": "Lisp CAD",
        "Other": "Khác"
      }
    },
    en: {
      nav_library: "Library",
      nav_guide: "Guides",
      nav_faq: "FAQ",
      nav_about: "About",
      nav_contact: "Contact",
      hero_eyebrow: "01 / ARCHIVE STUDIO",
      hero_title: "Architectural<br>Resource Library",
      hero_desc: "Curated SketchUp models, Plugins, CAD Lisp & architectural assets shared for free",
      stat_total: "Total assets:",
      stat_visits: "Visits:",
      stat_format: "Formats:",
      search_placeholder: "Quick search by name, format, keyword...",
      search_btn: "Search",
      tag_label: "Popular tags:",
      scroll_hint: "Scroll down to explore the library",
      all: "All",
      showing: "Showing",
      items: "items",
      empty_msg: "No resources match this category or keyword.",
      reset_btn: "View all resources",
      click_detail: "Details",
      dl_unit: "downloads",
      dl_from_drive: "Download ({fmt}) via Google Drive",
      no_link: "Link unavailable",
      footer_note: "Free curated Architecture & SketchUp resources.",
      copied: "Copied ",
      copy_fail: "Cannot copy automatically",
      menu_open: "MENU",
      menu_close: "CLOSE",
      cat_map: {
        "Tất cả": "All",
        "Kiến trúc": "Architecture",
        "Nội thất": "Interior",
        "Plugin SketchUp": "SketchUp Plugins",
        "Lisp CAD": "CAD Lisp",
        "Other": "Other"
      }
    }
  };

  let currentLang = "vi";
  try {
    const savedLang = localStorage.getItem("arch_skp_lang");
    if (savedLang === "en" || savedLang === "vi") currentLang = savedLang;
  } catch (_) {}

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.vi[key] || key;
  }

  function translateCategory(cat) {
    const map = (I18N[currentLang] && I18N[currentLang].cat_map) || {};
    return map[cat] || cat;
  }

  document.querySelectorAll("[data-site-name]").forEach((el) => {
    el.textContent = safeSite.name || "ARCH.SKP";
  });

  // Mobile nav toggle
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.textContent = isOpen ? t("menu_close") : t("menu_open");
    });
  }

  // Toast helper
  let toastTimer = null;

  // Global counters (Abacus public counter API, no API key required)
  const COUNTER_NS = "dsd-sudo-github-io";
  const COUNTER_BASE = "https://abacus.jasoncameron.dev";
  const dlCache = Object.create(null);
  const dlPending = Object.create(null);

  function slugKey(name) {
    const clean = String(name || "item")
      .replace(/[đĐ]/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return "dl_" + (clean || "item");
  }

  function formatDlText(val) {
    const locale = currentLang === "en" ? "en-US" : "vi-VN";
    return typeof val === "number"
      ? val.toLocaleString(locale) + " " + t("dl_unit")
      : "— " + t("dl_unit");
  }

  function updateDlElements(key) {
    const text = formatDlText(dlCache[key]);
    document.querySelectorAll('[data-dl-key="' + key + '"]').forEach((el) => {
      el.textContent = text;
    });
  }

  function refreshAllDlElements() {
    Object.keys(dlCache).forEach(updateDlElements);
  }

  function fetchCounter(action, key, opts) {
    return fetch(COUNTER_BASE + "/" + action + "/" + COUNTER_NS + "/" + encodeURIComponent(key), opts)
      .then((res) => {
        if (res.status === 404) return 0;
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json().then((d) => (typeof d.value === "number" ? d.value : 0));
      });
  }

  function ensureDownloadCount(key) {
    if (typeof dlCache[key] === "number" || dlPending[key]) return;
    dlPending[key] = true;
    fetchCounter("get", key)
      .then((val) => {
        dlCache[key] = val;
        updateDlElements(key);
      })
      .catch(() => {})
      .finally(() => {
        delete dlPending[key];
      });
  }

  function trackDownload(key) {
    if (typeof dlCache[key] === "number") {
      dlCache[key] += 1;
      updateDlElements(key);
    }
    fetchCounter("hit", key, { keepalive: true })
      .then((val) => {
        dlCache[key] = val;
        updateDlElements(key);
      })
      .catch(() => {});
  }

  (function initVisitCounter() {
    const visitsEl = document.getElementById("siteVisits");
    let action = "hit";
    try {
      if (sessionStorage.getItem("arch_skp_visited")) {
        action = "get";
      } else {
        sessionStorage.setItem("arch_skp_visited", "1");
      }
    } catch (_) {}
    fetchCounter(action, "site_visits")
      .then((val) => {
        if (visitsEl) visitsEl.textContent = val.toLocaleString("vi-VN");
      })
      .catch(() => {});
  })();

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(t("copied") + label),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(t("copied") + label);
    } catch (e) {
      showToast(t("copy_fail"));
    }
    document.body.removeChild(ta);
  }

  function resolveCategory(model) {
    if (model.category && safeCategories.includes(model.category)) {
      return model.category;
    }
    if (Array.isArray(model.tags)) {
      for (const cat of safeCategories) {
        if (model.tags.some((tItem) => String(tItem).toLowerCase() === cat.toLowerCase())) {
          return cat;
        }
      }
    }
    return "Other";
  }

  function resolveFormat(model) {
    if (model.format && String(model.format).trim()) {
      return String(model.format).trim();
    }
    const cat = resolveCategory(model);
    if (cat === "Plugin SketchUp") return ".rbz";
    if (cat === "Lisp CAD") return ".lsp";
    if (cat === "Other") return ".zip";
    return ".skp";
  }

  function hasValidLink(link) {
    return typeof link === "string" && link.trim().toLowerCase().startsWith("https://");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyStaticI18n() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "hero_title") {
        el.innerHTML = t("hero_title");
        return;
      }
      if (key === "hero_desc" && currentLang === "vi" && safeSite.tagline) {
        el.textContent = safeSite.tagline;
        return;
      }
      if (I18N[currentLang] && I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.placeholder = t("search_placeholder");
    }

    const langToggle = document.getElementById("langToggle");
    if (langToggle) {
      langToggle.querySelectorAll("[data-lang]").forEach((span) => {
        span.classList.toggle("active", span.getAttribute("data-lang") === currentLang);
      });
    }

    if (menuBtn && navLinks) {
      menuBtn.textContent = navLinks.classList.contains("open") ? t("menu_close") : t("menu_open");
    }
  }

  // ---------- Library Page Logic ----------
  const gridEl = document.getElementById("modelGrid");
  let rerenderLibrary = null;

  if (gridEl) {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    const categoryBar = document.getElementById("categoryBar");
    const tagBar = document.getElementById("tagBar");
    const resultCount = document.getElementById("resultCount");
    const totalModelsEl = document.getElementById("totalModels");
    const librarySection = document.getElementById("librarySection");
    const modal = document.getElementById("quickViewModal");
    const modalClose = document.getElementById("modalClose");

    let activeCategory = "Tất cả";
    let activeTag = "Tất cả";
    let query = "";

    if (totalModelsEl) {
      totalModelsEl.textContent = String(safeModels.length).padStart(2, "0");
    }

    function scrollToLibrary() {
      if (librarySection) {
        librarySection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function countByCategory(cat) {
      if (cat === "Tất cả") return safeModels.length;
      return safeModels.filter((m) => resolveCategory(m) === cat).length;
    }

    function renderCategories() {
      if (!categoryBar) return;
      const cats = ["Tất cả", ...safeCategories];
      categoryBar.innerHTML = cats
        .map((cat) => {
          const cnt = countByCategory(cat);
          return (
            '<button type="button" class="cat-tab' +
            (cat === activeCategory ? " active" : "") +
            '" data-category="' +
            escapeHtml(cat) +
            '">' +
            "<span>" +
            escapeHtml(translateCategory(cat)) +
            "</span>" +
            '<span class="cat-count">' +
            cnt +
            "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    function renderTags() {
      if (!tagBar) return;
      const scopedModels =
        activeCategory === "Tất cả"
          ? safeModels
          : safeModels.filter((m) => resolveCategory(m) === activeCategory);

      const tagsSet = new Set();
      scopedModels.forEach((m) => {
        if (Array.isArray(m.tags)) {
          m.tags.forEach((tg) => {
            if (tg && String(tg).trim()) tagsSet.add(String(tg).trim());
          });
        }
      });

      const subTags = Array.from(tagsSet);
      if (!subTags.length) {
        tagBar.innerHTML = "";
        return;
      }

      tagBar.innerHTML =
        '<span class="tag-bar-label">' +
        escapeHtml(t("tag_label")) +
        "</span>" +
        subTags
          .map(
            (tag) =>
              '<button type="button" class="tag-btn' +
              (tag === activeTag ? " active" : "") +
              '" data-tag="' +
              escapeHtml(tag) +
              '">' +
              escapeHtml(tag) +
              "</button>"
          )
          .join("");
    }

    function openModal(model, indexNum) {
      if (!modal) return;
      const specsEl = document.getElementById("modalSpecs");
      const titleEl = document.getElementById("modalTitle");
      const descEl = document.getElementById("modalDesc");
      const tagsEl = document.getElementById("modalTags");
      const actionEl = document.getElementById("modalAction");

      const cat = resolveCategory(model);
      const fmt = resolveFormat(model);
      const dlKey = slugKey(model.name);

      specsEl.innerHTML =
        escapeHtml(
          "NO. " +
            String(indexNum).padStart(2, "0") +
            " · " +
            translateCategory(cat).toUpperCase() +
            " · " +
            (model.version || "Standard") +
            (model.size ? " · " + model.size : "")
        ) +
        ' · <span data-dl-key="' +
        escapeHtml(dlKey) +
        '">' +
        escapeHtml(formatDlText(dlCache[dlKey])) +
        "</span>";

      ensureDownloadCount(dlKey);
      titleEl.textContent = model.name || "Resource";
      descEl.textContent = model.desc || "";
      tagsEl.innerHTML = (model.tags || [])
        .map((tg) => '<span class="card-tag">' + escapeHtml(tg) + "</span>")
        .join("");

      if (hasValidLink(model.link)) {
        const dlLabel = t("dl_from_drive").replace("{fmt}", fmt);
        actionEl.innerHTML =
          '<a class="btn-download" data-dl-track="' +
          escapeHtml(dlKey) +
          '" href="' +
          escapeHtml(model.link.trim()) +
          '" target="_blank" rel="noopener noreferrer">' +
          "<span>" +
          escapeHtml(dlLabel) +
          "</span><span>↗</span></a>";
        const modalBtn = actionEl.querySelector("[data-dl-track]");
        if (modalBtn) {
          modalBtn.addEventListener("click", () => trackDownload(dlKey));
        }
      } else {
        actionEl.innerHTML =
          '<span class="btn-download disabled"><span>' +
          escapeHtml(t("no_link")) +
          "</span><span>—</span></span>";
      }

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    function renderModels() {
      const q = query.trim().toLowerCase();
      const filtered = safeModels
        .map((m, i) => ({ model: m, index: i + 1 }))
        .filter(({ model }) => {
          const cat = resolveCategory(model);
          const matchCat = activeCategory === "Tất cả" || cat === activeCategory;
          if (!matchCat) return false;
          const matchTag =
            activeTag === "Tất cả" ||
            (Array.isArray(model.tags) && model.tags.includes(activeTag));
          if (!matchTag) return false;
          if (!q) return true;
          const hay = [
            model.name,
            model.desc,
            cat,
            model.version,
            model.format,
            ...(Array.isArray(model.tags) ? model.tags : [])
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        });

      if (resultCount) {
        resultCount.textContent =
          t("showing") + " " + filtered.length + " / " + safeModels.length + " " + t("items");
      }

      if (!filtered.length) {
        gridEl.innerHTML =
          '<div class="empty-state">' +
          "<p>" +
          escapeHtml(t("empty_msg")) +
          "</p>" +
          '<button type="button" class="btn-secondary" id="resetFiltersBtn">' +
          escapeHtml(t("reset_btn")) +
          "</button>" +
          "</div>";
        const resetBtn = document.getElementById("resetFiltersBtn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            activeCategory = "Tất cả";
            activeTag = "Tất cả";
            query = "";
            if (searchInput) searchInput.value = "";
            if (searchClear) searchClear.classList.remove("visible");
            renderCategories();
            renderTags();
            renderModels();
          });
        }
        return;
      }

      gridEl.innerHTML = filtered
        .map(({ model, index }) => {
          const idx = String(index).padStart(2, "0");
          const fmt = resolveFormat(model);
          const dlKey = slugKey(model.name);
          ensureDownloadCount(dlKey);

          return (
            '<article class="model-card" tabindex="0" role="button" data-open-modal="' +
            (index - 1) +
            '">' +
            '<div class="card-minimal-top">' +
            '<span class="card-index">' +
            idx +
            "</span>" +
            '<span class="card-format-pill">' +
            escapeHtml(fmt) +
            "</span>" +
            "</div>" +
            '<h2 class="card-title">' +
            escapeHtml(model.name) +
            "</h2>" +
            '<div class="card-minimal-foot">' +
            '<span data-dl-key="' +
            escapeHtml(dlKey) +
            '">' +
            escapeHtml(formatDlText(dlCache[dlKey])) +
            "</span>" +
            '<span class="card-arrow">' +
            escapeHtml(t("click_detail")) +
            " →</span>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      gridEl.querySelectorAll("[data-open-modal]").forEach((card) => {
        const openHandler = () => {
          const i = Number(card.getAttribute("data-open-modal"));
          if (safeModels[i]) openModal(safeModels[i], i + 1);
        };
        card.addEventListener("click", openHandler);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openHandler();
          }
        });
      });
    }

    if (categoryBar) {
      categoryBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-tab");
        if (!btn) return;
        activeCategory = btn.getAttribute("data-category") || "Tất cả";
        activeTag = "Tất cả";
        renderCategories();
        renderTags();
        renderModels();
        scrollToLibrary();
      });
    }

    if (tagBar) {
      tagBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".tag-btn");
        if (!btn) return;
        const clickedTag = btn.getAttribute("data-tag") || "Tất cả";
        activeTag = activeTag === clickedTag ? "Tất cả" : clickedTag;
        renderTags();
        renderModels();
        scrollToLibrary();
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (searchInput) query = searchInput.value;
        renderModels();
        scrollToLibrary();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value;
        if (searchClear) {
          searchClear.classList.toggle("visible", query.length > 0);
        }
        renderModels();
      });
    }

    if (searchClear) {
      searchClear.addEventListener("click", () => {
        query = "";
        searchInput.value = "";
        searchClear.classList.remove("visible");
        renderModels();
        searchInput.focus();
      });
    }

    rerenderLibrary = () => {
      renderCategories();
      renderTags();
      renderModels();
      refreshAllDlElements();
    };

    renderCategories();
    renderTags();
    renderModels();
  }

  // Language switcher binding
  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      currentLang = currentLang === "vi" ? "en" : "vi";
      try {
        localStorage.setItem("arch_skp_lang", currentLang);
      } catch (_) {}
      applyStaticI18n();
      if (rerenderLibrary) rerenderLibrary();
    });
  }

  applyStaticI18n();

  // ---------- Contact Page Logic ----------
  const contactGrid = document.getElementById("contactGrid");
  if (contactGrid) {
    const cards = [];

    if (safeSite.email && safeSite.email.trim()) {
      const email = safeSite.email.trim();
      cards.push(
        '<div class="contact-card">' +
          '<span class="contact-label">01 / Email</span>' +
          '<div class="contact-value">' + escapeHtml(email) + "</div>" +
          '<div class="contact-actions">' +
          '<a class="contact-btn" href="mailto:' + escapeHtml(email) + '">Gửi email ↗</a>' +
          '<button type="button" class="contact-btn" data-copy="' + escapeHtml(email) + '" data-label="email">Sao chép</button>' +
          "</div></div>"
      );
    }

    if (safeSite.zalo && safeSite.zalo.trim()) {
      const rawZalo = safeSite.zalo.trim();
      const digits = rawZalo.replace(/[^0-9]/g, "");
      cards.push(
        '<div class="contact-card">' +
          '<span class="contact-label">02 / Zalo</span>' +
          '<div class="contact-value">' + escapeHtml(rawZalo) + "</div>" +
          '<div class="contact-actions">' +
          (digits ? '<a class="contact-btn" href="https://zalo.me/' + escapeHtml(digits) + '" target="_blank" rel="noopener noreferrer">Mở Zalo ↗</a>' : "") +
          '<button type="button" class="contact-btn" data-copy="' + escapeHtml(rawZalo) + '" data-label="số Zalo">Sao chép</button>' +
          "</div></div>"
      );
    }

    if (hasValidLink(safeSite.facebook)) {
      const fb = safeSite.facebook.trim();
      cards.push(
        '<div class="contact-card">' +
          '<span class="contact-label">03 / Facebook</span>' +
          '<div class="contact-value">Trang cá nhân / Fanpage</div>' +
          '<div class="contact-actions">' +
          '<a class="contact-btn" href="' + escapeHtml(fb) + '" target="_blank" rel="noopener noreferrer">Mở Facebook ↗</a>' +
          "</div></div>"
      );
    }

    contactGrid.innerHTML = cards.length
      ? cards.join("")
      : '<div class="empty-state"><p>Chưa cập nhật thông tin liên hệ trong <code>models.js</code>.</p></div>';

    contactGrid.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.getAttribute("data-copy"), btn.getAttribute("data-label") || "nội dung");
      });
    });
  }
})();
