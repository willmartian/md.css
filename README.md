# md.css

A classless stylesheet that makes HTML look like Markdown.

```html
<link rel="stylesheet" href="md.css">
```

## Elements

| HTML                         | Renders as                         |
| ---------------------------- | ---------------------------------- |
| `<h1>`                       | title underlined with `===`        |
| `<h2>` to `<h6>`             | `## Heading` to `###### Heading`   |
| `<strong>` / `<em>`          | `**strong**` / `_em_`              |
| `<del>` / `<ins>` / `<mark>` | `~~del~~` / `++ins++` / `==mark==` |
| `<sub>` / `<sup>`            | `~sub~` / `^sup^`                  |
| `<code>`                     | `` `code` ``                       |
| `<pre data-lang="js">`       | ` ```js ` fenced block             |
| `<a>`                        | `[text]`, external `[text↗]`       |
| `<blockquote>`               | `>` on every line                  |
| `<ul>` / `<ol>`              | `-` / `1.`                         |
| checkbox in `<li>`           | `- [✓] task`                       |
| `<dl>`                       | `---` / `key: value` / `---`       |
| `<header>` with `<h1>` + `<dl>` | title, then a dim `key: value` byline |
| `<table>`                    | pipe table                         |
| `<hr>`                       | `-----`                            |

## Customizing

```css
:root {
  --accent-color: hotpink;
  --checkbox-mark-selected: '*';
}
```

See `src/variables.css` for all properties.

## Sortable tables

Add `data-sortable` to a table and load `md.js`:

```html
<table data-sortable>…</table>
<script type="module" src="md.js"></script>
```

- Mark the column the rows start sorted by with `aria-sort="ascending"` or `"descending"` on its `<th>`.
- Cells sort by `data-sort-value`, then a `<time datetime>`, then their text.
- Without the script, the table is a normal table.

## Notes

- Use `<button>`, not `<input type="submit">`, to get `<Label>` brackets.
- Wrap checkboxes in their label to keep them on one line: `<label><input type="checkbox"> Text</label>`.
- In a `<dialog>`, a `<form method="dialog">` lays out the buttons.

## Prior art

- [mrcoles/markdown-css](https://github.com/mrcoles/markdown-css)

## Development

```sh
npm install
npm run dev
```
