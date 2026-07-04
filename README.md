# Muhammad Sajid Bashir — Professional Portfolio

Source for [sajidbashir24h.github.io](https://sajidbashir24h.github.io), a privacy-conscious portfolio covering applied AI, data engineering, cloud architecture, automation, and software systems.

## Production stack

- Hugo Extended 0.151+
- GitHub Pages and GitHub Actions
- Dependency-free HTML, CSS, and JavaScript
- Public Hashnode metadata synchronized from RSS

## Content structure

```text
content/
├── architectures/
│   ├── _index.md
│   ├── architectures.json
│   └── <category>/<project>/
│       ├── index.md
│       ├── visuals/
│       ├── code/
│       └── docs/
├── insights/
│   ├── _index.md
│   ├── insights.json
│   └── articles/<article>/index.md
├── services/_index.md
├── about/index.md
└── contact/index.md
```

Project directories are self-contained Hugo page bundles. Moving a project folder moves its approved narrative and supporting assets together.

## Local development

```powershell
.\.tools\hugo\hugo.exe server --disableFastRender
```

Use a system Hugo installation when `.tools` is unavailable:

```bash
hugo server --disableFastRender
```

## Release validation

```powershell
python scripts/privacy_check.py
$env:HUGO_CACHEDIR='.hugo_cache'
.\.tools\hugo\hugo.exe --gc --minify --cleanDestinationDir
python scripts/site_audit.py
```

The release audit validates metadata, canonical URLs, structured data, headings, images, links, sitemap, robots directives, and text encoding.

## Publishing rules

- Keep commercial projects anonymous and NDA-safe.
- Never commit credentials, production data, client identities, private URLs, or proprietary source code.
- Keep `portfolio_projects_raw/` local; it is intentionally excluded by `.gitignore`.
- Add architecture discovery metadata to `content/architectures/architectures.json`.
- Set `showHomePage: true` in `content/insights/insights.json` only for editorially selected homepage articles.

Pushes to `main` run privacy validation, synchronize public article metadata, build the production site, audit the generated output, and deploy through GitHub Pages.
