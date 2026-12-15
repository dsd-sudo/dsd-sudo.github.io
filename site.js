(function () {
  const safeSite = typeof SITE !== "undefined" ? SITE : { name: "ARCH.SKP", tagline: "" };
  const safeModels = typeof MODELS !== "undefined" && Array.isArray(MODELS) ? MODELS : [];
  const defaultCats = ["Kiến trúc", "Nội thất", "Plugin SketchUp", "Lisp CAD", "Other"];
  const safeCategories =
    typeof CATEGORIES !== "undefined" && Array.isArray(CATEGORIES) && CATEGORIES.length
      ? CATEGORIES
      : defaultCats;

  // ---------- Animated Architectural Art Canvas ----------
  (function initArchCanvas() {
    const canvas = document.getElementById("archCanvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    const pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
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

    function drawFrame() {
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      const px = (pointer.x - 0.5) * 44;
      const py = (pointer.y - 0.5) * 32;

      ctx.clearRect(0, 0, width, height);

      // Subtle radial architectural glow
      const glow = ctx.createRadialGradient(
        width * 0.72 + px * 0.8,
        height * 0.28 + py * 0.8,
        10,
        width * 0.72 + px * 0.8,
        height * 0.28 + py * 0.8,
        Math.max(width, height) * 0.65
      );
      glow.addColorStop(0, "rgba(200, 109, 68, 0.14)");
      glow.addColorStop(0.45, "rgba(200, 109, 68, 0.04)");
      glow.addColorStop(1, "rgba(13, 13, 12, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 1. Parametric flowing architectural ribbons
      const ribbonCount = 14;
      for (let i = 0; i < ribbonCount; i++) {
        const ratio = i / (ribbonCount - 1);
        const yBase = height * (0.22 + ratio * 0.58);
        const amp = 36 + ratio * 38;
        const phase = time * 0.55 + i * 0.34;

        ctx.beginPath();
        for (let x = -40; x <= width + 40; x += 36) {
          const nx = x / Math.max(width, 1);
          const wave =
            Math.sin(nx * 4.2 + phase) * amp +
            Math.cos(nx * 2.1 - phase * 0.6) * (amp * 0.45);
          const y = yBase + wave + py * (0.3 + ratio * 0.7);
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const alpha = 0.045 + Math.sin(ratio * Math.PI) * 0.095;
        ctx.strokeStyle =
          i % 3 === 0
            ? "rgba(200, 109, 68, " + alpha.toFixed(3) + ")"
            : "rgba(244, 241, 234, " + (alpha * 0.55).toFixed(3) + ")";
        ctx.lineWidth = i % 3 === 0 ? 1.1 : 0.7;
        ctx.stroke();
      }

      // 2. Sculptural modernist arches & golden-ratio arcs
      const archCenterX = width * 0.76 + px * 1.1;
      const archCenterY = height * 0.54 + py * 0.9;
      for (let k = 0; k < 5; k++) {
        const r = Math.min(width, height) * (0.16 + k * 0.075);
        const tilt = Math.sin(time * 0.35 + k * 0.5) * 0.14;
        ctx.save();
        ctx.translate(archCenterX, archCenterY);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.arc(0, 0, r, Math.PI * 0.95, Math.PI * 2.05);
        ctx.strokeStyle =
          k === 1 || k === 3
            ? "rgba(200, 109, 68, 0.24)"
            : "rgba(244, 241, 234, 0.09)";
        ctx.lineWidth = k === 1 ? 1.3 : 0.8;
        ctx.stroke();

        // Vertical architectural columns / drop lines
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(-r, r * 0.65);
        ctx.moveTo(r, 0);
        ctx.lineTo(r, r * 0.65);
        ctx.strokeStyle = "rgba(244, 241, 234, 0.05)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Cantilevered perspective planes & subtle drafting nodes
      const planeX = width * 0.16 - px * 0.6;
      const planeY = height * 0.26 - py * 0.5;
      for (let p = 0; p < 3; p++) {
        const offset = p * 26 + Math.sin(time * 0.45 + p) * 8;
        ctx.strokeStyle =
          p === 1 ? "rgba(200, 109, 68, 0.18)" : "rgba(244, 241, 234, 0.06)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(
          planeX + offset,
          planeY + offset * 0.6,
          160 + p * 30,
          90 + p * 18
        );
      }

      if (!reduceMotion) {
        time += 0.012;
        requestAnimationFrame(drawFrame);
      }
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
      hero_title: "Thư viện tài nguyên kiến trúc",
      hero_desc: "Model SketchUp, Plugin, Lisp CAD chọn lọc — chạm để xem chi tiết.",
      stat_total: "TỔNG SỐ",
      stat_visits: "TRUY CẬP",
      stat_format: "ĐỊNH DẠNG",
      search_placeholder: "Tìm nhanh theo tên, định dạng...",
      tag_label: "Thẻ lọc:",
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
      hero_title: "Architectural Resource Library",
      hero_desc: "Curated SketchUp models, Plugins & CAD Lisp — click any item for details.",
      stat_total: "TOTAL",
      stat_visits: "VISITS",
      stat_format: "FORMATS",
      search_placeholder: "Search by name, format, version...",
      tag_label: "Tags:",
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

  // Set brand text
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
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    const categoryBar = document.getElementById("categoryBar");
    const tagBar = document.getElementById("tagBar");
    const resultCount = document.getElementById("resultCount");
    const totalModelsEl = document.getElementById("totalModels");
    const modal = document.getElementById("quickViewModal");
    const modalClose = document.getElementById("modalClose");

    let activeCategory = "Tất cả";
    let activeTag = "Tất cả";
    let query = "";

    if (totalModelsEl) {
      totalModelsEl.textContent = String(safeModels.length).padStart(2, "0");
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

      const allTags = ["Tất cả", ...subTags];
      tagBar.innerHTML =
        '<span class="tag-bar-label">' +
        escapeHtml(t("tag_label")) +
        "</span>" +
        allTags
          .map(
            (tag) =>
              '<button type="button" class="tag-btn' +
              (tag === activeTag ? " active" : "") +
              '" data-tag="' +
              escapeHtml(tag) +
              '">' +
              escapeHtml(tag === "Tất cả" ? t("all") : tag) +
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
      });
    }

    if (tagBar) {
      tagBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".tag-btn");
        if (!btn) return;
        activeTag = btn.getAttribute("data-tag") || "Tất cả";
        renderTags();
        renderModels();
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
