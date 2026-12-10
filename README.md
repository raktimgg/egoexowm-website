# EgoExoWM — Project Website

Project page for **"EgoExoWM: Agent-Environment Factorization for World Models"**.

Static site — plain HTML/CSS/JS, no build step.

```
index.html              # the page
static/css/main.css     # styles
static/js/main.js       # nav, clip tabs, autoplay while on screen, robustness explorer, copy BibTeX
static/images/          # figures (rasterized from the paper's figure PDFs), og_card.png, favicon.svg
static/videos/          # planning clips + the overview video
v1/index.html           # earlier design (uses static/css/style.css, static/js/script.js)
.nojekyll               # tells GitHub Pages to serve files as-is
```

## Run locally

From this directory:

```
python3 -m http.server 8000
```

then open http://localhost:8000.
