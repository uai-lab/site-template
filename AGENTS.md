# Guidelines for AI agents and contributors

Read `README.md` first. **Every push to `main` changes two live websites**, so treat each one as a publication on both.

1. **Check both sites before pushing.** Run `python3 preview.py` and look at several pages of each site at desktop and phone width, in light and dark mode, with no errors in the browser console.
2. **No content here.** Names, text, photos, menus, and page layouts belong to each site’s own repository.
3. **One site only?** Put it in that site’s `assets/css/theme.css` or `assets/js/pages.js`, not here.
4. **Don’t rename or remove** a file, a CSS class, or anything that `SiteTemplate(...)` returns without checking how both sites’ `pages.js` and `.html` files use it. Publish additions here first, then the sites that use them.
5. **Escape all content.** Wrap every value from a site’s data or the URL in `esc()` (or `rich()` or `emph()`, which escape first).
6. **Accessibility (WCAG 2.1 AA).** Visible focus, keyboard operation, `alt` text, AA contrast in light and dark mode, and reduced motion respected.
7. **No tracking, third-party scripts, fonts, or CDNs.** No inline scripts or `on…=` handlers: both sites’ security policies block them.
8. **Keep it static.** No build system, framework, or dependencies.
9. **No secrets or personal information.** This repository is public. Commit with a GitHub noreply email.
10. Text is justified on wide screens only. Phones stay left-aligned.
