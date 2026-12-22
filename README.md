# FLUXSUALS — static site build (v1)

A hand-coded rebuild of the FLUXSUALS portfolio: same pages, same text, same
layout, same fonts, same navbar and footer, page for page and screen for
screen. Plain HTML, CSS and JavaScript — no framework, no build step, no
dependencies.

## What is in here

```
fluxsuals-site/
├── index.html                  Work page (home)
├── contact.html                Contact page
├── projects/                   12 project pages
│   ├── modern-terrace-design.html
│   ├── heritage-inspired-bedroom-design.html
│   ├── refined-palette-living-dining-area.html
│   ├── contemporary-living-dining-room.html
│   ├── interior-project.html
│   ├── residential-building-facade-design.html
│   ├── bathroom-design-concept.html
│   ├── bathroom-interior-design.html
│   ├── daughters-bedroom-design.html
│   ├── bedroom-interior-design.html
│   ├── soft-minimal-living-area.html
│   └── bathroom-work.html
├── css/
│   └── style.css               All styling, one file, commented by section
├── js/
│   └── main.js                 Mobile menu, cover hover on touch, lightbox,
│                               back-to-top, contact form
├── fonts/
│   ├── clone-rounded-regular.woff2     (weight 400)
│   ├── clone-rounded-semibold.woff2    (weight 600)
│   └── clone-rounded-bold.woff2        (weight 700)
├── images/
│   ├── covers/                 12 cover images, one per project
│   └── projects/<project>/     gallery images, numbered per project
├── robots.txt
└── sitemap.xml
```

134 images in total: 67 photographs, each also saved at 800 px wide for phones
(`...-800.jpg`). Every image is named after what it shows and what it belongs
to, e.g. `images/projects/modern-terrace-design/modern-terrace-design-04.jpg`.

## Running it

Open `index.html` in a browser, or serve the folder:

```
cd fluxsuals-site
python -m http.server 8000
```

Then go to http://localhost:8000. Serving it (rather than double-clicking the
file) is the accurate test: fonts and relative paths behave exactly as they
will on a server.

To put it online, upload the contents of this folder to the web root of the
domain. Nothing needs installing.

## Before you go live

1. **Domain in `sitemap.xml` and `robots.txt`.** Both say
   `https://www.fluxsuals.com`. Change that to the real domain if it is
   different, then submit `sitemap.xml` in Google Search Console.
2. **The contact form sends nothing yet.** It validates the three fields and
   shows the same "Thank you!" state as the original, but there is no backend.
   Point it at a mail script (for example a small `contact.php` using `mail()`)
   in `js/main.js`, at the comment marked `No backend is wired yet`. Until
   then, treat the form as a design element only.
3. **Footer text.** The original's footer reads "Powered by Adobe Portfolio",
   the platform's own credit. This build keeps the footer element and its
   spacing but leaves it empty, at the owner's request. To put text back, edit
   `.footer-text` in the `footer()` helper in `build.py`.

## Fonts

The typeface is **Clone Rounded Latin** (400, 600, 700), the same one the
original uses, self-hosted from `fonts/` so the site does not depend on an
Adobe Fonts kit tied to the old domain. It is a licensed Adobe Font. If you
would rather serve it from your own Adobe Fonts web project, replace the three
`@font-face` blocks at the top of `css/style.css` with your kit's `<link>`.

## Editing notes

- Sizes, spacing and colours are the measured values from the live site, so
  changing one number shifts the design. The breakpoints are 932 px and 540 px,
  the same two the original uses.
- Project pages are built from two block types: a full-width image
  (`.project-module-image`) and a justified image row (`.grid`). A grid item's
  share of the row comes from its inline `flex-grow` and `flex-basis`, and its
  shape from `aspect-ratio`. Copy an existing block to add one.
- Covers on the Work page show the title and description over the photo on
  hover, and on the first tap on a phone.
- Every project page ends with a "You may also like" row of four other
  projects, then a short centred line of text where the original has one
  ("SPOTLESS DESIGN", "FLUXSUALS"). Those lines are copied as they appear,
  including the missing space in "BATHROOMSOFTWARE USED - 3DS MAX, CORONA
  RENDERER" on the BATHROOM page, which is how the original reads.
- Every image has descriptive alt text, every page has its own title and meta
  description, and the Open Graph tags point at that project's cover image.

## Screens checked

Work, Contact and every project page, at 1585 px and 390 px wide, compared
against the original side by side: header, nav, logo, intro text, cover grid,
page titles, body text, image crops, gallery rows, form, footer and the
back-to-top button all line up.
