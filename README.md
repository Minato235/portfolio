# Personal Website

A zero-dependency static site (HTML + CSS + JS). The design is inspired by motherofalllists.com: off-white background, pastel color-coded pills, a big rotating shape in the hero, and expanding list rows for projects. Includes light/dark mode saved to `localStorage` and a one-click "Copy email" button with a toast.

**Website:** https://portfolio-minato235.vercel.app

```
.
├── index.html      Content and markup
├── styles.css      Color tokens, layout, responsive rules
├── script.js       Theme toggle, copy email + toast, hero shapes, active pill, scroll reveal
├── i-earn-in-dollars.html
├── same-job-different-perspective.html
├── the-creature-on-the-rack.html
└── favicon.svg
```

## Editing content

All text lives in `index.html`. Still to add (search for `Add when ready` in `index.html`):

- Spotify / Apple Music and X links
- CueFlick link when it's public

Project colors come from the class on each row: `row--blue`, `row--teal`, `row--magenta`, `row--gold`, `row--orange`.

## Link preview and 404

- `og.png` (1200×630) is the image shown when the link is shared. After deploying, replace `og.png` in the `og:image` and `twitter:image` tags in `index.html` with the full URL (for example `https://your-site.vercel.app/og.png`). Most apps ignore relative image paths.
- `404.html` is served automatically by Vercel, Netlify and GitHub Pages for unknown URLs. Its "Take me home" link points to `/`. On a GitHub Pages project site (`username.github.io/repo/`), change it to `/repo/`.

## Preview locally

Pick one. Both serve on your machine only (`127.0.0.1`).

Python (preinstalled on macOS):

```
cd "/Users/kukasish/Desktop/Portfolio Webiste "
python3 -m http.server 8000 --bind 127.0.0.1
```

Node:

```
cd "/Users/kukasish/Desktop/Portfolio Webiste "
npx serve -l tcp://127.0.0.1:3000
```

Then open http://127.0.0.1:8000 (Python) or http://127.0.0.1:3000 (Node). Press Ctrl+C to stop the server.

You can also just double-click `index.html`. Everything works from `file://`.

## Deploy

No build step. The publish directory is the project root (`.`).

### Vercel

```
cd "/Users/kukasish/Desktop/Portfolio Webiste "
npx vercel
npx vercel --prod
```

The first command links the project and creates a preview URL. Accept the defaults (no framework, no build command, output directory `.`). The second deploys to production.

### Netlify

```
cd "/Users/kukasish/Desktop/Portfolio Webiste "
npx netlify-cli login
npx netlify-cli deploy --dir .
npx netlify-cli deploy --dir . --prod
```

Or drag the folder onto https://app.netlify.com/drop.

### GitHub Pages

Create an empty repo on GitHub, then:

```
cd "/Users/kukasish/Desktop/Portfolio Webiste "
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

On GitHub: Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)`.
