# Aperture — Dilux Lane personal portfolio, restore note

Built 2026-12-17. Live: https://aperture-website-zyberlane.vercel.app

Contents
- Aperture/ — the complete deployable site: index.html, _next/ (component CSS, JS chunks, fonts), images/, videos/ (eight desktop films, eight mobile films, posters), assets/zyberlane/ (credit bar, credits card, hero wordmark, contact swaps), vercel.json, README.md.
- build-scripts/ — how it was produced: rework.py rewrites the mirrored original build into this site (identity, manifesto, about, services copy, footer, wordmark, wall links) and copies his images and films into place; services_patch.py extends the four-card services block to his eight cards in the original's own markup; services.json holds the eight service cards' text.

To restore: deploy Aperture/ to Vercel as a static site (framework preset "Other", no build step), or unzip it anywhere that serves static files. To regenerate from the original mirror, run build-scripts/rework.py then build-scripts/services_patch.py against /tmp/mirror and re-copy assets.

Vercel deploys are blocked when the commit author email is not on the GitHub account; commit as 296080722+diluxlane@users.noreply.github.com, or deploy with a Vercel token.
