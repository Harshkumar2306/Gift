# Royal Indian Wedding Invitation Website

A luxury, smoothly animated, bilingual (**English + Hindi**) Indian wedding invitation website built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lenis. Responsive across phones, tablets/iPads, and desktops.

## Features
- **Interactive Satin Ribbon Pull-Down Opening**: Embroidered lavender raw-silk double doors (tailored portrait artwork for phones, widescreen symmetrical artwork for computers) with a hand-tied 3D satin bow (6 independent physically-shaded PNG layers), taut satin ribbon bands that bend down into a V-swag on tap, draped micro-pearl cords, a swinging antique gold & ruby chandbali latkan pendant, gentle chime + ambient Indian melody audio, petal shower, and smooth silk-door parting reveal.
- **Full-Bleed Mandap Hero**: Separate phone and desktop art direction with scroll-linked parallax, sunrise glow, gliding doves, `|| श्री गणेशाय नमः ||`, names, date & city, and floating music/navigation/replay controls.
- **3D Opening Wedding Book & Live Countdown**: A hardcover lavender-silk wedding book that physically swings open in 3D as you scroll down (and closes back as you scroll up), revealing the Hindi welcome note (`सादर आमंत्रण`) on the left page and the Bride & Groom (`वधू` / `वर`) details on the right page, followed by a live ticking countdown with animated digit transitions.
- **Arched Wax-Seal Calendar (`Save the Date`)**: Dynamic monthly calendar with embossed `H & Z` wax seal, scroll-drawn dotted gold arch halo, clickable highlighted function days with preview cards, Google Calendar link, and RFC 5545 IST `.ics` calendar file downloads (Apple/Outlook/Android).
- **The Celebrations Timeline**: Auto-derived day filter tabs (`Tilak`, `Haldi`, `Mehndi`, `Sangeet`, `Baraat & Shubh Vivah`), matching fine-art watercolor illustrations inside living parallax arch frames, scroll-drawn gold-to-berry timeline spine with blooming lotus nodes, attire color swatches, Google Maps directions, per-event `.ics` downloads, and detailed schedule modals.
- **The Venue & Share Footer**: Centered heritage venue card with panoramic illustration, weather note, Google Maps link, copyable concierge phone, WhatsApp link, and one-click invitation sharing (WhatsApp, Copy Link, native Share).
- **Bidirectional Smooth Scroll Motion**: Lenis smooth inertia scrolling, top hairline progress ribbon with glowing pearl tip, scroll-direction reactive petal breeze, and parallax watercolor floral corners across sections.

## Easy Customization
Edit a **single file** to personalize everything:

```
src/config/weddingConfig.ts
```

Update:
- Bride & groom names, parents' names, monogram, and wedding hashtag
- Wedding date/time (`weddingDateISO`, `weddingMonthIndex`, `weddingYear`, `weddingDayNumber`, `displayDate`)
- Event details (day tabs in **The Celebrations** and highlighted days on **Save the Date** update automatically from `events`)
- `rsvpWhatsApp` (digits only with country code, e.g. `919876543210`) for the concierge WhatsApp button
- `customMusicUrl` (optional direct MP3 URL; leave blank to use the built-in gentle Web Audio melody)

Also update the `<title>` and Open Graph meta tags in `index.html` with the couple's names (and swap `public/og-invite.jpg` if you want a custom WhatsApp preview image).

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy to Vercel
`vercel.json` is pre-configured.
1. Push this folder to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Vercel automatically detects Vite (`npm run build` → `dist`) and deploys globally.

## Deploy to Render
`render.yaml` is pre-configured.
1. Push this folder to GitHub.
2. On [Render](https://render.com), choose **New → Static Site** (or **Blueprint** to auto-read `render.yaml`).
3. Build command: `npm install && npm run build`, Publish directory: `dist`.
