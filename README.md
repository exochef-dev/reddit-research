# ExoChef Reddit Research

A small, **read-only** tool that collects public posts from outdoor and
overlanding subreddits to help us understand recurring frustrations people
have with portable cooking and camping gear.

ExoChef makes a portable grill. We use these insights to design more durable,
better-engineered products that address the real complaints these communities
voice — unstable stoves, flimsy build quality, and impractical camp-kitchen
setups.

## How it works

The tool runs on [OpenClaw](https://github.com/openclaw/openclaw), a
self-hosted agent gateway (Node.js). OpenClaw is only the execution runtime —
the read-only behavior, keyword scope, and subreddit list are defined by the
configuration in this repository:

- `skills/reddit-research/SKILL.md` — the skill definition and compliance rules.
- `scripts/reddit-listener.mjs` — the actual code that calls the Reddit Data API.

Workflow:

1. Authenticates via OAuth2 using the application-only (`client_credentials`)
   flow — **read-only access only**.
2. Searches a fixed set of subreddits using keyword queries
   (e.g. "portable grill problem", "camp stove wobbly").
3. Retrieves matching **public** posts (title, body, score, timestamp, permalink).
4. Summarizes the common themes for internal product-research notes.

## Compliance

- The app is **read-only**: it does not post, comment, vote, or message users.
- Data is used **only** for internal product research.
- We do **not** sell, license, share, or redistribute any Reddit data.
- We do **not** use Reddit data to train any machine-learning or AI model.
- It respects the 100 requests/minute rate limit and runs on a low-frequency,
  scheduled basis.

## Subreddits

`r/overlanding`, `r/overlandbound`, `r/CampingGear`, `r/CampingandHiking`,
`r/GearTrade`, `r/vandwellers`, `r/GoRVing`

## Setup

Requires Node.js 18+ (uses built-in `fetch`; no dependencies).

```bash
export REDDIT_CLIENT_ID="your_client_id"
export REDDIT_CLIENT_SECRET="your_client_secret"
node scripts/reddit-listener.mjs > pain-points.json
```

Credentials are read from environment variables only and are never committed
to this repository.
