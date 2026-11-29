// md.js: optional behaviour for md.css. md.css styles ARIA state; this
// script only sets it. Pages work without it.

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** A cell's sort key: data-sort-value, then a <time datetime>, then its text. */
function sortValue(cell) {
  if (!cell) return "";
  if (cell.dataset.sortValue != null) return cell.dataset.sortValue;
  const time = cell.querySelector("time[datetime]");
  if (time) return time.getAttribute("datetime");
  return cell.textContent.trim();
}

/**
 * Make a table sortable by clicking its column headers. Mark the column the
 * rows are already sorted by with aria-sort="ascending" or "descending".
 */
export function sortable(table) {
  const headers = [...table.querySelectorAll("thead th")];
  const body = table.tBodies[0];
  if (!headers.length || !body) return;

  headers.forEach((th, column) => {
    const button = document.createElement("button");
    button.type = "button";
    button.append(...th.childNodes);
    th.append(button);

    button.addEventListener("click", () => {
      const direction = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      const sign = direction === "ascending" ? 1 : -1;

      for (const other of headers) other.removeAttribute("aria-sort");
      th.setAttribute("aria-sort", direction);

      const rows = [...body.rows].sort(
        (a, b) => sign * collator.compare(sortValue(a.cells[column]), sortValue(b.cells[column]))
      );
      body.append(...rows);
    });
  });
}

/** Media, and code blocks and tables, whose horizontal scrollbar adds height. */
const OFF_GRID = "img, video, iframe, canvas, object, embed, svg:not(svg svg), pre, table";

/** Plus custom elements: their insides are opaque and rarely on the grid. */
function snappable(body) {
  const custom = [...body.querySelectorAll("*")].filter((el) => el.localName.includes("-"));
  return [...body.querySelectorAll(OFF_GRID), ...custom];
}

/**
 * Pad an element's block end so it is a whole number of rows tall.
 * Padding rather than margin, because a margin would collapse into its
 * parent's one-row margin and leave the grid off by the remainder. Inline
 * elements are skipped: their padding doesn't move anything. Custom elements
 * are inline by default, so give block-level ones `display: block`.
 */
function snapToRow(el, row) {
  el.style.paddingBlockEnd = "";
  if (getComputedStyle(el).display === "inline") return;
  const height = el.getBoundingClientRect().height;
  if (!height) return;
  const extra = Math.ceil(height / row - 0.01) * row - height;
  if (extra > 0.5) el.style.paddingBlockEnd = `${extra}px`;
}

/** An aria-hidden element for the editor chrome, marked with `attribute`. */
function chrome(attribute) {
  const el = document.createElement("div");
  el.setAttribute(attribute, "");
  el.setAttribute("aria-hidden", "true");
  return el;
}

/**
 * Number every row of the page in a gutter, like an editor, and highlight the
 * row under the mouse. It counts from the top of the body's content to the
 * bottom of its last in-flow child, wrapped lines and blank rows included, and
 * recounts whenever the layout changes. All of it is aria-hidden and
 * unselectable, so it never reaches a screen reader or the clipboard.
 */
export function lineNumbers(body = document.body) {
  const gutter = chrome("data-line-gutter");
  const highlight = chrome("data-line-highlight");
  const current = chrome("data-line-current");
  highlight.hidden = current.hidden = true;
  body.append(gutter, highlight, current);
  const ours = new Set([gutter, highlight, current]);
  const bar = document.createElement("span");
  bar.textContent = "|";

  let row = 0;
  let top = 0; // the first row, in page coordinates
  let count = 0;
  let pointerY = null;
  let frame = 0;
  const resizes = new ResizeObserver(schedule);

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function update() {
    frame = 0;
    if (getComputedStyle(gutter).display === "none") {
      count = 0;
      return track();
    }

    row = parseFloat(getComputedStyle(gutter).lineHeight);
    for (const el of snappable(body)) snapToRow(el, row);

    const first = body.getBoundingClientRect().top + parseFloat(getComputedStyle(body).paddingBlockStart);
    let bottom = first;
    for (const child of body.children) {
      if (ours.has(child)) continue;
      const { position } = getComputedStyle(child);
      if (position === "absolute" || position === "fixed") continue;
      bottom = Math.max(bottom, child.getBoundingClientRect().bottom);
    }

    const next = Math.max(1, Math.round((bottom - first) / row));
    if (next !== count) {
      count = next;
      // Each row ends in a `|` rule, like an editor's gutter edge
      gutter.textContent = Array.from({ length: count }, (_, i) => `${i + 1} |`).join("\n");
    }

    // The gutter is placed against the page, not the body: line it up with
    // the body's first row in page coordinates.
    top = first + scrollY;
    gutter.style.insetBlockStart = `${top}px`;
    track();
  }

  /** Highlight the row under the mouse, following it as the page scrolls. */
  function track() {
    const line = pointerY == null ? 0 : Math.floor((pointerY + scrollY - top) / row) + 1;
    const hovered = line >= 1 && line <= count ? line : 0;

    highlight.hidden = current.hidden = !hovered;
    if (hovered) {
      highlight.style.insetBlockStart = current.style.insetBlockStart = `${top + (hovered - 1) * row}px`;
      current.replaceChildren(`${hovered} `, bar);
    }
  }

  function observe() {
    resizes.disconnect();
    resizes.observe(body);
    for (const child of body.children) if (!ours.has(child)) resizes.observe(child);
    for (const el of snappable(body)) resizes.observe(el);
  }

  // Content added later (comments, embeds) can bring new elements to snap.
  new MutationObserver((mutations) => {
    if (mutations.every((m) => ours.has(m.target))) return;
    observe();
    schedule();
  }).observe(body, { childList: true, subtree: true });

  addEventListener("scroll", track, { passive: true });
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointerY = event.clientY;
    track();
  }, { passive: true });
  document.addEventListener("mouseout", (event) => {
    if (event.relatedTarget) return;
    pointerY = null;
    track();
  });

  observe();
  schedule();
}

export function enhance(root = document) {
  for (const table of root.querySelectorAll("table[data-sortable]")) sortable(table);
  if (root.body?.hasAttribute("data-line-numbers")) lineNumbers(root.body);
}

enhance();
