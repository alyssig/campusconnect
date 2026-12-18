# CampusConnect

**A campus discovery and community front-end prototype.**

CampusConnect explores a single interface for University of South Carolina navigation, dining, study spaces, accessibility information, student groups, events, and recommendations.

Built by [Alyssia (Gabrielle) Gaston](https://alyssia-gaston.netlify.app/).

## Explore

- [Pre-launch website](https://campusconnect-uofsc.netlify.app/) — link provided by the project; availability has not been verified in this documentation update.
- [Platform source](platform/index.html)
- [Launch-page source](launch-page/index.html)

## Implemented prototype interfaces

The platform contains campus discovery, a social feed, groups and direct-message interfaces, event RSVP interactions, dining and study-space directories, and a moderation demonstration. These interactions use sample data in the browser.

## Current boundaries

- State is stored in memory and resets on refresh.
- The user profile is hardcoded; there is no production authentication.
- The campus map is illustrated rather than backed by a live mapping or routing API.
- Busyness indicators are time-based estimates, not measured occupancy.
- The word filter demonstrates client-side behavior; production moderation requires server-side enforcement.
- No production backend or multi-user messaging service is included.
- Dark mode is an initial implementation and needs further review.

Supabase integration for database, authentication, and storage is planned.

## Run locally

No package installation or build step is required. Open either HTML entry point in a browser:

- `launch-page/index.html`
- `platform/index.html`

Keep the image files alongside their respective HTML files. An optional local static server can be started from the repository root:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000/platform/` or `http://localhost:8000/launch-page/`.

## Structure

- `launch-page/` — pre-launch page and associated image.
- `platform/` — product prototype and supporting photographs.
- `README.md` — project overview and limitations.

## Technology and design

HTML, CSS, and JavaScript without a front-end framework or build system. The garnet, black, and white visual language combines editorial typography with terminal-inspired details. Google Fonts are loaded externally.

## Next steps

Implement persistent storage and authentication, replace simulated services where appropriate, and validate behavior through accessibility and usability testing. Interface presence does not imply production readiness.

This is an independent student project; no university endorsement is claimed.
