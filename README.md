# Marks — a local bookmark shelf

**Live:** https://ziadtaham.github.io/bookmark-manager/

A bookmark manager that keeps everything in the browser. No account, no server, no sync.

## What it does

- **Add** a link with an optional title and up to five tags. Bare domains are normalised to `https://`.
- **Search** titles, links and tags; press `/` anywhere to jump to the search box.
- **Filter** by tag from the shelf sidebar, with counts.
- **Sort** by newest or A–Z.
- **Delete** with an undo action in the toast.
- **Export / import** the whole shelf as JSON.
- Six starter links (MDN, Can I use, web.dev and others) are seeded on first run so the page is not empty.

## Storage

Everything is stored in `localStorage` under this site's origin. Clearing site data clears the shelf, which is why export exists.

## Run locally

Open `index.html`, or `npx serve .`.

Plain HTML, CSS and JavaScript. No build step, no dependencies.
