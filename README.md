# Shared website template

The design for two websites:

- [laitzefan.github.io](https://laitzefan.github.io/), Dr. Lai-Tze Fan’s website ([repository](https://github.com/laitzefan/laitzefan.github.io))
- [uai-lab.github.io](https://uai-lab.github.io/), the U&AI Lab’s website ([repository](https://github.com/uai-lab/uai-lab.github.io))

Both sites load these files directly, so **a change pushed here appears on both websites**, usually within about 10 minutes. There is nothing to copy or update in the other repositories.

## What to change where

| To change | Edit |
| --- | --- |
| Colours, spacing, card sizes, headings, phone layout | `css/style.css` here |
| The header, footer, cards, scrolling rows, photo viewer, icons, search | `js/template.js` here |
| The coloured shapes shown when there is no photo | `js/art.js` here |
| A site’s text, photos, projects, and news | `data/` and `assets/img/` in that site’s repository |
| Which sections are on a page, their order, and the menu | `assets/js/pages.js` in that site’s repository |
| A design choice for one site only (text font, logo) | `assets/css/theme.css` in that site’s repository |

## Scrolling rows or all cards at once

Rows of cards scroll sideways by default. In a site’s `assets/js/pages.js`, choose for one row:

```js
cardRow("Projects", cards, { scroll: false })  // show every card at once
cardRow("Projects", cards, { scroll: true })   // scroll sideways
```

To show every card at once in all of a site’s card rows, add `scrollRows: false` to its `SiteTemplate(...)` settings.

## Shared photos

Cross-listed projects use the same photos, but each repository keeps its own copy. To change one, change it in both.

## Preview before you push

Keep the three repositories side by side in one folder, then run this from the template folder:

```bash
python3 preview.py
```

It shows both websites using your local copy of the template. Nothing is published. Check both sites, at full width and phone width, before pushing.

## If something goes wrong

Undo the last change with `git revert HEAD` and push. Both websites recover within about 10 minutes.

## Fonts

Fraunces, Inter, and Public Sans are used under the SIL Open Font License (see `fonts/`).
