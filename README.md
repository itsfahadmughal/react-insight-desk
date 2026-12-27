# Insight Desk · React document review

An **AI-assisted portfolio demo** built with React, TypeScript, and Vite to demonstrate a review inbox with synthetic evidence, status updates and traceable review decisions. It uses no proprietary employer code, real supplier data, backend or external AI.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Demo workflow

1. Filter Pending, search by supplier or document ID, and sort by newest, confidence, or title.
2. Select a document and inspect an illustrative preview and metadata.
3. Approve with an optional note or request revision with a required note. A decision stays visible even if it leaves the current filter.
4. Reload the page to inspect the same local review state and history; the footer's reset action restores the seed dataset.

## Technical decisions

- Typed document/status model; pure functions for filtering, sorting, validation and immutable updates.
- Derived counts and visible queue update from the single document state.
- Validated browser storage with fallback for corrupt data. No secrets or credentials.
- Responsive layout, semantic headings/buttons, labelled inputs, keyboard and live-status feedback.
- Unit tests cover search/filter, revision validation, immutability and persistence restoration. Mounted DOM tests check the pending queue, required revision reason and remount of saved decisions. Browser tests exercise the real workflow, including reload and an empty-state reset.
- GitHub Actions verifies build and tests.

## Limitations

The previews, scores and documents are fabricated. Local storage is neither a server-side database nor a tamper-proof audit trail; there are no accounts, authorization, real uploads, production monitoring or real classification. The sample illustrates a workflow instead of claiming to reproduce any commercial system.


## Publish the demo

In repository **Settings → Pages**, choose **GitHub Actions** as the source. Then run **Deploy portfolio demo** from the **Actions** tab on `main`. The workflow builds with the project base path, loads the compiled app in Chromium to verify it, and captures desktop and mobile screenshots before deploying only the compiled site. The deployment run shows the published URL.

After a successful deployment:

- [Live demo](https://itsfahadmughal.github.io/react-insight-desk/)
- [Desktop screenshot](https://itsfahadmughal.github.io/react-insight-desk/screenshots/demo-desktop.png)
- [Mobile screenshot](https://itsfahadmughal.github.io/react-insight-desk/screenshots/demo-mobile.png)

The screenshots are also available as the `demo-screenshots` artifact of the deployment workflow.
