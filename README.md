# West-MEC Carpool

A carpool finder for families of students at West-MEC (Western Maricopa Education Center) campuses in Arizona. Parents say which high school, program, campus and session their student has, and the site shows other families on the same route on a map. From there they can compare routes, open drive times in Google Maps, and message each other.

> West-MEC Carpool is an independent community project, not an official West-MEC service. West-MEC and campus names belong to the Western Maricopa Education Center. Visit [west-mec.edu](https://www.west-mec.edu) for official information.

## What's in it

- **Setup in seven steps:** high school, program, campus, session, starting point, driver or rider, and a short profile.
- **Route map:** drawn on a simple mile grid of the West Valley, built with Leaflet. It uses no map tiles.
- **Compare routes:** shows your route and another family's on the map. Google Maps links use an approximate start point, never an exact home address.
- **Messages:** full-screen chat with a filter for bad language, links and scams, plus suggested replies and emoji.
- **Settings:** profile, carpool, privacy and safety, notifications, and themes (Light, Dark, Match device, Liquid Glass).

The families and chat replies are sample data. There is no backend yet. Settings are saved in the browser's local storage.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The built site, a single file you can open or host as is |
| `src/app.tpl.html` | Source template (HTML, CSS and JS) |
| `src/data.js` | Campus, program and high school data used by the site |
| `vendor/leaflet.css` | Leaflet 1.9.4 stylesheet, inlined at build time |
| `data/` | Research data: campuses, programs and member high schools as JSON and CSV |
| `build.py` | Builds `index.html` from the template |
| `tests/smoke.js` | Playwright smoke test for phone, desktop, reduced motion and dark mode |

## Build and run

```sh
python3 build.py          # writes index.html
open index.html           # or serve the folder with any static host
```

To run the smoke test:

```sh
npm i playwright
node tests/smoke.js
```

## Hosting

`index.html` works on GitHub Pages. In the repository settings, go to **Pages** and deploy from the `main` branch root.

## Data notes

Addresses in `data/` come from public directories, compiled on 2026-11-28. See `address_status` in the CSVs and the notes in `westmec-data.json`. Check them before relying on them.
