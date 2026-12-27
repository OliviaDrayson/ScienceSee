# ScienceSee

ScienceSee shows a scientific figure next to a version recoloured for a reader with colour blindness. It also offers colour-blind friendly palettes for people making figures.

![ScienceSee showing a line chart beside its adapted version](images/screenshot.png)

## What it does

- Opens an image (PNG, JPEG, WebP or GIF) or a PDF and shows the original and adapted versions side by side.
- Adapts the colours for weak green, weak red, blue-yellow or no colour vision.
- Handles charts, rainbow heatmaps and microscopy images in different ways.
- Zooms both pictures together, names the colour under the pointer and previews how the reader sees each version.
- Downloads the adapted figure as a PNG.
- Lists palettes to copy as hex codes, Python or R.

Files you open are processed in your browser and are not uploaded.

## Put the page online with GitHub Pages

1. Open this repository on GitHub and go to **Settings**, then **Pages** in the sidebar.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose the **main** branch and the **/ (root)** folder, then click **Save**.
4. Wait up to 10 minutes, reload the page, and click **Visit site**.

With a free GitHub account, the repository has to be public for this to work.

To change the site later, upload the changed files to the same place. GitHub updates the page by itself.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: text, layout and styles |
| `js/app.js` | Buttons, menus, zoom, file opening and the built-in examples |
| `js/engine.js` | Colour blindness simulation and recolouring |
| `js/pdfjs/` | PDF reader (pdf.js) |
| `fonts/` | Lexend and DM Sans |
| `images/` | Logo, title and screenshot |

There is nothing to install or build.

## How the colours are worked out

The tool changes the colours in the picture. It does not extract the data and plot it again.

- **Simulation:** Machado, Oliveira and Fernandes (2009) for red-green types, and Brettel, Viénot and Mollon (1997) for blue-yellow.
- **Colour difference:** CIEDE2000. A difference under 10 counts as easily confused. This is a working value chosen for this tool.
- **Charts:** colours that clash for the reader are swapped for ones that stay apart.
- **Rainbow heatmaps:** each colour is matched to its position on the original scale, then redrawn at the same position on a smoother one.
- **Microscopy:** stains are recoloured separately where the panels can be told apart.

## Limits

- The preview shows an average reader, and people differ.
- The tool only knows the colours in the picture, so check anything important against the original data.
- Merged microscopy images with several similar stains cannot always be separated fully.
- It is not a test for colour blindness.

The example figures use made-up data.

## Credits

- Palettes: Okabe and Ito; Paul Tol; viridis; cividis (Nuñez, Anderton and Renslow); roma (Fabio Crameri, Scientific colour maps); PuOr (Cynthia Brewer, [ColorBrewer](https://colorbrewer2.org/)).
- [pdf.js](https://mozilla.github.io/pdf.js/) by Mozilla, Apache License 2.0.
- [Lexend](https://github.com/googlefonts/lexend) and [DM Sans](https://github.com/googlefonts/dm-fonts), SIL Open Font License 1.1.

The licences for pdf.js and the fonts are in their folders.
