# YYC Basketball Team Explorer - Cloudflare Workers (Step 1)

A standalone replacement for the public Google Apps Script basketball web app. The existing Google Sheet is **not** accessed or changed.

## Included
- 12 TeamLinkt divisions, season ID `62547` (2026-2027).
- Server-side POST to the same TeamLinkt schedule endpoint used by the original Power Query.
- Team selection, schedules, final scores, predictions, simplified standings.
- Five independently adjustable prediction factors, reset button, and N/A for unplayed scores.
- Same-origin `/api/divisions` and `/api/games?division=338652` endpoints, with no Google sign-in.

## Deploy via GitHub and Cloudflare
1. Create a **private GitHub repository** and upload the contents of this ZIP (the files, not the outer folder).
2. Create a Cloudflare Worker and connect it to that repository using Workers Builds. Set the deploy command to `npx wrangler deploy` (and install dependencies with `npm install` if requested).
3. Alternatively, on a local machine with Node.js: run `npm install`, `npx wrangler login`, `npm run dev`, then `npm run deploy`.
4. Test the `*.workers.dev` address first. Choose Junior / Boys / Division 2 and check whether games appear.
5. **Do not change Namespro DNS yet.** Custom domain setup is a later step.

## Limitations / important checks
- **TeamLinkt connectivity from Cloudflare is unverified.** TeamLinkt may block Cloudflare requests or change its response HTML. The API returns a descriptive error if that happens.
- Predictions are model estimates, not calibrated probabilities. The standings are a simplified W-L and capped-margin ranking, not the original Excel common-opponent tiebreaker.
- Tournament Games from Google Sheets are not included. No spreadsheet or Google login is required.
- `SEASON_ID` and `SEASON_NAME` are configured in `wrangler.jsonc`. Update them for another season.
- TeamLinkt endpoint uses `length=200`; pagination beyond 200 games is not yet implemented.
- Check TeamLinkt's terms/permissions before publishing widely or automating frequent requests.

## Files
- `src/index.js`: Cloudflare Worker, TeamLinkt parsing and API routes.
- `public/index.html`, `public/style.css`, `public/app.js`: responsive public interface and client-side predictions.
- `wrangler.jsonc`: Cloudflare deployment configuration.
- `package.json`: Wrangler commands.

## References
- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/configuration/integrations/apis/
- https://developers.cloudflare.com/workers/static-assets/get-started/
