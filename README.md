# Rama Studio

A responsive personal portfolio with a portrait-led introduction, an interactive 3D copper emblem, project screenshots, camera documentation, a live weather panel, an interactive console, and a 3D bedroom.

## Run

Use Node.js 20 or later.

```sh
npm install
npm run dev
```

On PowerShell, use `npm.cmd` if script execution is restricted. Open http://127.0.0.1:5173.

## Content and assets

Portfolio content is in `src/content.js`. Add verified project URLs, technologies, email, and social links there when available.

The supplied archive is represented in `public/assets`. Optimized WebP versions are used for photography, screenshots, and the autograph. The original image files and videos are retained alongside them.

- The portrait opens in an image viewer.
- Drag the RP emblem or focus it and use the arrow keys. Expand it for a larger 3D view, pause its motion, or double-click to reset it.
- Project screenshots and camera photos open in the same viewer.
- The autograph can be played as a video.
- Personal Space offers an optional animated background.
- The weather panel uses Open-Meteo data and an atmospheric video texture for cloudy conditions.

Project URLs and work dates were not supplied. The site leaves those details unfilled.

## Interactions

- Open Index or press `/` to search all eleven sections.
- Use the image viewer’s arrows or keyboard arrow keys to browse images.
- Type `help` in the console for available portfolio commands.
- Open the bedroom to switch between first and third person. Drag to look and use WASD or arrow keys to move in first person.

## Verification

```sh
npm test
npm run test:browser
```

The browser test expects Chrome at the default Windows installation path. Set `CHROME_PATH` to another executable if needed. Screenshots are saved in `.preview/`.
