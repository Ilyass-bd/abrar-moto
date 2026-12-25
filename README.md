# Abrar Moto

A demo motorcycle shop: every bike shows its price on a tag. Buyers filter by use or engine size, compare two bikes, ask on WhatsApp or book a test ride or visit. The owner sees the requests on a protected screen. French, English and Arabic, light and dark, made for phones first.

Live demo: https://abrar-moto.ilyass-bd.workers.dev

![Screens](screenshots/overview.png)

## Adapt it for a real client

Everything about the shop is in `site.config.json`: name, contacts, address, opening hours, colours, bikes, prices, badges and photos. Put photos in `public/photos/`. Set `monthlyMonths` to `0` to hide monthly amounts; they are only price divided by months, not a credit offer.

## Run it

```
npm install
npm test
npm start
```

The owner screen is at `/#/owner`. Locally its password comes from a `.dev.vars` file with `OWNER_KEY=...`, which is never committed.

## Put it online (free, Cloudflare)

```
npx wrangler d1 create abrar-moto
```

Copy the printed id into `wrangler.jsonc`, then:

```
npx wrangler d1 execute abrar-moto --remote --file=schema.sql
npm run deploy
npx wrangler secret put OWNER_KEY
```

## Credits

Photos from Unsplash (free licence). Some show real makes; the model names, prices and shop are invented. Fonts: Saira and Readex Pro (SIL Open Font License).
