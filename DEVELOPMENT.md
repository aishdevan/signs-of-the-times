# Running the project

Use Node.js 22.13 or newer and npm. The app uses React, Vinext, Cloudflare Workers, Drizzle and D1. Leaflet and Inter are included in public.

1. Run `npm ci` followed by `npm run build`.
2. Initialize a fresh local database once with the command below, from the project root.
3. Run `npm run dev` and open the URL printed by the development server.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_lazy_tyrannus.sql
```

## Publishing and reviewing

The public collection combines the static JSON with published records returned by /api/collection. The production host supplies a verified identity on signed-in requests. Set CURATOR_EMAIL as a server-only secret for the owner. The local anonymous preview supports browsing but does not provide the hosted ChatGPT sign-in flow. Do not expose the Worker directly on a host that accepts spoofable identity headers. When porting to another provider, replace app/chatgpt-auth.ts and the sign-in links with verified authentication first.

For a new hosted deployment, register a new site, set its own project ID in .openai/hosting.json, bind DB to D1 and apply the migrations. Use a separate preview database for tests. Never commit secrets, private submissions, account information, or a production database dump.

## Verification

Run `node --test tests/*.mjs` to check archive integrity. In a browser, verify the timeline, archive filters, map, year game, comparison view, data links and the sign-in boundary. In an authenticated staging deployment, submit a sighting, confirm it is private, approve it as curator, check its shared URL as a visitor, then withdraw it.
