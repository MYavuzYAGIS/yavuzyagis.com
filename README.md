<div align="center">

<img src="docs/readme/hero.webp" alt="The opening of the website" width="100%">

<br><br>

# yavuzyagis.dev

**Sovereignty when authority and capacity come apart.**

The website of Mehmet Yavuz Yağış, political scientist and humanitarian practitioner.

<img src="https://img.shields.io/badge/source-plain%20HTML-274B7A?style=flat-square&labelColor=1B1F2A" alt="Plain HTML">
<img src="https://img.shields.io/badge/languages-EN%20%C2%B7%20FR-A3263B?style=flat-square&labelColor=1B1F2A" alt="English and French">
<img src="https://img.shields.io/badge/host-GitHub%20Pages-274B7A?style=flat-square&labelColor=1B1F2A" alt="Hosted on GitHub Pages">

[English](https://yavuzyagis.dev/) · [Français](https://yavuzyagis.dev/fr/) · [CV](https://yavuzyagis.dev/cv/)

</div>

<br>

## Change something

The site's text is in `index.html`. Every text is in it twice, marked `data-en` and `data-fr`.

```bash
python3 build_fr.py
```

This writes `fr/index.html`, the same page with French as its first language and an address of its own. Never edit that file by hand.

To change the CV, replace `cv/yagis-cv.pdf`. Then update the version and dates as the comment at the top of `cv/index.html` says.

To look at the result:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## What is here

| File | What it is |
| :-- | :-- |
| `index.html` | The site: text, style and script |
| `build_fr.py` | Makes the French page |
| `cv/` | The CV as a PDF and the page that shows it |
| `404.html` | The page for lost visitors |
| `CNAME` | The address GitHub Pages answers to |
| `og-image.svg`, `og-image.png` | Preview card |
| `keybase.txt` | Proof of ownership for Keybase |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | For search engines and phones |

The latest post from the [research blog](https://yavuzyagis.hypotheses.org) is loaded when the page opens. If the blog does not answer, the line stays hidden.
