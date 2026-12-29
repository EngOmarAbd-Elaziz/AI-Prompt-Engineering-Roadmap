# Personal Portfolio Website

A minimal starter portfolio built with vanilla HTML, CSS, and JavaScript — no build tools or external dependencies.

## Sections

- **Hero** — Introduction and calls to action
- **About** — Bio and skills list
- **Projects** — Dynamic project cards loaded from `data/projects.json` (with an inline fallback for `file://`)
- **Contact** — Client-side validated contact form (demo mode)

## Customization

1. Replace placeholder copy and links in `index.html`.
2. Add your profile photo to `assets/images/`, project screenshots to `assets/images/projects/`, and your CV to `assets/resume.pdf`.
3. Update project entries in `data/projects.json` (and mirror changes in `FALLBACK_PROJECTS` inside `js/projects.js` if opening directly via `file://`).
4. Connect `js/contact.js` to a form service (e.g., Formspree, EmailJS) or your own backend.
