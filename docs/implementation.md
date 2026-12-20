# Implementation notes

## Organization

Each page has an HTML entry point, a neighboring stylesheet, and a classic JavaScript file. The platform intentionally retains its existing inline event handlers while separating presentation from behavior. It has no framework, bundler, or runtime package dependency.

The platform script defines sample data, view renderers, and interaction handlers. The initial render populates the feed, groups, chat, events, dining, and study-space views. All changes exist only for the current page session.

## Rendering user text

Posts, comments, group names, and chat messages are interpolated into HTML templates. The `escapeHTML` helper converts text characters before those fields enter a template, including the post editor. This preserves literal input such as `<b>study group</b>` instead of treating it as markup. This is a targeted rendering improvement, not a complete application security audit.

## Verification

`npm run check` runs syntax checks and the tests in `tests/platform.test.cjs`. The tests execute the real platform script in a small DOM fixture and exercise initial population, post/comment/group/message input, and pagination boundaries.

Before a release, also check both pages in a browser: navigation, mobile layouts, search, edit/delete actions, forms, image paths, keyboard focus, contrast, and reduced motion. Netlify Forms submission requires testing on the configured host. Do not use real personal information in prototype posts or messages.
