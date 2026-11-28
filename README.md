# DealBoard — Black Friday deals, checked by hand

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Dimasapn-ai/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Dimasapn-ai/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealBoard is a Black Friday and Cyber Monday deal finder for shoppers. Every deal on the board
was found and checked by hand on Black Friday weekend 2026: the product, the store selling it, a
link to the product at that store, the sale price, the usual price, the discount, and the day and
time the price was checked — plus the deals source the price was read in.

What makes it more than a list is the verdict on every deal: **New low**, **Strong deal**,
**Routine sale**, or **Padded list price**, each with the evidence behind it — what other stores
charge for the same product, and what our sources report about its price history. A 52% headline
discount built on a padded "usual" price is called out as exactly that.

## Features

- 30+ real deals across audio, TVs, computing, phones, gaming, smart home, wearables, reading,
  home, kitchen, toys and fashion, at Amazon, Walmart, Best Buy, Target, Hoka and more
- Live search, plus filters by category, store, minimum discount and verdict, and sorting by
  percentage off, dollars saved, or price
- A page for every deal with the full price evidence and a link out to the store
- Works on desktop and phone, fully offline: the site is static files and loads nothing over
  the network

## Running it

Requires Node.js 22.18 or later. There is no build step and nothing to install.

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

To produce the hand-in output (a copy of `app/` and `screenshots/` plus `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site: `index.html`, `style.css`, `main.js` (routing and filters), `views.js`
  (page rendering), `data.js` (the checked deals)
- `screenshots/` — screenshots of the site running, desktop and phone sizes
- `main.ts` — the hand-in program; copies the site to the output directory and writes the dossier
- `serve.ts` — a tiny local static server for development
- `vendor/makefun-frontend.ts` — the make.fun dossier library, vendored unchanged from the kit

## License

MIT — see `LICENSE`.
