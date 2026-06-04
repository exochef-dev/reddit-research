---
name: reddit-research
description: "Read-only search of public posts in outdoor/overlanding subreddits to collect product pain points."
metadata: {"openclaw":{"requires":{"env":["REDDIT_CLIENT_ID","REDDIT_CLIENT_SECRET"],"bins":["node"]},"primaryEnv":"REDDIT_CLIENT_ID"}}
---

# Reddit Research (read-only)

This skill collects **public** post data from a fixed list of outdoor and
overlanding subreddits to identify recurring product pain points. It is
strictly **read-only**: it never posts, comments, votes, or messages users.

## Scope

- **Access mode:** OAuth2 application-only (`client_credentials`) — read-only.
- **Subreddits:** overlanding, overlandbound, CampingGear, CampingandHiking,
  GearTrade, vandwellers, GoRVing
- **Keywords:** "portable grill problem", "camp stove wobbly",
  "grill broke camping", "cheap grill quality", "overland kitchen setup",
  "camp cooking frustration", "flimsy camping gear"

## Compliance rules (must always hold)

- Data is used ONLY for internal product research.
- Do NOT sell, license, share, or redistribute any Reddit data.
- Do NOT use Reddit data to train any machine-learning or AI model.
- Respect the 100 requests/minute rate limit; run on a low-frequency schedule.

## How to run

When the user asks to gather Reddit pain points, run the helper script:

```bash
node {baseDir}/../../scripts/reddit-listener.mjs
```

Requires `REDDIT_CLIENT_ID` and `REDDIT_CLIENT_SECRET` in the host
environment. The script authenticates, searches each subreddit for each
keyword (sort=new, t=month), and prints matching public posts as JSON.

Summarize the returned posts into recurring themes. Do not store raw user
data beyond what is needed for the summary.
