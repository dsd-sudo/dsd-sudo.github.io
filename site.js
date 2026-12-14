(function () {
  const safeSite = typeof SITE !== "undefined" ? SITE : { name: "ARCH.SKP", tagline: "" };
  const safeModels = typeof MODELS !== "undefined" && Array.isArray(MODELS) ? MODELS : [];
  const defaultCats = ["Kiến trúc", "Nội thất", "Plugin SketchUp", "Lisp CAD", "Other"];
  const safeCategories =
    typeof CATEGORIES !== "undefined" && Array.isArray(CATEGORIES) && CATEGORIES.length
      ? CATEGORIES
      : defaultCats;

  // Set brand & footer text
  document.querySelectorAll("[data-site-name]").forEach((el) => {
    el.textContent = safeSite.name || "ARCH.SKP";
  });
  document.querySelectorAll("[data-site-tagline]").forEach((el) => {
    if (safeSite.tagline) el.textContent = safeSite.tagline;
  });

  // Mobile nav toggle
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.textContent = isOpen ? "ĐÓNG" : "MENU";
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
    return typeof val === "number" ? val.toLocaleString("vi-VN") + " lượt tải" : "— lượt tải";
  }

  function updateDlElements(key) {
    const text = formatDlText(dlCache[key]);
    document.querySelectorAll('[data-dl-key="' + key + '"]').forEach((el) => {
      el.textContent = text;
    });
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
        () => showToast("Đã sao chép " + label),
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
      showToast("Đã sao chép " + label);
    } catch (e) {
      showToast("Không thể tự sao chép");
    }
    document.body.removeChild(ta);
  }

  function resolveCategory(model) {
    if (model.category && safeCategories.includes(model.category)) {
      return model.category;
    }
    // Fallback matching from tags if legacy items omit `category`
    if (Array.isArray(model.tags)) {
      for (const cat of safeCategories) {
        if (model.tags.some((t) => String(t).toLowerCase() === cat.toLowerCase())) {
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

  function placeholderSvg(category) {
    let icon =
      '<polygon points="24,6 40,15 40,33 24,42 8,33 8,15" />' +
      '<line x1="24" y1="24" x2="24" y2="42" />' +
      '<line x1="24" y1="24" x2="40" y2="15" />' +
      '<line x1="24" y1="24" x2="8" y2="15" />';
    let label = "SKP MODEL";

    if (category === "Plugin SketchUp") {
      icon =
        '<rect x="9" y="9" width="13" height="13" />' +
        '<rect x="26" y="9" width="13" height="13" />' +
        '<rect x="9" y="26" width="13" height="13" />' +
        '<line x1="32.5" y1="26" x2="32.5" y2="39" />' +
        '<line x1="26" y1="32.5" x2="39" y2="32.5" />';
      label = "PLUGIN .RBZ";
    } else if (category === "Lisp CAD") {
      icon =
        '<rect x="8" y="10" width="32" height="28" />' +
        '<line x1="14" y1="20" x2="22" y2="24" />' +
        '<line x1="14" y1="28" x2="22" y2="24" />' +
        '<line x1="25" y1="28" x2="34" y2="28" />';
      label = "LISP CAD";
    } else if (category === "Other") {
      icon =
        '<rect x="9" y="12" width="30" height="24" />' +
        '<line x1="9" y1="20" x2="39" y2="20" />' +
        '<line x1="20" y1="20" x2="20" y2="36" />';
      label = "TÀI NGUYÊN";
    }

    return (
      '<div class="thumb-placeholder">' +
      '<svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25">' +
      icon +
      "</svg>" +
      "<span>" +
      label +
      "</span>" +
      "</div>"
    );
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

  // ---------- Library Page Logic ----------
  const gridEl = document.getElementById("modelGrid");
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
            escapeHtml(cat) +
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
          m.tags.forEach((t) => {
            if (t && String(t).trim()) tagsSet.add(String(t).trim());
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
        '<span class="tag-bar-label">Thẻ lọc:</span>' +
        allTags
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
      const mediaEl = document.getElementById("modalMedia");
      const specsEl = document.getElementById("modalSpecs");
      const titleEl = document.getElementById("modalTitle");
      const descEl = document.getElementById("modalDesc");
      const tagsEl = document.getElementById("modalTags");
      const actionEl = document.getElementById("modalAction");

      const cat = resolveCategory(model);
      const fmt = resolveFormat(model);

      if (model.image && model.image.trim()) {
        mediaEl.innerHTML =
          '<img src="' + escapeHtml(model.image) + '" alt="' + escapeHtml(model.name) + '">';
        const img = mediaEl.querySelector("img");
        img.addEventListener("error", () => {
          mediaEl.innerHTML = placeholderSvg(cat);
        });
      } else {
        mediaEl.innerHTML = placeholderSvg(cat);
      }

      const dlKey = slugKey(model.name);
      specsEl.innerHTML =
        escapeHtml(
          "NO. " +
            String(indexNum).padStart(2, "0") +
            " · " +
            cat.toUpperCase() +
            " · " +
            (model.version || "Chuẩn") +
            (model.size ? " · " + model.size : "")
        ) +
        ' · <span data-dl-key="' +
        escapeHtml(dlKey) +
        '">' +
        escapeHtml(formatDlText(dlCache[dlKey])) +
        "</span>";
      ensureDownloadCount(dlKey);
      titleEl.textContent = model.name || "Tài nguyên";
      descEl.textContent = model.desc || "";
      tagsEl.innerHTML = (model.tags || [])
        .map((t) => '<span class="card-tag">' + escapeHtml(t) + "</span>")
        .join("");

      if (hasValidLink(model.link)) {
        actionEl.innerHTML =
          '<a class="btn-download" data-dl-track="' +
          escapeHtml(dlKey) +
          '" href="' +
          escapeHtml(model.link.trim()) +
          '" target="_blank" rel="noopener noreferrer">' +
          "<span>Tải file (" +
          escapeHtml(fmt) +
          ") từ Google Drive</span><span>↗</span></a>";
        const modalBtn = actionEl.querySelector("[data-dl-track]");
        if (modalBtn) {
          modalBtn.addEventListener("click", () => trackDownload(dlKey));
        }
      } else {
        actionEl.innerHTML =
          '<span class="btn-download disabled"><span>Chưa có link tải</span><span>—</span></span>';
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
            ...(Array.isArray(model.tags) ? model.tags : []),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        });

      if (resultCount) {
        resultCount.textContent =
          "Hiển thị " + filtered.length + " / " + safeModels.length + " mục";
      }

      if (!filtered.length) {
        gridEl.innerHTML =
          '<div class="empty-state">' +
          "<p>Chưa có tài nguyên nào phù hợp với chuyên mục hoặc từ khóa này.</p>" +
          '<button type="button" class="btn-secondary" id="resetFiltersBtn">Xem tất cả thư viện</button>' +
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
          const cat = resolveCategory(model);
          const fmt = resolveFormat(model);
          const valid = hasValidLink(model.link);
          const thumbContent =
            model.image && model.image.trim()
              ? '<img src="' +
                escapeHtml(model.image.trim()) +
                '" alt="' +
                escapeHtml(model.name) +
                '" loading="lazy">'
              : placeholderSvg(cat);

          const tagsHtml = (model.tags || [])
            .map((t) => '<span class="card-tag">' + escapeHtml(t) + "</span>")
            .join("");

          const dlKey = slugKey(model.name);
          ensureDownloadCount(dlKey);

          const btnHtml = valid
            ? '<a class="btn-download" data-dl-track="' +
              escapeHtml(dlKey) +
              '" href="' +
              escapeHtml(model.link.trim()) +
              '" target="_blank" rel="noopener noreferrer">' +
              "<span>Tải file (" +
              escapeHtml(fmt) +
              ")</span><span>↗</span></a>"
            : '<span class="btn-download disabled"><span>Chưa có link tải</span><span>—</span></span>';

          return (
            '<article class="model-card" data-idx="' +
            (index - 1) +
            '">' +
            '<div class="card-thumb" data-open-modal="' +
            (index - 1) +
            '">' +
            thumbContent +
            '<span class="card-index">' +
            idx +
            "</span>" +
            '<span class="card-cat-badge">' +
            escapeHtml(cat) +
            "</span>" +
            '<span class="card-zoom-hint">Xem nhanh</span>' +
            "</div>" +
            '<div class="card-body">' +
            '<div class="card-specs">' +
            "<span>" +
            escapeHtml(model.version || "SketchUp") +
            "</span>" +
            (model.size ? '<span class="dot"></span><span>' + escapeHtml(model.size) + "</span>" : "") +
            '<span class="dot"></span><span data-dl-key="' +
            escapeHtml(dlKey) +
            '">' +
            escapeHtml(formatDlText(dlCache[dlKey])) +
            "</span>" +
            "</div>" +
            '<h2 class="card-title">' +
            escapeHtml(model.name) +
            "</h2>" +
            '<p class="card-desc">' +
            escapeHtml(model.desc) +
            "</p>" +
            '<div class="card-tags">' +
            tagsHtml +
            "</div>" +
            btnHtml +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      // Fallback SVG if image fails to load
      gridEl.querySelectorAll(".card-thumb img").forEach((img) => {
        img.addEventListener("error", () => {
          const card = img.closest(".model-card");
          const idx = card ? Number(card.getAttribute("data-idx")) : -1;
          const cat = safeModels[idx] ? resolveCategory(safeModels[idx]) : "Other";
          const parent = img.parentElement;
          img.remove();
          parent.insertAdjacentHTML("afterbegin", placeholderSvg(cat));
        });
      });

      // Open quick-view modal on thumb click
      gridEl.querySelectorAll("[data-open-modal]").forEach((thumb) => {
        thumb.addEventListener("click", () => {
          const i = Number(thumb.getAttribute("data-open-modal"));
          if (safeModels[i]) openModal(safeModels[i], i + 1);
        });
      });

      // Track per-item download clicks
      gridEl.querySelectorAll("[data-dl-track]").forEach((link) => {
        link.addEventListener("click", () => {
          const key = link.getAttribute("data-dl-track");
          if (key) trackDownload(key);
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

    renderCategories();
    renderTags();
    renderModels();
  }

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
