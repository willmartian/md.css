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

export function enhance(root = document) {
  for (const table of root.querySelectorAll("table[data-sortable]")) sortable(table);
}

enhance();
