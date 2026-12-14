# I'm From Earth — public site

David's Designs · imfrom.earth · Mission Control `:-:`

A deployable public version of the "I'm From Earth" website: a static
frontend in `public/` plus Node serverless API functions in `api/`, backed by
the Neon Postgres project **ImFromEarth** (tables `users`, `accounts`,
`sessions`, `password_resets` already created). Built for the **Vercel free
tier**. The only dependency is `pg`; passwords are hashed with Node's built-in
crypto scrypt, and sessions are random tokens stored in the `sessions` table
behind an httpOnly cookie.

**No secret is in this code.** The database connection string is read only
from the `DATABASE_URL` environment variable. Never commit it, never paste it
into chat or frontend code.

## Deploy on Vercel (free)

1. Create / sign in to a Vercel account at https://vercel.com (free Hobby plan).
2. Get this folder into a Git repo (GitHub/GitLab/Bitbucket) **or** deploy with
   the Vercel CLI:
   - Git route: push this folder to a new repo, then in Vercel choose
     **Add New → Project**, import the repo. Framework preset: **Other**.
     No build command and no output directory are needed — Vercel serves
     `public/` statically and turns `api/*.js` into serverless functions.
   - CLI route: `npm i -g vercel`, then run `vercel` in this folder and
     follow the prompts; `vercel --prod` for production.
3. In Neon: open project **ImFromEarth → Connect** and copy the connection
   string (it looks like `postgresql://…?sslmode=require`).
4. In Vercel: **Project → Settings → Environment Variables**, add
   `DATABASE_URL` with that value for Production (and Preview if wanted).
   This is the only place the secret lives.
5. Deploy / redeploy. Open the `*.vercel.app` URL, check the Earthling count
   loads, register a test account, sign out and back in, add/delete an account.
6. Optional: attach the real domain in **Settings → Domains** (e.g.
   `imfrom.earth`) and follow Vercel's DNS instructions at the registrar.

If `DATABASE_URL` is missing, the page still serves and the API returns a
clean `503` JSON error ("Database is not configured yet…") instead of crashing.

## Run locally

```bash
npm install
cp .env.example .env   # then edit .env and put the real Neon connection string
npm start              # http://localhost:3000
```

Without a `.env`, the page still serves and API calls return the clean config
error above — handy for checking the frontend alone.

Syntax check everything: `npm run check`

## API

| Route | Method | Notes |
|---|---|---|
| `/api/register` | POST | `{email, username, password, first_name, last_name}` → sets session cookie |
| `/api/login` | POST | `{identifier (email or username), password}` |
| `/api/logout` | POST | deletes session, clears cookie |
| `/api/me` | GET | `{user}` or `{user: null}` |
| `/api/count` | GET | `{count}` registered Earthlings |
| `/api/accounts` | GET / POST | signed-in user's accounts: list / create |
| `/api/david-brain` | GET / POST | David Agent brain status / Groq answer with website tool calls and pending approval actions |
| `/api/david-council` | GET / POST | Six Davids Council status / six-persona debate with shared tool facts and verdict |
| `/api/david-tools` | GET / POST | David tool list/status; direct read tools and approved write actions |
| `/api/profile?u=NAME` | GET | Public Earthling profile fields only |
| `/api/posts` | GET / POST / DELETE | Public Earthfeed; signed-in posting and own-post deletion |
| `/api/accounts?id=N` | DELETE | delete one of the signed-in user's accounts |

All SQL is parameterized; `password_hash` is never returned. Schema reference:
`~/workspace/databases/schema-postgres.sql` in David's workspace (already
applied to Neon — do not re-run it against the live project).

## Layout

```
public/   index.html, style.css, app.js, mission-control.webp, computer-planets.webp
api/      register.js login.js logout.js me.js count.js accounts.js _lib.js
server.js local dev server only (unused on Vercel)
vercel.json, package.json, .env.example, .gitignore
```


## David Agent brain

`/david` always has Free Core and can use Chrome's on-device model when supported.
For the keyed full brain, set exactly one provider key in Vercel environment
variables for Production and Preview: `GROQ_API_KEY` (preferred free route) or
`GEMINI_API_KEY`. Optional overrides: `DAVID_BRAIN_PROVIDER`,
`DAVID_GROQ_MODEL`, and `DAVID_GEMINI_MODEL`. Never put a provider key in
frontend code, chat, or this repository. Without a key, the page falls back to
the rate-limited Pollinations Classic browser route, on-device AI, and Free Core.


## David Agent website tools

All six Davids share the Groq brain route in `api/david-brain.js`, each with his own persona, and can call the tools in `api/_david-tools.js`: site status,
site search, public Earthling profiles, latest Earthfeed posts, cosmic-address
building, calculation, current time, Wikipedia search, and public-page reading.
Earthfeed posts, own-post deletion, public-profile updates, navigation, and
browser memories are approval-gated: the model only prepares the exact action,
and the aiDavid page executes it after the user clicks Approve. Account actions also
require the user's existing I'm From Earth session; no provider or database
secret is exposed to the browser.


## Six Davids Council

`/council` convenes Data Driven David, Demon David, Demolition David, Dumb
David, David Does, and David in that order. The council first gathers shared
read-only tool facts (site status, site search, and mission-relevant Earthfeed,
profile, calculation, Wikipedia, or public-page results), then each persona
answers through Groq with the earlier contributions in context. David speaks
last with the verdict. Approval cards can open a relevant page, save the
decision to shared browser David Memory, or post the decision to Earthfeed
after sign-in and explicit approval.
