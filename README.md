# Tallykeep · Raid ledger

A small React app for the person running a guild raid: mark who attended, award everyone their points in one batch, and check exactly why a player's balance changed.

[Try the interactive demo](https://entyen.github.io/dkp-dashboard-demo/) · No login or installation. All names, raids, balances and transactions are fictional.

![Tallykeep: a ranked guild roster next to the attendance panel for The Glass Bastion](media/preview.webp)

## Try it in 30 seconds

1. Three raiders are selected for **The Glass Bastion**. Leave them selected or adjust the checkboxes. Each participant earns **20 DKP** (raid points).
2. Click **Award attendance**. The raiders' balances and rankings update, and their checkboxes lock for this raid.
3. Open **Journal** to see the recipients, amount per player and reason. Switch on **Include opening balances** to reconcile the totals. **Reset demo** or refresh the page to start over.

## Portfolio case

**Context.** Guilds use DKP (Dragon Kill Points) to track raid participation and distribute loot. A balance alone does not tell a player whether a raid was credited or why points were spent. This independent case study makes the accounting visible.

**Project owner: Roma.** This portfolio entry focuses on the guild officer's interface. The private project uses React, TypeScript and Vite on the frontend; this demo uses that same stack, with no dependency on the deployed bot.

**What this demonstrates.** The same set of typed ledger entries drives the player standings and the audit view. Awarding attendance adds a single event for the selected members; it does not independently edit a second table of balances. A player can only be credited once per raid. Filtering the roster never silently changes the award list. Historical entries include a loot deduction, so the ledger illustrates more than a rising counter.

**Scope.** This is a from-scratch portfolio example of a workflow from a private guild-bot project, not an export of that application or its data. The demo focuses on the officer's front-end experience, with an original SVG illustration, synthetic fixtures, and no accounts, API calls, external fonts, analytics or persistence. It does not claim to run a production bot.

## Run locally

Requires Node.js **22.13+** and npm.

```sh
npm ci
npm run dev
```

```sh
npm test          # ledger rules, duplicate awards and rankings
npm run typecheck # strict TypeScript
npm run build     # optimized static site in dist/
npm run preview   # preview the build locally
npm run pages     # regenerate docs/ for GitHub Pages (main → /docs)
```

**Stack:** React, TypeScript, Vite, plain CSS and Node's built-in test runner. No database or credentials needed.

| File | Responsibility |
| --- | --- |
| `src/ledger.ts` | Fictional roster, initial transactions, balance projection and award rules |
| `src/App.tsx` | Attendance selection, filtering, sorting, journal and reset |
| `src/Illustration.tsx` | Original local SVG for the raid's field map |
| `tests/ledger.test.mjs` | Accounting and repeat-credit regression tests |
