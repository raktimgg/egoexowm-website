# EgoExoWM — Project Website

Project page for **"EgoExoWM: Agent-Environment Factorization for World Models"**.

Static site — plain HTML/CSS/JS, no build step.

```
index.html              # the page
static/css/style.css    # styles
static/js/script.js     # video tabs + autoplay of the muted clips while on screen
static/images/          # figures (rasterized from the paper's figure PDFs)
static/videos/          # planning clips + the overview video
.nojekyll               # tells GitHub Pages to serve files as-is
```

## Run locally

From this directory:

```
python3 -m http.server 8000
```

then open http://localhost:8000.
