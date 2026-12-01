(() => {
  "use strict";

  const openButton = document.getElementById("open-product-doc");
  const layer = document.getElementById("product-doc-layer");
  const backdrop = document.getElementById("product-doc-backdrop");
  const sheet = document.getElementById("product-doc-sheet");
  const closeButton = document.getElementById("close-product-doc");
  const outline = document.getElementById("product-doc-outline");
  const outlineToggle = document.getElementById("product-doc-outline-toggle");
  const outlineMask = document.getElementById("product-doc-outline-mask");
  const scroll = document.getElementById("product-doc-scroll");
  const article = document.getElementById("product-doc-content");
  const progress = document.getElementById("product-doc-progress");
  const maintenance = document.getElementById("document-maintenance");
  const maintenanceMessage = document.getElementById("document-maintenance-message");
  const retryButton = document.getElementById("retry-product-doc");

  if (
    !openButton ||
    !layer ||
    !backdrop ||
    !sheet ||
    !closeButton ||
    !outline ||
    !scroll ||
    !article ||
    !progress
  ) {
    return;
  }

  const documentPath = article.dataset.document || "./final-product-document.md";
  let returnFocus = null;
  let loaded = false;
  let loading = false;
  let headings = [];
  let progressFrame = 0;
  let lastError = null;

  function slugify(text, index) {
    const normalized = text
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w\u4e00-\u9fff-]/g, "")
      .toLowerCase();
    return `section-${normalized || "topic"}-${index + 1}`;
  }

  function setOutlineOpen(open) {
    sheet.classList.toggle("is-outline-open", open);
    outlineToggle?.setAttribute("aria-expanded", String(open));
  }

  function updateProgress() {
    progressFrame = 0;
    const scrollable = scroll.scrollHeight - scroll.clientHeight;
    const ratio = scrollable > 0 ? Math.min(Math.max(scroll.scrollTop / scrollable, 0), 1) : 0;
    progress.style.width = `${ratio * 100}%`;
    updateActiveHeading();
  }

  function scheduleProgress() {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(updateProgress);
  }

  function updateActiveHeading() {
    if (!headings.length) return;
    const scrollTop = scroll.getBoundingClientRect().top;
    let current = headings[0].id;

    headings.forEach((heading) => {
      if (heading.getBoundingClientRect().top - scrollTop <= 48) {
        current = heading.id;
      }
    });

    outline.querySelectorAll(".document-outline-link").forEach((link) => {
      const active = link.dataset.section === current;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function scrollToHeading(id, smooth = true) {
    const heading = document.getElementById(id);
    if (!heading) return;
    const target = heading.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 18;
    scroll.scrollTo({ top: Math.max(target, 0), behavior: smooth ? "smooth" : "auto" });
    setOutlineOpen(false);
  }

  function buildOutline() {
    const sourceHeadings = [...article.querySelectorAll("h2, h3")];
    headings = sourceHeadings.map((heading, index) => {
      heading.id = slugify(heading.textContent, index);
      return heading;
    });

    const fragment = document.createDocumentFragment();
    headings.forEach((heading) => {
      const link = document.createElement("a");
      const level = Number(heading.tagName.slice(1));
      link.className = `document-outline-link${level === 3 ? " is-level-3" : ""}`;
      link.href = `#${heading.id}`;
      link.dataset.section = heading.id;
      link.textContent = heading.textContent.trim();
      link.addEventListener("click", (event) => {
        event.preventDefault();
        scrollToHeading(heading.id);
      });
      fragment.append(link);
    });

    outline.replaceChildren(fragment);
    updateActiveHeading();
  }

  function prepareMarkdownOutput() {
    article.querySelector("h1")?.remove();

    article.querySelectorAll("table").forEach((table, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = "document-table-wrap";
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", `产品文档表格 ${index + 1}`);
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });

    article.querySelectorAll('a[href^="http"]').forEach((link) => {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });

    article.querySelectorAll("a[href$='.md']").forEach((link) => {
      link.target = "_blank";
      link.rel = "noopener";
    });
  }

  async function loadDocument() {
    if (loaded || loading) return;
    loading = true;
    lastError = null;
    article.setAttribute("aria-busy", "true");
    article.innerHTML = `
      <div class="document-loading">
        <span aria-hidden="true"></span>
        <strong>正在加载本次新增说明</strong>
        <p>文档将在当前原型内完整展示。</p>
      </div>
    `;

    try {
      const response = await fetch(documentPath, { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const markdown = await response.text();
      if (!window.marked?.parse) throw new Error("Markdown 渲染组件未加载");

      article.innerHTML = window.marked.parse(markdown, {
        gfm: true,
        breaks: false
      });
      prepareMarkdownOutput();
      buildOutline();
      updateProgress();
      article.setAttribute("aria-busy", "false");
      loaded = true;
      maintenance?.setAttribute("hidden", "");
    } catch (error) {
      lastError = error;
      article.setAttribute("aria-busy", "false");
      article.innerHTML = `
        <div class="document-error" role="alert">
          <strong>产品文档加载失败</strong>
          <p>请点击“重新加载”，或通过“Markdown 原文”查看文档。</p>
          <button class="document-error-retry" type="button">重新加载</button>
        </div>
      `;
      article.querySelector(".document-error-retry")?.addEventListener("click", loadDocument);
      if (maintenance) {
        if (maintenanceMessage) {
          maintenanceMessage.textContent = error instanceof Error
            ? `原因：${error.message}。可重新加载或查看 Markdown 原文。`
            : "可重新加载或查看 Markdown 原文。";
        }
        maintenance.hidden = false;
      }
      progress.style.width = "0";
      console.error("产品文档加载失败：", error);
    } finally {
      loading = false;
    }
  }

  function openDocument() {
    returnFocus = document.activeElement;
    layer.hidden = false;
    document.body.classList.add("product-doc-open");
    loadDocument();
    window.requestAnimationFrame(() => {
      closeButton.focus();
      scroll.scrollTop = 0;
      updateProgress();
    });
  }

  function closeDocument() {
    setOutlineOpen(false);
    layer.hidden = true;
    document.body.classList.remove("product-doc-open");
    if (returnFocus?.isConnected) returnFocus.focus();
  }

  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const focusables = [...sheet.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex="0"]'
    )].filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  openButton.addEventListener("click", openDocument);
  retryButton?.addEventListener("click", () => {
    loaded = false;
    loadDocument();
  });
  closeButton.addEventListener("click", closeDocument);
  backdrop.addEventListener("click", closeDocument);
  outlineToggle?.addEventListener("click", () => {
    setOutlineOpen(!sheet.classList.contains("is-outline-open"));
  });
  outlineMask?.addEventListener("click", () => setOutlineOpen(false));
  scroll.addEventListener("scroll", scheduleProgress, { passive: true });
  sheet.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (sheet.classList.contains("is-outline-open")) {
        setOutlineOpen(false);
        outlineToggle?.focus();
      } else {
        closeDocument();
      }
      return;
    }
    trapFocus(event);
  });

  window.addEventListener("resize", scheduleProgress);
})();
