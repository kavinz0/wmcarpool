# West-MEC Carpool

A carpool finder for families of students at West-MEC (Western Maricopa Education Center) campuses in Arizona. Parents say which high school, program, campus and session their student has, and the site shows other families on the same route on a map. From there they can compare routes, open drive times in Google Maps, and message each other.

> West-MEC Carpool is an independent community project, not an official West-MEC service. West-MEC and campus names belong to the Western Maricopa Education Center. Visit [west-mec.edu](https://www.west-mec.edu) for official information.

## What's in it

- **Setup:** high school, program, campus, session and days, home area (ZIP code or cross streets, rounded to about a mile), where rides start, how you carpool, and a short profile, then a review screen.
- **Matches:** families on the same route on an OpenStreetMap street map, with reasons each one matches, filters with counts, and an invite link when there are none.
- **Compare routes:** your route and another family's. Google Maps links use an approximate start point, never an exact home address.
- **Messages:** full-screen chat with a filter for bad language, links and scams, a shared driving schedule, and Report and Block.
- **Pages:** Safety tips, Privacy, Terms and About, each with its own link (`#/safety` and so on). Browser Back and Forward work between steps.

The families and chat replies are sample data. There is no backend yet: answers, messages and settings are saved in the browser's local storage.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The built site, a single file you can open or host as is |
| `src/app.tpl.html` | Source template (HTML, CSS and JS) |
| `src/data.js` | Campus, program and high school data used by the site |
| `vendor/leaflet.css` | Leaflet 1.9.4 stylesheet, inlined at build time |
| `data/` | Research data: campuses, programs and member high schools as JSON and CSV |
| `build.py` | Builds `index.html` from the template |
| `tests/smoke.js` | Playwright walk-through of the whole app with accessibility checks |
| `assets/` | Share image (1200×630), favicon and app icons |
| `404.html` | Not-found page |
| `vercel.json` | Clean URLs, security headers and asset caching on Vercel |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | Search engines and home-screen install |

## Build and run

```sh
python3 build.py          # writes index.html
open index.html           # or serve the folder with any static host
```

To run the smoke test:

```sh
npm i playwright axe-core
node tests/smoke.js 390   # also try 360, 768, 1440; add rm for reduced motion
```

## Hosting

`index.html` works on GitHub Pages. In the repository settings, go to **Pages** and deploy from the `main` branch root.

## Data notes

Addresses in `data/` come from public directories, compiled on 2026-11-28. See `address_status` in the CSVs and the notes in `westmec-data.json`. Check them before relying on them.
