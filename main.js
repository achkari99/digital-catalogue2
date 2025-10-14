document.addEventListener("DOMContentLoaded", () => {
  const bookElement = document.getElementById("book");

  if (!bookElement || !window.St || !St.PageFlip) {
    return;
  }

  const insertFillerPageIfNeeded = () => {
    const pages = bookElement.querySelectorAll(".page");
    if (pages.length % 2 === 0) {
      return;
    }
    const filler = document.createElement("section");
    filler.className = "page page--filler";
    filler.dataset.density = "soft";
    filler.setAttribute("aria-hidden", "true");
    filler.innerHTML = '<div class="page-content"></div>';
    const lastPage = pages[pages.length - 1];
    lastPage.parentElement.insertBefore(filler, lastPage);
  };

  insertFillerPageIfNeeded();

  const pageFlip = new St.PageFlip(bookElement, {
    width: 800,
    height: 1100,
    size: "stretch",
    maxShadowOpacity: 0.3,
    flippingTime: 900,
    showCover: true,
    usePortrait: true,
    disableFlipByClick: true,
    mobileScrollSupport: true,
  });

  const sourcePages = bookElement.querySelectorAll(".page");
  pageFlip.loadFromHTML(sourcePages);

  const forceSoftCovers = () => {
    const collection = pageFlip.getPageCollection();
    if (!collection) {
      return;
    }
    const total = collection.getPageCount();
    if (total === 0) {
      return;
    }
    const first = collection.getPage(0);
    if (first && typeof first.setDensity === "function") {
      first.setDensity("soft");
      if (typeof first.setDrawingDensity === "function") {
        first.setDrawingDensity("soft");
      }
      const el =
        typeof first.getElement === "function" ? first.getElement() : first.element;
      if (el) {
        el.dataset.density = "soft";
      }
    }
    if (total > 1) {
      const last = collection.getPage(total - 1);
      if (last && typeof last.setDensity === "function") {
        last.setDensity("soft");
        if (typeof last.setDrawingDensity === "function") {
          last.setDrawingDensity("soft");
        }
        const el =
          typeof last.getElement === "function" ? last.getElement() : last.element;
        if (el) {
          el.dataset.density = "soft";
        }
      }
    }
  };

  pageFlip.on("init", forceSoftCovers);
  pageFlip.on("update", forceSoftCovers);
  pageFlip.on("changeOrientation", forceSoftCovers);

  pageFlip.on("changeState", (event) => {
    const state =
      typeof event === "string"
        ? event
        : typeof event?.data === "string"
        ? event.data
        : "";
    bookElement.dataset.flipState = state;
  });

  pageFlip.on("flip", (event) => {
    if (typeof event?.data === "number") {
      document.documentElement.style.setProperty(
        "--current-page",
        String(event.data)
      );
    }
  });

  forceSoftCovers();

  document.querySelectorAll(".toc-link").forEach((link) => {
    link.addEventListener("click", () => {
      const target = Number.parseInt(link.dataset.target || "", 10);
      if (!Number.isInteger(target)) {
        return;
      }
      const current = pageFlip.getCurrentPageIndex();
      if (target === current) {
        return;
      }
      const goingForward = target > current;
      pageFlip.flip(target, goingForward ? "bottom" : "top");
    });
  });
});
