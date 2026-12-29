# Al-Husna website

The site for the Al-Husna app, served by GitHub Pages from this branch's root.

- `src/names.json` is copied from the app repo (`assets/names.json`). Copy it again when the app's text changes.
- `src/extra.json` holds the verses (Arabic and Saheeh International, copied from quran.com) and hadith shown on each page, with their source links.
- `src/moments.json` picks which situations appear under "What are you carrying today?".
- `src/style.css`, `src/site.js` and `build.js` make the pages.

Run `node build.js` after any change, then commit the result. `node build.js --preview out.html` writes the whole site as one file.
`node src/share-images.js` redraws the pictures shown when a page is shared (needs Playwright).
