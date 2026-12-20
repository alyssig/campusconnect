![CampusConnect — campus discovery and community prototype](docs/header.svg)

# CampusConnect

Campus discovery, dining, study spaces, and student communities in one interface. An independent front-end prototype by [Alyssia (Gabrielle) Gaston](https://alyssia-gaston.netlify.app/), built with **HTML, CSS, and JavaScript**.

[Launch website](https://campusconnect-uofsc.netlify.app/) · [Platform source](platform/index.html) · [Implementation notes](docs/implementation.md)

## What you can explore

| Area | Implemented interactions |
| --- | --- |
| Discovery | Illustrated campus map, search, dining and study-space directories |
| Community | Sample feed, posts, comments, groups, and direct-message interfaces |
| Events | Event discovery and in-memory RSVP interactions |
| Moderation | Client-side demonstration with sample reports and a word filter |

**Status: prototype in development.** These interactions use browser sample data. State resets on refresh; there is no shared messaging service or production authentication. The external launch website may differ from this source.

## Run locally

No dependency installation or compilation is needed. Open `platform/index.html` or `launch-page/index.html` in a browser, keeping the neighboring CSS, JavaScript, and image files in place.

For a local web server, run this from the repository root if Python is installed:

```sh
python -m http.server 8000
```

Open [the platform](http://localhost:8000/platform/) or [the launch page](http://localhost:8000/launch-page/).

## Check the code

With Node.js 22 or later:

```sh
npm run check
```

This checks JavaScript syntax and runs dependency-free tests for initial rendering, literal display of user-entered text, and pagination. GitHub Actions runs the same command on pushes and pull requests. The tests use a small DOM fixture; browser layout, keyboard navigation, and compatibility still need manual review.

## Repository structure

```text
launch-page/          Marketing page, styles, script, and creator image
platform/             Product prototype, styles, script, and campus images
tests/                Functional tests using Node's built-in test runner
docs/                 Project artwork and implementation notes
.github/workflows/    Automated checks
```

## Design and accessibility

The interface combines garnet, black, and white with editorial typography and terminal-inspired details. The pages include skip links, visible keyboard focus, and reduced-motion styles. This is a starting point for accessibility testing, not a conformance claim. Google Fonts are loaded externally.

## Current boundaries and next steps

- State is held in memory; the displayed user is a prototype profile.
- The map is illustrated. Routing, occupancy, and busyness are not live services.
- Client-side moderation is a demonstration; server-side enforcement is future work.
- The launch form uses Netlify Forms markup and requires a correctly configured deployment to collect submissions.
- Persistent storage, authentication, and Supabase integration remain planned work.
- Dark mode, mobile layouts, and keyboard flows need further usability testing.

This is an independent student project. No University of South Carolina endorsement is claimed.
