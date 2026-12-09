# 10,080 Hours

An interactive anniversary website built as a gift for our 14-month anniversary. It turns a pixel-art cinema into four playable stations. Each station unlocks 2,520 hours and brings the visitor closer to a private screening.

## Website preview

![Home page showing the pixel-art cinema lobby, its four stations, and the anniversary progress tracker](.github/readme-images/cinema-lobby.png)

Walk through the lobby with a keyboard or touch controls, meet the pixel-art characters, and look for three hidden starfish.

## Inside the cinema

### Ticket booth

Answer three questions about shared memories to stamp your cinema ticket.

![Ticket booth quiz showing the first question and its four answer choices](.github/readme-images/ticket-booth.png)

### Popcorn arcade

Move the popcorn bucket to catch snacks and reach 14 points, one for each month together. Watch out for burnt film reels.

![Canvas arcade game with falling popcorn and pizza and a score tracker](.github/readme-images/popcorn-arcade.png)

### Photobooth lab

Explore nine photos and three clips in their original form or as ASCII, animated pixel art, and Bayer dithering. The lab also includes an interactive 4-cut photobooth.

![Photobooth lab showing a dithered photo beside its animated pixel-art version](.github/readme-images/photobooth-lab.png)

### Mirror corner and Screen 01

Revisit mirror photos in pixel art, then open Screen 01 to read the anniversary letter and download a keepsake ticket as a PNG.

![Pixel-art mirror scene with the button to open Screen 01](.github/readme-images/mirror-screening.png)

## Built with

The site uses React, TypeScript, Vite, and Tailwind CSS. Canvas 2D powers the arcade, filters, and PNG export. Web Audio generates retro sound effects, and local storage saves progress in the browser.

## Run locally

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
```
