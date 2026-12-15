(function () {
  const safeSite = typeof SITE !== "undefined" ? SITE : { name: "ARCH.SKP", tagline: "" };
  const safeModels = typeof MODELS !== "undefined" && Array.isArray(MODELS) ? MODELS : [];
  const defaultCats = ["Kiến trúc", "Nội thất", "Plugin SketchUp", "Lisp CAD", "Other"];
  const safeCategories =
    typeof CATEGORIES !== "undefined" && Array.isArray(CATEGORIES) && CATEGORIES.length
      ? CATEGORIES
      : defaultCats;

  // ---------- Animated Depth Light-Trails & Parallax Background ----------
  (function initDepthLightMotion() {
    const canvas = document.getElementById("archCanvas");
    const bgPhoto = document.getElementById("bgPhoto");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    // Volumetric bokeh light particles at 3 depth layers (z: 0.25 far -> 1.0 near)
    const motes = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 0.137 + 0.04) % 1,
      y: (i * 0.241 + 0.07) % 1,
      z: 0.25 + ((i * 19) % 100) / 130,
      r: 1.2 + ((i * 7) % 10) * 0.35,
      vx: 0.00018 + ((i % 5) * 0.00009),
      vy: -0.00012 - ((i % 4) * 0.00007),
      phase: i * 0.9
    }));

    // Sweeping curved light-trail paths matching the futuristic bridges
    const streams = [
      { yStart: 0.96, yCtrl: 0.68, yEnd: 0.42, xStart: 0.62, xCtrl: 0.84, xEnd: 1.06, speed: 0.28, len: 0.26, w: 2.6, warm: true },
      { yStart: 1.02, yCtrl: 0.76, yEnd: 0.52, xStart: 0.52, xCtrl: 0.78, xEnd: 1.04, speed: 0.22, len: 0.3, w: 2.0, warm: false },
      { yStart: 0.92, yCtrl: 0.62, yEnd: 0.36, xStart: 0.72, xCtrl: 0.9, xEnd: 1.08, speed: 0.34, len: 0.22, w: 1.6, warm: true },
      { yStart: 0.46, yCtrl: 0.34, yEnd: 0.02, xStart: 0.48, xCtrl: 0.76, xEnd: 0.92, speed: 0.16, len: 0.24, w: 1.8, warm: true },
      { yStart: 0.88, yCtrl: 0.58, yEnd: 0.48, xStart: 0.98, xCtrl: 0.72, xEnd: 0.44, speed: 0.19, len: 0.2, w: 1.4, warm: false }
    ];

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
      },
      { passive: true }
    );

    function quadPoint(p0, p1, p2, tVal) {
      const inv = 1 - tVal;
      return inv * inv * p0 + 2 * inv * tVal * p1 + tVal * tVal * p2;
    }

    function drawFrame() {
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      const ox = (pointer.x - 0.5) * 28;
      const oy = (pointer.y - 0.5) * 18;

      // Subtle 3D camera parallax drift on the architectural photo
      if (bgPhoto) {
        const driftX = Math.sin(time * 0.18) * 10 - ox * 0.65;
        const driftY = Math.cos(time * 0.14) * 7 - oy * 0.55;
        bgPhoto.style.transform =
          "translate3d(" + driftX.toFixed(1) + "px, " + driftY.toFixed(1) + "px, 0) scale(1.07)";
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // 1. Soft atmospheric volumetric light bloom pulsing on the right
      const pulse = 0.85 + Math.sin(time * 0.9) * 0.15;
      const bloomX = width * 0.78 - ox * 0.5;
      const bloomY = height * 0.58 - oy * 0.5;
      const bloom = ctx.createRadialGradient(
        bloomX,
        bloomY,
        10,
        bloomX,
        bloomY,
        Math.max(width, height) * 0.45
      );
      bloom.addColorStop(0, "rgba(244, 200, 130, " + (0.14 * pulse).toFixed(3) + ")");
      bloom.addColorStop(0.5, "rgba(220, 145, 78, " + (0.05 * pulse).toFixed(3) + ")");
      bloom.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);

      // 2. Flowing golden light-trails along sweeping curves
      streams.forEach((s, idx) => {
        const head = (time * s.speed + idx * 0.23) % 1.35;
        const tail = Math.max(0, head - s.len);
        const clampedHead = Math.min(1, head);
        if (clampedHead <= tail) return;

        const x0 = s.xStart * width - ox * 0.8;
        const y0 = s.yStart * height - oy * 0.8;
        const x1 = s.xCtrl * width - ox * 1.1;
        const y1 = s.yCtrl * height - oy * 1.1;
        const x2 = s.xEnd * width - ox * 0.6;
        const y2 = s.yEnd * height - oy * 0.6;

        const steps = 22;
        for (let k = 0; k < steps; k++) {
          const tA = tail + ((clampedHead - tail) * k) / steps;
          const tB = tail + ((clampedHead - tail) * (k + 1)) / steps;
          const ax = quadPoint(x0, x1, x2, tA);
          const ay = quadPoint(y0, y1, y2, tA);
          const bx = quadPoint(x0, x1, x2, tB);
          const by = quadPoint(y0, y1, y2, tB);

          const fade = Math.sin((k / steps) * Math.PI);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = s.warm
            ? "rgba(255, 214, 148, " + (fade * 0.55).toFixed(3) + ")"
            : "rgba(255, 240, 215, " + (fade * 0.35).toFixed(3) + ")";
          ctx.lineWidth = s.w * (0.5 + fade * 0.9);
          ctx.lineCap = "round";
          ctx.stroke();
        }
      });

      // 3. Multi-depth floating light particles (parallax bokeh)
      motes.forEach((m) => {
        m.x = (m.x + m.vx * m.z + 1) % 1;
        m.y = (m.y + m.vy * m.z + 1) % 1;

        const px = m.x * width - ox * m.z * 1.4;
        const py = m.y * height - oy * m.z * 1.4;
        const twinkle = 0.45 + 0.55 * Math.sin(time * 1.8 + m.phase);
        const radius = m.r * (0.7 + m.z * 0.9);
        const alpha = (0.14 + m.z * 0.32) * twinkle;

        const g = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.4);
        g.addColorStop(0, "rgba(255, 224, 168, " + alpha.toFixed(3) + ")");
        g.addColorStop(0.45, "rgba(230, 170, 96, " + (alpha * 0.35).toFixed(3) + ")");
        g.addColorStop(1, "rgba(230, 170, 96, 0)");

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalCompositeOperation = "source-over";
      time += 0.016;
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
