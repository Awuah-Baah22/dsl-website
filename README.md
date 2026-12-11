# Dos Santos Limited (DSL) website

The public website for Dos Santos Limited: services, Siemens solutions, projects,
company story, ESG and contact.

- **Live site:** https://www.dossantoslimited.org (Cloudflare address: https://dsl-website-1y7.pages.dev)
- **Built with:** plain HTML, CSS and JavaScript. No framework, no build step,
  no packages to install.
- **Hosting:** Cloudflare Pages, connected to this GitHub repository.


## Run it on your computer

1. Open the folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

Any simple web server works too, for example `python3 -m http.server`.
Opening the files straight from disk mostly works, but the video and the
contact form behave best through a server.


## How updates go live

Cloudflare Pages publishes the `main` branch automatically.

| Branch | What happens |
|---|---|
| `main` | Every push goes live on the site within about a minute. |
| Any other branch | Cloudflare builds a **preview** at `https://<branch-name>.dsl-website-1y7.pages.dev`, without touching the live site. |

The safe way to make a change:

1. Create a branch from `main` and make the change there.
2. Check the branch preview link on a computer and on a phone.
3. Merge the branch into `main` to put it live.

The free Cloudflare plan allows 500 builds a month, so group small changes
together rather than pushing each one on its own.


## Folder structure

```
index.html          Home
services.html       Services
siemens.html        Siemens LV, MV and process automation products
projects.html       Projects: ENI Ghana track record, client portfolio, gallery, client network
about.html          About: story, locations, mission and vision, values, policies
esg.html            Environmental, social and governance
contact.html        Contact form, office details and maps
thank-you.html      Shown after the contact form is sent
404.html            "Page not found"

css/
  base.css          Colours, fonts, buttons, section spacing, photo slots, scroll-in animation
  layout.css        Header, menus and footer
  components.css    Shared blocks: logo strips, cards, accordion, gallery carousel, lightbox, form
  pages.css         Sections that belong to a single page

js/
  main.js           Runs on every page: header, mobile menu, scroll-in animation, photo slots,
                    moving logo strips, Siemens product rows, back-to-top button, contact form
  pages/
    home.js         Home hero slideshow
    services.js     Support services slider and the maintenance photo carousel
    projects.js     Gallery carousel (photos and video) and the full-screen photo viewer
    about.js        Core values animation

images/
  site/             Hero photos, gallery photos, logo files, video poster
  site-video.mp4    The "Pipeline repairs" video in the gallery
  clients/          Client and partner logos
  projects/         ENI project photos and portfolio logos
  services/         Service photos
  siemens/          Siemens product images
  illustrations/    Drawings shown where a photo has not been supplied

policies/           Policy PDFs linked from the About page
sitemap.xml, robots.txt   For search engines
_headers                  Security and caching settings for Cloudflare Pages
IMAGE-SLOTS.txt     The original photo checklist from the first build
                    (some file names have changed since)
```

The header (menu) and footer are copied into every page. A change to either
must be made on all 9 pages.


## How to change things

| I want to ... | Where |
|---|---|
| Change wording | The page's `.html` file. Keep the surrounding tags as they are. |
| Change a colour or font | `css/base.css`, section 1 (tokens) |
| Change a menu link | The `<header>` at the top of every page |
| Change footer details | The `<footer>` at the bottom of every page |
| Add a Home hero photo | `index.html`: copy one `<img class="home-hero__slide">` line and change `src` |
| Add a gallery photo | `projects.html`, Gallery section: copy one `<figure class="carousel__slide">` block, then change the image and caption |
| Add a gallery video | Copy the `carousel__slide--video` block. Set the video `src` and a `poster` (a still shown before it plays). |
| Change gallery timing | `js/pages/projects.js`: `DELAY` (now 5000 = 5 seconds per slide) |
| Add a client logo | Moving strip: copy one `logo-strip__item`. Portfolio grid: copy one `client-card`. |
| Link a Siemens product | `siemens.html`: replace `href="#"` on that product's "View details" link |
| Replace a policy PDF | Put the new file in `policies/` with the same name |

Dots, counters and slide numbers are built by the scripts, so adding or
removing a slide needs no JavaScript change.


## Photos and logos

- Export photos as JPG, about 1600 px wide, under about 400 KB.
- Crop off camera date stamps and watermarks before adding a photo.
- Trim empty space around logos, so every logo shows at the same height.
- Use lowercase file names with hyphens (`pipeline-works.jpg`). Spaces work
  but are easy to mistype.
- Missing files never show as broken images. A photo slot
  (`<img data-slot ...>`) shows a neat placeholder, and a missing logo shows
  the company name instead.


## Useful classes

- `reveal`: fades the element up when it scrolls into view.
- `img data-slot`: a photo slot (see above). Add `data-fallback="file.svg"`
  to show a drawing until the photo exists.
- `section`, `section--cloud`, `section--dark`: section spacing and backgrounds.
- `btn` with `btn--primary`, `btn--outline`, `btn--orange`, `btn--ghost` or
  `btn--white`: buttons.


## Contact form

The form checks every field and has a "Book a meeting" option. Messages are
sent by **Web3Forms** (https://web3forms.com) and emailed to the inbox linked
to the access key in `contact.html` (`data-access-key` on the `<form>`).

- No key yet: the form tells visitors to call or email instead.
- On a local preview the form only checks the fields; it does not send.
- To change the inbox, create a new key at web3forms.com for that address
  and replace the key in `contact.html`.

## Search engines and site settings

- **Main address:** `https://www.dossantoslimited.org`. Every page has a
  canonical tag pointing there, and `sitemap.xml` and `robots.txt` use it too.
- **Page titles and previews:** each page has its own `<title>`, description,
  and social preview tags (the preview photo is `images/site/share-image.jpg`).
- **Company details for Google:** the `application/ld+json` block at the end of
  each page's `<head>`. Update it if the address, phone or email changes.
- **`_headers`:** security settings and caching for Cloudflare Pages. It also
  keeps the `pages.dev` address out of Google. If you add a script or embed from
  another website, add that site to the `Content-Security-Policy` line, or the
  browser will block it.


## Still to do

- Six logos are still missing: Hyper City, Layher, Sparrows, Westbridge,
  Savoir-Faire Energy and CypherCrescent. Their names show until the files are added.
- The Home page "Selected projects" cards still have placeholder text.
- Add the Web3Forms access key to `contact.html` (see "Contact form").
- Later: Siemens product prices and online payment. This needs a payment
  provider (for example Paystack) and a small backend.
