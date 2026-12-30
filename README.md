<div align="center">

<img src="docs/readme/hero.webp" alt="The opening of the website: a ring of white blocks standing inside taller outlines, above the name Mehmet Yavuz Yağış" width="100%">

# yavuzyagis.dev

The website of Mehmet Yavuz Yağış, political scientist and humanitarian practitioner.

[English](https://yavuzyagis.dev/) · [Français](https://yavuzyagis.dev/fr/) · [CV](https://yavuzyagis.dev/cv/)

</div>

## Changing something

| To change | Do this |
| :-- | :-- |
| The CV | Replace `cv/yagis-cv.pdf`. The page reads the date and page count from the file. |
| The list of posts | Nothing. It comes from the [blog](https://yavuzyagis.hypotheses.org) each time the page opens. |
| The colours | Edit the two lists at the top of `assets/site.css`: blue and burgundy. The ring uses them too. |
| The English text | Edit `index.html`. |
| The French text | Edit `fr/index.html`. |

There is nothing to build. Push to `main` and GitHub Pages publishes it.

To look at it first, run this and open `http://localhost:8000`:

```bash
python3 -m http.server 8000
```

## How it works

The ring is the argument of the research. The outline of each slab is *auctoritas*, the recognised right to rule. The solid block is *potestas*, the capacity to carry decisions out. The bright line is the gap between them.

Each section of the page names a state of the ring in `data-state`. The states are listed at the top of `assets/scene.js`.

| File | What it is |
| :-- | :-- |
| `index.html`, `fr/index.html` | The page, once in each language |
| `assets/scene.js` | The ring, drawn with Three.js |
| `assets/site.js` | Scrolling and movement (Motion, from the makers of Framer Motion), and the blog list |
| `assets/site.css` | The look of every page |
| `assets/model.webp` | A still of the ring, for browsers that cannot draw it |
| `cv/`, `404.html` | The CV and the page for lost visitors, both languages in one file |

Three.js and Motion load from jsDelivr at fixed versions, so they do not change on their own. People who ask their device for less movement get the same page without the animation.
