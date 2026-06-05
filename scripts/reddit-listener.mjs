// reddit-listener.mjs
// ExoChef — read-only Reddit research listener
// ค้นหาโพสต์สาธารณะใน subreddit กลุ่ม overlanding/camping ตาม keyword เรื่อง pain point
// โหมด read-only (application-only OAuth) — ไม่โพสต์ ไม่คอมเมนต์ ไม่ vote
// ต้องใช้ Node.js 18+ (มี fetch ในตัว ไม่ต้องลง dependency)
//
// วิธีรัน:
//   export REDDIT_CLIENT_ID="xxxx"
//   export REDDIT_CLIENT_SECRET="xxxx"
//   node reddit-listener.mjs > pain-points.json

// ---- ตั้งค่า ----
const CLIENT_ID = process.env.REDDIT_CLIENT_ID;
const CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET;

// User-Agent ต้องระบุชื่อแอป + เวอร์ชัน + บัญชี (แก้ u/your_api_account เป็นบัญชีจริง)
const USER_AGENT = "exochef-research/1.0 by u/exochef_research";

const SUBREDDITS = [
  "overlanding",
  "overlandbound",
  "CampingGear",
  "CampingandHiking",
  "GearTrade",
  "vandwellers",
  "GoRVing",
];

const KEYWORDS = [
  "portable grill problem",
  "camp stove wobbly",
  "grill broke camping",
  "cheap grill quality",
  "overland kitchen setup",
  "camp cooking frustration",
  "flimsy camping gear",
];

// หน่วงเวลาระหว่าง request กัน rate limit (100/นาที)
const DELAY_MS = 1200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("❌ ไม่พบ REDDIT_CLIENT_ID หรือ REDDIT_CLIENT_SECRET ใน environment");
  process.exit(1);
}

// ---- ขอ access token (read-only) ----
async function getAccessToken() {
  const credentials = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");

  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });

  if (!res.ok) {
    throw new Error(`ขอ token ไม่สำเร็จ: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  return data.access_token; // อายุ ~1 ชั่วโมง
}

// ---- ค้นหาใน subreddit ด้วย keyword ----
async function searchSubreddit(token, subreddit, keyword, { sort = "new", t = "month", limit = 25 } = {}) {
  const params = new URLSearchParams({
    q: keyword,
    restrict_sr: "true",
    sort,
    t,
    limit: String(limit),
  });

  const url = `https://oauth.reddit.com/r/${subreddit}/search?${params}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": USER_AGENT,
    },
  });

  if (!res.ok) {
    console.error(`   ⚠️ ค้น r/${subreddit} "${keyword}" ไม่สำเร็จ: ${res.status}`);
    return [];
  }

  const json = await res.json();

  return json.data.children.map(({ data }) => ({
    subreddit: data.subreddit,
    matched_keyword: keyword,
    title: data.title,
    author: data.author,
    score: data.score,
    num_comments: data.num_comments,
    created_utc: new Date(data.created_utc * 1000).toISOString(),
    permalink: `https://reddit.com${data.permalink}`,
    selftext: data.selftext,
  }));
}

// ---- รันจริง ----
async function main() {
  const token = await getAccessToken();
  const allPosts = [];
  const seen = new Set(); // กันโพสต์ซ้ำ (โพสต์เดียวอาจตรงหลาย keyword)

  for (const sub of SUBREDDITS) {
    for (const kw of KEYWORDS) {
      console.error(`กำลังค้น r/${sub} — "${kw}" ...`);
      const hits = await searchSubreddit(token, sub, kw, { sort: "new", t: "month" });

      for (const post of hits) {
        if (!seen.has(post.permalink)) {
          seen.add(post.permalink);
          allPosts.push(post);
        }
      }
      await sleep(DELAY_MS);
    }
  }

  process.stdout.write(JSON.stringify(allPosts, null, 2));
  console.error(`\n✅ พบโพสต์ที่ไม่ซ้ำทั้งหมด ${allPosts.length} โพสต์`);
}

main().catch((err) => {
  console.error("เกิดข้อผิดพลาด:", err.message);
  process.exit(1);
});
