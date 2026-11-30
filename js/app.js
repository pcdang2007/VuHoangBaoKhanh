"use strict";

const PAGE_KEY = "page-value";
const DISPLAY_KEY = "display-style";
const SCROLL_IDLE_MS = 200;
const PAGE_SCROLL_MS = 340;
const DOCK_DRAG_START = 8;
const DOCK_DRAG_COMMIT = 28;
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const deck = document.querySelector("#main");
const pageItems = document.querySelector("#page-items");
const pagePicker = document.querySelector("#page-picker");
const pickerTrigger = document.querySelector("#page-picker-trigger");
const pickerNumber = document.querySelector("#page-picker-number");
const pickerLabel = document.querySelector("#page-picker-label");
const pickerOptions = document.querySelector("#page-options");
const pageDock = document.querySelector("#page-dock");
const dockToggle = document.querySelector("#page-dock-toggle");
const dockItems = document.querySelector("#page-dock-items");
const previousButton = document.querySelector("#prev-page");
const nextButton = document.querySelector("#next-page");
const displayButton = document.querySelector("#display-style");
const displayLabel = document.querySelector("#display-style-label");
const pageStatus = document.querySelector("#page-status");

const pageCount = portfolioPages.length;
function appendPageButton(list, className, markup, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.innerHTML = markup;
  button.setAttribute("aria-controls", "main");
  button.addEventListener("click", action);
  const item = document.createElement("li");
  item.append(button);
  list.append(item);
  return button;
}

const pageButtons = portfolioPages.map((page, index) => {
  const number = index + 1;
  const tab = appendPageButton(pageItems, "page-list__button", `${number} ${page.label}`, () => selectPage(number));
  const option = appendPageButton(pickerOptions, "page-list__option", `
    <span class="page-list__number">${number}</span>
    <span>${page.title}</span>`, () => {
    setPickerOpen(false);
    pickerTrigger.focus({ preventScroll: true });
    selectPage(number);
  });
  const dock = appendPageButton(dockItems, "page-dock__button", `
    <span class="page-dock__number">${number}</span>
    <span class="page-dock__headline">${page.title}</span>`, () => {
    setDockOpen(false);
    selectPage(number);
  });
  const headline = dock.querySelector(".page-dock__headline");
  dock.setAttribute("aria-label", `${number} ${headline.textContent}`);
  return [tab, option, dock];
});

function loadSetting(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Navigation remains available when browser storage is disabled.
  }
}

const storedPage = Number(loadSetting(PAGE_KEY));
let selectedPage = Number.isInteger(storedPage) && storedPage >= 1 && storedPage <= pageCount ? storedPage : 1;
let displayStyle = loadSetting(DISPLAY_KEY) === "all" ? "all" : "single";
let renderedStyle;
let renderedPage;
let markedPage;
let stack;
let slides = [];
let scrollTimer;
let scrollFrame = 0;
let deckWidth = 0;
let deckHeight = 0;
let dockDrag;
let suppressDockClick = false;

const fitObserver = typeof ResizeObserver === "function" ? new ResizeObserver(handleDeckResize) : null;
if (!fitObserver) window.addEventListener("resize", handleDeckResize);

function fitStackEdges() {
  if (!slides.length) return;
  const heights = slides.map((slide) => slide.offsetHeight);
  const getInset = (height) => Math.max(14, (deckHeight - height) / 2);
  stack.style.setProperty("--stack-start", `${getInset(heights[0])}px`);
  stack.style.setProperty("--stack-end", `${getInset(heights[heights.length - 1])}px`);
  for (const [index, slide] of slides.entries()) {
    slide.classList.toggle("slide--tall", heights[index] > deckHeight);
  }
}

function handleDeckResize() {
  const width = deck.clientWidth;
  const height = deck.clientHeight;
  const widthChanged = width !== deckWidth;
  deckWidth = width;
  deckHeight = height;
  fitStackEdges();
  if (widthChanged && renderedStyle === "all") scrollToSelected(false);
}

function updateNavigation(announce = false) {
  const group = pageButtons[selectedPage - 1];
  if (markedPage !== selectedPage) {
    for (const button of pageButtons[markedPage - 1] ?? []) button.removeAttribute("aria-current");
    for (const button of group) button.setAttribute("aria-current", "page");
    markedPage = selectedPage;
  }

  previousButton.disabled = selectedPage === 1;
  nextButton.disabled = selectedPage === pageCount;
  const page = portfolioPages[selectedPage - 1];
  pickerNumber.textContent = String(selectedPage);
  pickerLabel.textContent = page.label;
  pickerTrigger.setAttribute("aria-label", `Choose portfolio page. Current page: ${selectedPage} ${page.label}`);
  const showAll = displayStyle === "all";
  displayButton.setAttribute("aria-pressed", String(showAll));
  displayLabel.textContent = showAll ? "View All Pages" : "Single Slide";

  if (pageItems.clientWidth) {
    const viewport = pageItems.getBoundingClientRect();
    const bounds = group[0].getBoundingClientRect();
    if (bounds.left < viewport.left || bounds.right > viewport.right) {
      pageItems.scrollLeft += (bounds.left + bounds.right - viewport.left - viewport.right) / 2;
    }
  }

  if (announce) {
    pageStatus.textContent = `Page ${selectedPage} of ${pageCount}. ${page.label}.`;
  }
}

function mountPages(showAll, animate) {
  stack = document.createElement("div");
  stack.className = "deck__stack";
  const current = portfolioPages[selectedPage - 1];
  slides = showAll
    ? portfolioPages.map((page, index) => createPage(page, index + 1))
    : [createPage(current, selectedPage)];

  stack.append(...slides);
  deck.replaceChildren(stack);
  deckWidth = deck.clientWidth;
  deckHeight = deck.clientHeight;
  fitStackEdges();

  if (fitObserver) {
    fitObserver.disconnect();
    fitObserver.observe(deck);
    fitObserver.observe(slides[0]);
    if (slides.length > 1) fitObserver.observe(slides[slides.length - 1]);
  }
  if (animate && !showAll) slides[0].classList.add("slide--enter");
}

function getSelectedScrollTop() {
  const slide = slides[selectedPage - 1];
  const viewport = deck.getBoundingClientRect();
  const bounds = slide.getBoundingClientRect();
  const spareHeight = deck.clientHeight - bounds.height;
  // Put slides taller than the viewport at their beginning so the title is visible.
  return deck.scrollTop + bounds.top - viewport.top - Math.max(0, spareHeight / 2);
}

function finishPageScroll() {
  scrollFrame = 0;
  deck.classList.remove("deck--positioning");
}

function cancelPageScroll() {
  if (!scrollFrame) return;
  cancelAnimationFrame(scrollFrame);
  finishPageScroll();
}

function scrollToSelected(smooth) {
  clearTimeout(scrollTimer);
  cancelAnimationFrame(scrollFrame);
  // Native snapping resumes after the requested card has been reached.
  deck.classList.add("deck--positioning");
  const start = deck.scrollTop;
  const target = getSelectedScrollTop();
  const distance = target - start;

  if (!smooth || motionPreference.matches || Math.abs(distance) < 1) {
    deck.scrollTop = target;
    scrollFrame = requestAnimationFrame(finishPageScroll);
    return;
  }

  let startedAt;
  function advanceScroll(time) {
    if (startedAt === undefined) startedAt = time;
    const progress = Math.min(1, (time - startedAt) / PAGE_SCROLL_MS);
    if (progress < 1) {
      deck.scrollTop = start + distance * (1 - (1 - progress) ** 3);
      scrollFrame = requestAnimationFrame(advanceScroll);
    } else {
      deck.scrollTop = getSelectedScrollTop();
      scrollFrame = requestAnimationFrame(finishPageScroll);
    }
  }

  scrollFrame = requestAnimationFrame(advanceScroll);
}

function pageRender({ animate = false, announce = false } = {}) {
  const showAll = displayStyle === "all";
  const styleChanged = renderedStyle !== displayStyle;
  const pageChanged = renderedPage !== selectedPage;
  document.body.classList.toggle("portfolio--all", showAll);
  deck.classList.toggle("deck--all", showAll);
  deck.classList.toggle("deck--single", !showAll);

  if (styleChanged || (!showAll && pageChanged)) {
    clearTimeout(scrollTimer);
    cancelPageScroll();
    mountPages(showAll, animate && !styleChanged);
  }

  if (showAll) {
    scrollToSelected(animate && !styleChanged);
  } else if (styleChanged || pageChanged) {
    deck.scrollTop = 0;
  }

  renderedPage = selectedPage;
  renderedStyle = displayStyle;
  updateNavigation(announce);
}

function selectPage(number) {
  if (number < 1 || number > pageCount) return;
  selectedPage = number;
  saveSetting(PAGE_KEY, selectedPage);
  pageRender({ animate: true, announce: true });
}

function syncPageWithScroll() {
  if (displayStyle !== "all" || scrollFrame) return;

  const center = deck.getBoundingClientRect().top + deck.clientHeight / 2;
  const index = slides.findIndex((slide) => {
    const bounds = slide.getBoundingClientRect();
    return bounds.top <= center && bounds.bottom > center;
  });

  if (index === -1 || index + 1 === selectedPage) return;

  selectedPage = index + 1;
  renderedPage = selectedPage;
  saveSetting(PAGE_KEY, selectedPage);
  updateNavigation();
}

previousButton.addEventListener("click", () => selectPage(selectedPage - 1));
nextButton.addEventListener("click", () => selectPage(selectedPage + 1));

function setPickerOpen(open) {
  pickerOptions.hidden = !open;
  pickerTrigger.setAttribute("aria-expanded", String(open));
}

function setDockOpen(open) {
  pageDock.classList.toggle("page-dock--open", open);
  dockToggle.setAttribute("aria-expanded", String(open));
  dockToggle.setAttribute("aria-label", open ? "Hide page titles" : "Show page titles");
}

pickerTrigger.addEventListener("click", () => setPickerOpen(pickerOptions.hidden));
dockToggle.addEventListener("click", () => setDockOpen(dockToggle.getAttribute("aria-expanded") === "false"));

document.addEventListener("pointerdown", (event) => {
  if (!pickerOptions.hidden && !pagePicker.contains(event.target)) setPickerOpen(false);
  if (dockToggle.getAttribute("aria-expanded") === "true" && !pageDock.contains(event.target)) setDockOpen(false);
}, { passive: true });

pageDock.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressDockClick = false;
  dockDrag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    width: pageDock.offsetWidth,
    started: false,
  };
}, { passive: true });

window.addEventListener("pointermove", (event) => {
  if (dockDrag?.id !== event.pointerId) return;
  const distance = dockDrag.x - event.clientX;
  if (!dockDrag.started) {
    const vertical = Math.abs(dockDrag.y - event.clientY);
    if (Math.abs(distance) < DOCK_DRAG_START || Math.abs(distance) <= vertical) return;
    dockDrag.started = true;
    pageDock.classList.add("page-dock--dragging");
    pageDock.setPointerCapture(event.pointerId);
  }
  pageDock.style.setProperty("--dock-drag-width", `${dockDrag.width + distance}px`);
}, { passive: true });

function finishDockDrag(event) {
  if (dockDrag?.id !== event.pointerId) return;
  if (dockDrag.started) {
    const distance = dockDrag.x - event.clientX;
    if (event.type === "pointerup" && Math.abs(distance) >= DOCK_DRAG_COMMIT) {
      setDockOpen(distance > 0);
    }
    pageDock.classList.remove("page-dock--dragging");
    pageDock.style.removeProperty("--dock-drag-width");
    suppressDockClick = true;
  }
  dockDrag = undefined;
}

window.addEventListener("pointerup", finishDockDrag, { passive: true });
window.addEventListener("pointercancel", finishDockDrag, { passive: true });
pageDock.addEventListener("lostpointercapture", finishDockDrag, { passive: true });
pageDock.addEventListener("click", (event) => {
  if (suppressDockClick && event.detail > 0) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, { capture: true });

displayButton.addEventListener("click", () => {
  setPickerOpen(false);
  setDockOpen(false);
  displayStyle = displayStyle === "single" ? "all" : "single";
  saveSetting(DISPLAY_KEY, displayStyle);
  pageRender({ announce: true });
});

function scheduleScrollSync() {
  if (displayStyle !== "all" || scrollFrame) return;
  clearTimeout(scrollTimer);
  scrollTimer = window.setTimeout(syncPageWithScroll, SCROLL_IDLE_MS);
}

deck.addEventListener("scroll", scheduleScrollSync, { passive: true });
deck.addEventListener("wheel", cancelPageScroll, { passive: true });
deck.addEventListener("pointerdown", cancelPageScroll, { passive: true });

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
  if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, select, textarea"))) return;

  if (event.key === "Escape") {
    if (!pickerOptions.hidden) {
      setPickerOpen(false);
      pickerTrigger.focus({ preventScroll: true });
    } else if (dockToggle.getAttribute("aria-expanded") === "true") {
      setDockOpen(false);
      dockToggle.focus({ preventScroll: true });
    }
  }
  if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
    cancelPageScroll();
  }
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  selectPage(selectedPage + (event.key === "ArrowRight" ? 1 : -1));
});

saveSetting(PAGE_KEY, selectedPage);
pageRender();
