# Kirk Patoucheas

[Portfolio](https://patoucheas.github.io/) · Product design and frontend engineering in Montréal.

## Run locally

Serve the repository root with any static HTTP server. For example, run the following command and open [the preview](http://127.0.0.1:4321/).

```sh
python3 -m http.server 4321 --bind 127.0.0.1
```

GitHub Pages serves the HTML, CSS, JavaScript, images and fonts directly. There is no build step.

## Edit the portfolio

- `index.html` holds the homepage, work order, interface previews, profile and contact links. Interfaces opens first. Each card stores its optional cover in a template until the visitor selects Covers or Index.
- `work/<project>/index.html` holds each case study. Keep the project number and next-project link in sync with the homepage. The header and footer use plain HTML on each page.
- `styles/site.css` and `scripts/site.js` handle shared typography, navigation, the clock and transitions. The portfolio, project and product files cover the gallery, case studies and dashboard demos.
- `scripts/products.js` renders the Tesla, Budgy and CGM examples from local sample data. The Intelevents, ExpoTools and LastSet interactions live in their own scripts.
- `assets/lastset/` and `assets/work/` contain the original product captures. `assets/editorial/` contains generated illustrations in photographic style. These are concept images. The interactive demos contain illustrative data.
- `assets/previews/` contains smaller screenshots and static alternatives for browsers without JavaScript. `assets/social/` contains 1200 × 630 JPEGs used for link previews. Font licenses are in `assets/fonts/`.
- `lastset/privacy/` and `lastset/support/` are the app’s standalone pages. Keep those URLs stable.

## Check a change

1. Load the homepage in a new tab. Check all three views, open a case study and go back.
2. Check the LastSet gallery and App Store link, lead sorting, price history, budget categories, display delay and both ExpoTools markets.
3. Open the full-size captures with a keyboard and close them with Escape.
4. Check phone and desktop layouts, reduced motion and the static content with JavaScript disabled.
5. Run `git diff --check` before committing.
