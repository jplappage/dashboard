# Dashboard Full Refresh

Run all phases in order. Within each phase, do everything listed simultaneously.

**Commentary style:** keep running commentary to a minimum. A short headline before each phase is fine, and give a proper final summary at the end. Don't narrate every search, diff, or edit in between — just do the work and report changes in the closing summary.

---

## Phase 1 — Load (all at once)

- **Gist backup:** copy the main gist into the backup gist entirely within the Chrome tab (content must not pass through tool results — a data filter blocks it). Token comes from `gist-token.txt`:
  ```js
  const K='TOKEN_FROM_FILE',H={'Content-Type':'application/json','Authorization':'token '+K,'Accept':'application/vnd.github.v3+json'};
  (async()=>{const m=await (await fetch('https://api.github.com/gists/5411ac8d12fdc31aa3fa73e4d66f6377',{headers:H,cache:'no-store'})).json();const r=await fetch('https://api.github.com/gists/eb36ba9936a6a43b2d3bf4ff437ed015',{method:'PATCH',headers:H,body:JSON.stringify({files:{'watchlist-backup.json':{content:m.files['watchlist.json'].content}}})});return r.status})()
  ```
  Expect `200`. The backup gist keeps revision history, so older copies are recoverable there.
- Read `films-data.js` → note every film in FILMS array (title, vodDate, estimated, imdbRating, note with cinema date)
- Read `shows-data.js` → note every ongoing show, its `next` field, and its `recheck` field (if any)
- Read `retro-data.js` → note the scrape cutoff date in the RETRO_LETTERBOXD comment
- **Browser choice (added 4 Sep 2026):** use the **built-in browser** (the `Claude_Browser` tools in the desktop app) for ALL browser steps in this refresh — Letterboxd, IMDb, WhenToStream and the gist backup/patch — rather than the Claude in Chrome extension. Reason: when a refresh runs from the desktop app, the Chrome extension's site-permission prompt appears in the chat every session and "always allow" is not remembered, so JP has to click through for each site every time. The built-in browser keeps its own site approvals; if it asks for site access, request scope "site" so it sticks. JP needs to be logged into Letterboxd in the built-in browser the first time (the diary rating scrape depends on the owner view). Only fall back to Chrome if the built-in browser is offline, and say so.
- **Letterboxd via browser tools only — WebFetch returns empty for letterboxd.com, do not try it.**
  Open a tab, then:
  - Navigate to `https://letterboxd.com/zidanejp/watchlist/` and extract slugs with `javascript_tool`:
    ```js
    [...document.querySelectorAll('[data-item-slug]')].map(p=>({slug:p.dataset.itemSlug,name:p.dataset.itemName}))
    ```
  - Navigate to `https://letterboxd.com/zidanejp/films/diary/` and use `get_page_text` → diary entries after the retro cutoff date

---

## Phase 2 — Diff (no web searches needed)

Run these comparisons immediately from the data loaded in Phase 1:

**Films watchlist**
- New films on Letterboxd not in FILMS → queue for Phase 3 (need poster + IMDb check). **First exclude any slug listed in `film-ignore.txt`** — these were removed on purpose (e.g. a title match pulling in the wrong-year version of a remake or the old original). Never re-add an ignored slug; if a genuinely new, wanted film shares a title with an ignored one, that's fine because the ignore list keys on the exact slug. (The old `update-new-films` GitHub workflow that auto-added Letterboxd stubs was disabled 2 Sep 2026 — the manual refresh is now the only thing that adds films.)
- Films in FILMS not on Letterboxd → mark for archiving (move from FILMS to the WATCHED list, both in `films-data.js` — this keeps it on the page calendar and in watchlist.ics)
- Films with `vodDate: null` or `estimated: true` → queue for Phase 3 (need streaming date), **except pre-theatrical films (see skip rule below)**
- Films with no `imdbRating` → queue for Phase 3 (need IMDb check), **except pre-theatrical films**
- Films with no `runtime` → queue for Phase 3 (need Letterboxd runtime scrape). This one **includes pre-theatrical films** — Letterboxd usually lists a runtime before release even when there's no VOD date or IMDb rating yet. If Letterboxd has no runtime yet, leave it absent and it'll be picked up on a later refresh.
- Films with a **confirmed** `vodDate` (`estimated: false`) that is still in the future → queue for Phase 3 **re-verification**. A confirmed date is NOT locked: studios push already-announced dates, and once a film has a date it drops off WhenToStream's weekly report, so a per-film re-check is the only way to catch a slip. (Past miss: *The Death of Robin Hood* moved 21 Jul → 4 Aug and was skipped because it already had a firm date.)

**Pre-theatrical skip rule:** a film whose cinema release date (in its `note`) is still in the FUTURE cannot have a VOD date or an IMDb rating. Skip both searches for it, but list it under "Skipped (pre-theatrical)" so the Phase 3 verification can account for every film.

**Cinema-date-reached rule (flip to VOD, verify availability first):** the moment a film's cinema date is **today or earlier** (i.e. it has opened), it is no longer pre-theatrical — do NOT leave it showing `cinema: true` with the cinema date as `vodDate` (that renders "🎬 Cinemas …" and no VOD estimate, which JP flagged). Remove `cinema: true` and queue it for an IMDb check now that it's released. Then, for the `vodDate`, **check whether it is ALREADY buyable digitally before assuming a ~45-day window** — many mid-budget titles (Lionsgate, Sony genre, indie/A24 SXSW pickups) go **day-and-date PVOD**, i.e. buyable on the theatrical date. WhenToStream lags on these (shows "PVOD TBA"), so check JustWatch (`justwatch.com/us/movie/<slug>`) or search `"[title]" where to watch buy Fandango At Home`:
  - **Genuinely buyable/rentable now** → it's out: set `vodDate` to the day-and-date/theatrical date, `platform: 'Digital'`, `estimated: false`, remove the `note` (confirmed = no note). ⚠️ **A Fandango At Home / JustWatch / Plex "buy" listing is NOT proof of release** — these stores publish a purchase/pre-order page *before* a title is actually available, so a listing alone gives false positives. Only flip to confirmed if there's a real, current purchase/rental price (not "pre-order"/"coming soon") AND ideally a second corroborating source; when unsure, leave it on the estimate and flag it to JP rather than flipping. (Learned 23 Aug 2026: those listings falsely showed **Insidious** and **The Rivals of Amziah King** as buyable when they were still theatrical-only — only **Mutiny** was genuinely out. JP: "they are not available to buy or rent.")
  - **Genuinely theatrical-only** (no digital listing yet) → fall back to a Tuesday-snapped `estimated: true` date ~45 days after the cinema open (studio windows: WB PVOD ~31 days, A24 digital ~45–60 days) with a `note` describing the window.
Only future-cinema films keep `cinema: true`. **Also re-check released films that are still on a `~45-day` estimate each refresh** — but per the ⚠️ above, only promote to confirmed when a purchase/rental is genuinely live (verified price, not a placeholder listing), not on the strength of a store page alone.

**Show log**

> **TVmaze automation note:** `update-show-dates.yml` runs every 6 hours and auto-confirms premiere dates via TVmaze for ONGOING shows with a vague `next` (it sets `next` to the confirmed date and drops `recheck` when TVmaze has episode 1 of the next season scheduled). So manual Phase 3 searches are a *fallback* — they mainly catch dates TVmaze doesn't have yet (renewal announcements without scheduled episodes). Still list every vague show below, but expect many to resolve themselves between refreshes.

- Any `next` field with a specific date that has now passed → increment `aired`, update `next` to null or next known info, AND set `airing:"S<N>"` (the season number is the only part the hub page reads — a human-readable suffix like `· Wednesdays` is fine but ignored). Set `airingUntil:"YYYY-MM-DD"` to the finale date **only for weekly shows**, since show-log.html still uses it to place a rolling season in *Out Now*; **all-at-once drops get no `airingUntil`** — there is no rollout to track. **Use the UK viewing day** for any human-readable label — US Sunday-night shows land Monday in the UK.
- **Do NOT strip `airing` when `airingUntil` passes** (rule changed 8 Sep 2026). The hub page's Out-now list runs until JP ticks that season watched in the show log, not until a date — an unwatched season that finished airing should stay on the hub. Clear `airing`/`airingUntil` only when the gist's `showLog` has that season marked `w` (watched) or `a` (abandoned), or when a newer season supersedes it. Read the marks from the gist during Phase 1 if you need to check:
  ```js
  (await (await fetch('https://api.github.com/gists/5411ac8d12fdc31aa3fa73e4d66f6377',{cache:'no-store'})).json())
  ```
  → `JSON.parse(files['watchlist.json'].content).showLog['<Show Name>']` → `{s1:'w', s2:'w'}`.
- **Never invent an airing window.** Episode counts, how many have aired and the weekly release day are read live from TVmaze by the hub page (`index.html`, cached 6h in localStorage `hub-eps-v1`), keyed off each show's `imdbId`. Nothing about episode numbers belongs in `shows-data.js`. If a show's hub line shows no episode detail, its `imdbId` is wrong or TVmaze has no episode list yet — fix the id rather than hand-writing counts.
- Any `next` field that is vague → queue for Phase 3 (need premiere date search), **unless its `recheck` field defers it (see below)**

**Recheck rule (avoids re-searching shows multiple times in the same week):** a show entry may carry `recheck:"YYYY-MM-DD"`. If today's date is *before* that value, skip the search and list the show under "Skipped (recheck not due)". If today is ≥ the value (or there is no `recheck` field), search as normal. Shows still without a confirmed date after a search get a `recheck` set one week ahead in Phase 4.

**Retro watchlist**
- Any diary entry after the cutoff date that matches a FILMS title → queue as new watch (need to add to LETTERBOXD + MY_RATINGS)

**Before moving to Phase 3, write out explicit lists:**
- Films to search (streaming date): [list every title]
- Films to search (IMDb): [list every title]
- Films to re-verify (confirmed future vodDate): [every film with `estimated: false` and a future `vodDate`]
- Shows to search (vague next): [list every show name + current next value]
- Skipped (pre-theatrical): [films with future cinema dates]
- Skipped (recheck not due): [shows + their recheck date]

Do not proceed until all five lists are complete. Every film and every vague-next show must appear in exactly one list — searched or skipped, nothing unaccounted for. Go through the SHOWS array line by line.

**What counts as "vague" for shows (must search ALL of these):**
- `next: null` — no info at all
- any next containing "est.", "unannounced", "in prod", "filming", or just a year with no month
- any next with only a month/season but no specific day (e.g. "Oct 2026", "Fall 2026", "early 2027")

**What does NOT need a search:**
- next with a specific confirmed day+month+year (e.g. "S3 · 21 Jun 2026")

**Dated-show sanity check (added 5 Sep 2026):** shows with a specific date are NOT exempt from scrutiny. Each refresh, run one quick WebSearch per dated ongoing show (`"[show]" season [N] premiere date`) to confirm (a) the date still stands and (b) the show hasn't been cancelled. Past miss: *Spider-Noir* sat on a fabricated "S2 · 6 Jun 2027" for weeks and was only caught after Prime Video cancelled it; *Welcome to Wrexham* carried "27 May 2027" when only "May 2027" was ever expected. Cancelled = move to the ENDED (cancelled) section with `status:"cancelled"` and no `next`. Date only partly confirmed = downgrade to `est.` + `recheck`.

**"Don't ignore shows" override:** if JP adds this (or similar) to `/refresh`, search EVERY ongoing show — vague-next shows regardless of `recheck`, AND every dated show per the sanity check above. Nothing in the SHOWS array is skipped.

Sanity check: searched + skipped (recheck not due) together must equal the total count of vague-next shows — typically 15+ entries combined. If the combined count looks short, go back through the SHOWS array line by line.

---

## Phase 3 — Research (all searches at once)

Fire all searches simultaneously. Use the lists from Phase 2 — do not rely on memory.

**Step 0 — WhenToStream weekly tracking report (one read covers many films):**
WebSearch `site:whentostream.com weekly tracking report` to find the latest report URL, then open it via Chrome MCP `navigate` + `get_page_text` (whentostream.com is blocked for direct fetch). Apply any dates/estimates it gives for queued films. Per-title searches below are then only needed for films the report did not cover.

**IMDb checks — one batched call, not per-title fetches (imdb.com is blocked for direct fetch):**
Navigate a browser tab to `https://www.imdb.com/`, then run a single `javascript_tool` call that loops over all queued titles. Use IMDb's **suggestion API** to find each title's id, matching on the release year — do NOT scrape `/find/?q=` (changed 13 Nov 2026: the find page's first `/title/tt…` link is a homepage/nav link, so every title returned the same wrong film):
```js
const titles=[/* ['Title', year], ... */];const out={};
await Promise.all(titles.map(async([t,y])=>{const j=await(await fetch('https://v3.sg.media-imdb.com/suggestion/x/'+encodeURIComponent(t.toLowerCase())+'.json')).json();const hit=(j.d||[]).find(x=>x.id.startsWith('tt')&&Math.abs((x.y||0)-y)<=1);if(!hit){out[t]='none';return}const th=await(await fetch('https://www.imdb.com/title/'+hit.id+'/',{credentials:'same-origin'})).text();const r=th.match(/"aggregateRating"[^}]*"ratingValue":([\d.]+)/);out[t]=[hit.id,hit.l,hit.y,r?r[1]:null].join('|')}));JSON.stringify(out)
```
Check the returned title + year match the film before using the rating. If the IMDb homepage autoplays a trailer and navigates the tab mid-script, just re-run it.
Has a rating = released, add `imdbRating`. No rating = leave null.

**For each film still needing a streaming date after Step 0:**
Navigate directly to `https://whentostream.com/[slug]-[year]/` via Chrome MCP and `get_page_text` — **do not rely solely on the weekly tracker**, which only shows estimates and often lags behind confirmed per-film announcements. The per-film page shows the actual confirmed `VOD Release Date` field. If the page 404s, fall back to WebSearch `site:whentostream.com "[title]"` to find the correct URL. Confirmed date = set `vodDate` + `platform` + `estimated: false` + remove any `note`. Estimate only = set `estimated: true` + update `note`. Nothing = leave as-is.

**For each film with a confirmed future `vodDate` (re-verification — catches delays):**
Navigate to `https://whentostream.com/[slug]-[year]/` via Chrome MCP and read the `VOD Release Date` field (fall back to WebSearch `"[title]" digital streaming release date` if the page 404s or the scrape returns nothing). If the confirmed date has **moved**, update `vodDate` to the new date. If it still matches, leave as-is. Note WhenToStream per-film pages sometimes show only the later free-SVOD date and read as "nodate" for the PVOD/digital window — when in doubt, confirm the buy/rent digital date with a quick WebSearch before changing anything.

**For each new film from Letterboxd:**
Fetch the film's Letterboxd page to get the poster `<img>` src URL and the slug from the URL.
Then verify both the Letterboxd and Plex slugs:
- Fetch `https://letterboxd.com/film/{slug}/` — if it 404s, find the correct slug and set `lbSlug: 'correct-slug'`
- Fetch `https://watch.plex.tv/en-GB/movie/{slug}/` — if it 404s or returns the wrong film, try `{slug}-{year}` and set `plexSlug: 'correct-slug'` if different
Also grab the `runtime` while you're on the Letterboxd page (see runtime step below).

**Text-free posters for the TV poster display (added 23 Oct 2026) — every film in FILMS with no entry in `watchlist-posters.js`:**
The poster display (`poster-display/`, shown on the Frame TV) uses a text-free poster when a watchlist film is playing in Plex. Find one on TMDB with the built-in browser (allow site `themoviedb.org`). Do all queued films in one batched `javascript_tool` loop on a themoviedb.org tab (same-origin):
```js
const P=new DOMParser(), get=async u=>P.parseFromString(await (await fetch(u)).text(),'text/html');
// 1) find the TMDB id: search, take the first /movie/<id> result whose card shows the film's year (±1)
const d=await get('/search/movie?query='+encodeURIComponent(TITLE));
// 2) list "No Language" posters (already sorted best-first by TMDB):
const g=await get(`/movie/${ID}/images/posters?image_language=xx`);
const posters=[...g.querySelectorAll('ul.images.posters li.card')].map(li=>[li.querySelector('a[href*="/t/p/original/"]')?.getAttribute('href').split('/').pop(), +(li.innerText.match(/(\d{3,4})x\d{3,4}/)||[])[1]||0]);
```
Pick the first poster at least 1400px wide (else the first one). **New shows too:** every show in SHOWS with no entry in `show-posters.js` (match on `imdbId`) — get the TMDB TV id via `/redirect?external_source=imdb_id&external_id=<imdbId>` (the response URL contains `/tv/<id>`), then list posters from `/tv/<id>/images/posters?image_language=xx`. If the best text-free one is under ~700px wide, use the first English poster ≥1400px instead. If a film has **no** "No Language" posters yet (common months before release), skip it — the display falls back to the Letterboxd poster and the next refresh tries again. Optionally eyeball the picks as a thumbnail grid (`https://media.themoviedb.org/t/p/w220_and_h330_face/<file>`) before writing.

**For each film needing a runtime (new films + any existing film with no `runtime`):**
Scrape it from the film's Letterboxd page and store as `runtime: <minutes>` (integer). Do all queued slugs in one batched `javascript_tool` fetch loop on a letterboxd.com tab (same-origin). **Gotcha:** the raw HTML has the value as `95&nbsp;mins`, so a plain `\s` regex misses it — parse the response into a DOM first so the entity decodes, then read the footer text:
```js
const doc = new DOMParser().parseFromString(html, 'text/html');
// (6 Dec 2026) Letterboxd now puts it in <div class="duration">95&nbsp;mins</div> — the old footer selector returns nothing.
const m = html.match(/class="duration">(\d+)&nbsp;mins/);   // m[1] = minutes
```
Found = set `runtime: <minutes>`. Not listed yet (common for unreleased films) = leave absent; the badge just doesn't render until a later refresh fills it. The films-watchlist card shows this as a runtime badge (e.g. `1h 35m`) top-left of the poster.

**For each show with a vague `next` field (and recheck due or absent):**
WebSearch `"[show name]" season [N] premiere date 2026` — confirmed date = update `next` and remove any `recheck`. Still vague = leave or refine the window, and set `recheck` to one week ahead (`"YYYY-MM-DD"`), aligned to a Friday — most release-date announcements cluster midweek and WhenToStream's tracker rounds them up on Fridays.

**For each retro film newly watched:**
Both the watched date AND the personal rating come straight from the **diary page** (`https://letterboxd.com/zidanejp/films/diary/`, already loaded in Phase 1). The diary has a **RATING column** next to each entry showing JP's own stars — read it there. Do NOT open the individual review page for the rating.

⚠️ **Why not the review page:** `letterboxd.com/zidanejp/film/{slug}/` shows TWO ratings — JP's and a FRIEND's rating in the "YOUR FRIENDS" sidebar (`-nano`). A blind `.rating` / `[class*="rated-"]` query there grabs the friend's, which has produced wrong ratings on multiple refreshes (logged friend's ★★½/★★★½ instead of JP's ★★★/★★). The diary page has no friend ratings, so it's the safe source.

**Extract diary rating + date together** — each diary row carries JP's rating in `td.td-rating`. Run this on the diary page:
```js
[...document.querySelectorAll('tr.diary-entry-row, .diary-entry-row, tbody tr')].map(tr=>{
  const name=(tr.querySelector('[data-item-name]')||{}).dataset?.itemName || (tr.querySelector('.headline-3, h2')||{}).textContent?.trim();
  const r=tr.querySelector('td.td-rating .rating, .td-rating .rating');
  const cls=r? r.className.match(/rated-(\d+)/) : null;
  return {name, stars: cls? (+cls[1])/2 : null, ratedClass: r?r.className:null};
}).filter(x=>x.name)
```
`rated-N` on the diary page = N ÷ 2 stars (rated-6 = 3.0, rated-4 = 2.0, rated-7 = 3.5). If the scrape is ever unclear, screenshot the diary page and read the RATING column directly — that column is the source of truth.

⚠️ **Owner-view gotcha (common):** when the browser is logged in as zidanejp, `/films/diary/` redirects to `/zidanejp/diary/` and the RATING column (`.col-rating`) renders an **editable rateit widget**, not a static `rated-N` span — so the `rated-N` / `[class*="rated-"]` selectors above all return null. In that view read the value from the hidden input instead: `.col-rating input.rateit-field` carries a 0–10 value, and stars = value ÷ 2 (input value 7 = 3.5★). Robust per-row extractor:
```js
[...document.querySelectorAll('tr.diary-entry-row')].map(tr=>{
  const name=(tr.querySelector('[data-item-name]')||{}).dataset?.itemName;
  const inp=tr.querySelector('.col-rating input.rateit-field');   // owner view
  const rd=tr.querySelector('.col-rating [class*="rated-"]');     // logged-out view
  const v=inp&&inp.value!==''?+inp.value:(rd?(rd.className.match(/rated-(\d+)/)||[])[1]:null);
  let date=null; const a=[...tr.querySelectorAll('a')].map(x=>x.getAttribute('href')).find(h=>h&&/for\/\d{4}\/\d{2}\/\d{2}/.test(h));
  if(a){const m=a.match(/for\/(\d{4})\/(\d{2})\/(\d{2})/);date=m[1]+'-'+m[2]+'-'+m[3];}
  return {name, stars: v!=null?(+v)/2:null, date};
}).filter(x=>x.name)
```
This is still JP's own rating (the rateit widget is the owner's), so it's safe from the friend-sidebar trap — don't fall back to the review page.

**4.5★+ films → TV favourites (added 31 Oct 2026, JP's rule) — every refresh:**
Any film JP rates **4.5★ or 5★** goes into the TV display's favourites rotation (`favourite-posters.js`). Source of truth = his rated-films pages, which catch ratings with or without a diary entry: `https://letterboxd.com/zidanejp/films/rated/4.5/` and `https://letterboxd.com/zidanejp/films/rated/5/` (all pages). On a letterboxd.com tab, collect every `[data-item-slug]` (slug + `data-item-name`) by fetching `/zidanejp/films/rated/<4.5|5>/page/<n>/` until a page comes back empty.
For each film not already in `FAVOURITE_POSTERS` (match on slug, then on title + year — favourites slugs are Letterboxd slugs):
1. Poster: reuse the film's existing text-free poster — `WATCHLIST_POSTERS[<slug>]` in `watchlist-posters.js`, or its entry in `retro-posters.js` (same `tmdb` + `poster`). That's the "move from watchlist to favourites". If neither has one, find a text-free TMDB poster using the text-free rule (Data rules) — eyeball it, skip any with the title on.
2. Queue `{ slug: "<slug>", title: "<Title>", year: <year>, tmdb: <id>, poster: "<file>.jpg" },` for Phase 4.
Never remove a favourite because its rating dropped — JP edits favourites by hand.
**Kept out of favourites by JP — never add these to `favourite-posters.js`, whatever the rating** (they live in `collection-posters.js`): `hans-zimmer-friends-diamond-in-the-desert`, `how-to-make-millions-before-grandma-dies`, `the-voice-of-hind-rajab` (22 Nov 2026).
**Also never add, and never ask JP about it or list it as missing:** `stranger-things-5-the-finale` (30 Dec 2026) — it isn't in `collection-posters.js` either, and that's fine.
List them in the Phase 3 summary as "Added to TV favourites (4.5★+): …" (or "none").

**Finished shows → TV Collection (added 8 Nov 2026, JP's rule) — every refresh:**
A show moves from the gallery's **Shows** tab to **Collection** once it has **ended** (`status:"finished"` or `"cancelled"` in `shows-data.js`) **and** JP has watched every season (gist `showLog` has `s1`…`s<aired>` all marked `w`, or `a` for abandoned). For each such show whose `show-posters.js` entry lacks it, add `done: true` to that entry (match on `imdb`). Nothing else changes — the display still finds the poster when an episode plays. Never remove `done`. List them in the Phase 3 summary as "Shows moved to TV collection: …" (or "none").

**Watched films → TV Collection library (added 6 Nov 2026, JP's rule) — every refresh:**
The poster gallery's **Collection** is a growing library of everything JP has watched that isn't a favourite. Nothing is ever removed from it. Each refresh, for every film that was **archived from the watchlist** (moved to WATCHED) **or newly watched on the retro list** — and that is NOT going into favourites (4.5★+):
1. Poster: reuse its text-free poster from `watchlist-posters.js` (by slug) or `retro-posters.js` (by id). If neither has one, find one on TMDB using the text-free rule.
2. Queue `{ slug: "<letterboxd slug>", title: "<Title>", year: <release year>, tmdb: <id>, poster: "<file>.jpg" },` for `collection-posters.js` (skip if the title + year is already there).
List them in the Phase 3 summary as "Added to TV collection: …" (or "none"). It's only text, so size is not a concern for the Pi.

**TV channels for Liverpool + France games (added 29 Oct 2026) — every refresh:**
JP wants the **exact UK channel** on the hub (e.g. `Sky Sports Main Event`, `TNT Sports 1`), not just the broadcaster. The hub's Lineup Builder card reads it from `fixtures-tv.js`.
1. List upcoming fixtures (~8 weeks) from ESPN in a browser tab — league scoreboards per month (`site.api.espn.com/apis/site/v2/sports/soccer/<league>/scoreboard?dates=YYYYMM&limit=300`; Liverpool: `eng.1`, `uefa.champions`, `eng.fa`, `eng.league_cup`; France: `uefa.nations`, `fifa.friendly`, `fifa.worldq.uefa`). ESPN names read "Away at Home".
2. Liverpool channels: WebFetch `https://www.live-footballontv.com/liverpool-on-tv.html` (lists the exact channels per game; it works from WebFetch). Cross-check against LFC's "TV channels … guide" article for the next game if it's out.
3. France channels: open `https://www.live-footballontv.com/france-on-tv.html` in the built-in browser (WebFetch refuses that URL). If it shows "No Upcoming TV Fixtures", use the UK rights holder — **Prime Video** for Nations League games not involving the home nations (2026–27) — with `confirmed: false`.
4. Update `fixtures-tv.js`: one entry per game `{ date: 'YYYY-MM-DD' (UK date), team: 'liverpool'|'france', ko: 'HH:MM' (UK), match, channel, confirmed }`. Use the main linear channel (first listed — ignore Ultra HDR / HBO Max / discovery+ extras). Where only "Sky Sports TBC" / "TNT Sports TBC" is known, set `channel: 'Sky Sports'` or `'TNT Sports'` with `confirmed: false` (hub shows "(TBC)"). Drop past games, update the "Last checked" line. Never guess a channel.

**Before moving to Phase 4, verify:**
- [ ] Every film with `vodDate: null` or `estimated: true` was searched OR listed as skipped (pre-theatrical)
- [ ] Every film with no `imdbRating` was searched OR listed as skipped (pre-theatrical)
- [ ] Every film with no `runtime` had a Letterboxd runtime scrape attempted (set if found, left absent if Letterboxd doesn't list it yet)
- [ ] Every film with a confirmed future `vodDate` was re-verified against WhenToStream (date unchanged or updated)
- [ ] Every show with a vague `next` field was searched OR listed as skipped (recheck not due) — check counts against Phase 2 lists
- [ ] Every Liverpool/France game in the next ~8 weeks has a `fixtures-tv.js` entry with the exact channel (or broadcaster + `confirmed: false`)
- [ ] Every film on the 4.5★ and 5★ rated pages is in `favourite-posters.js` or queued for it
- [ ] Every film archived from the watchlist / newly watched on the retro list this refresh is in `favourite-posters.js` or `collection-posters.js` (or queued)
- [ ] All results have been applied or explicitly noted as no-change

---

## Phase 4 — Write (all edits at once)

Apply everything found in Phases 2–3 in a single editing pass per file:

**`films-data.js`** (single source of truth — do NOT edit film data in the HTML or python files)
- Add new film entries (with poster, slug, imdbRating if known, vodDate if known, runtime if listed, lbSlug if different from slug, plexSlug if different from slug)
- Remove archived films from FILMS and append them to the `WATCHED` array (title + vodDate + imdbRating) so they stay on the calendar
- Update `vodDate`, `platform`, `estimated` for any films with new streaming dates
- Add/update `imdbRating` for newly released films
- Add `runtime` (integer minutes) for any film that gained one on Letterboxd since last refresh

**`watchlist-posters.js`** (text-free posters for the TV poster display)
- (`show-posters.js`: add `{ name: '<show name>', imdb: '<imdbId>', tmdb: <tv id>, poster: '<file>.jpg' },` for each new show.)
- Add `'<slug>': { tmdb: <id>, poster: '<file>.jpg' },` for each film found in the text-free poster step (key = the film's `slug` in films-data.js). Leave entries for archived films — harmless. Validate with `node --check` like the other data files.

**`favourite-posters.js`** (TV display favourites rotation)
- Add each queued 4.5★+ film to `FAVOURITE_POSTERS`, placed in year order (the list runs newest year first). Validate with `node --check`.

**`collection-posters.js`** (TV display Collection library — watched films that aren't favourites)
- Append each queued watched film to `COLLECTION_POSTERS` (never remove entries). Validate with `node --check`.

**`fixtures-tv.js`** (exact UK TV channel per Liverpool/France game — read by index.html)
- Apply the TV-channel step results; validate with `node --check`.

**`watchlist-dashboard.html`** — no manual edits. The footer (`Last updated` + refresh #) auto-stamps via `.github/workflows/stamp-last-updated.yml` whenever a data file is pushed.

**`watchlist.ics`** — do NOT regenerate locally. GitHub rebuilds it automatically whenever `films-data.js` is pushed (see `.github/workflows/rebuild-calendar.yml`).

**`shows-data.js`** (single source of truth for the SHOWS array)
- Increment `aired` and update `next` for shows whose season has started
- Update `next` for shows with newly confirmed premiere dates (and remove their `recheck`)
- Set/update `recheck:"YYYY-MM-DD"` (one week ahead, aligned to a Friday) on shows searched but still without a confirmed date

**`show-log.html`** — no manual edits. `LAST_UPDATED` auto-stamps via the same workflow.

**`retro-data.js`** (single source of truth for RETRO_FILMS / RETRO_LETTERBOXD / RETRO_RATINGS — do NOT edit retro film data in the HTML; the page footer auto-stamps)
- Add new entries to `RETRO_LETTERBOXD` object: `id: "YYYY-MM-DD"` — this is a bootstrap fallback only. The live source of truth is the GitHub Gist, so also patch it directly via the Chrome MCP javascript_tool (use the tab with the retro watchlist open, or any tab):
  The token is NOT in this file (it's a secret — never commit it). Read it from `gist-token.txt` in the project root (gitignored) and substitute it for `TOKEN_FROM_FILE` below:
  ```js
  const GIST_ID='5411ac8d12fdc31aa3fa73e4d66f6377', GIST_KEY='TOKEN_FROM_FILE', GIST_FILE='watchlist.json', H={'Content-Type':'application/json','Authorization':`token ${GIST_KEY}`,'Accept':'application/vnd.github.v3+json'};
  (async()=>{const r=await fetch(`https://api.github.com/gists/${GIST_ID}`,{headers:H,cache:'no-store'});const j=await r.json();const d=JSON.parse(j.files[GIST_FILE].content);d[ID]='YYYY-MM-DD';const p=await fetch(`https://api.github.com/gists/${GIST_ID}`,{method:'PATCH',headers:H,body:JSON.stringify({files:{[GIST_FILE]:{content:JSON.stringify(d)}}})});return p.status})()
  ```
  Replace `ID` and `'YYYY-MM-DD'` with the film's id and watched date. Expect `200` back.
- Add entries to `RETRO_RATINGS` object: `id: X.X`
- Update the scrape cutoff date comment to today

**Validate before finishing (catches broken pushes before they deploy):**
```
for f in films-data.js shows-data.js retro-data.js fixtures-tv.js; do
  tr -d '\000' < "$f" > /tmp/check.js && node --check /tmp/check.js || echo "FAIL: $f"
done
```
All three must pass. (The `tr` strips trailing null bytes that break `node --check` but not the browser — a known Windows-save artefact.)

**Then check for duplicate films:**
```
grep -oE "slug: '[^']+'" films-data.js | sort | uniq -d
```
Output MUST be empty. If a slug prints here, remove the duplicate entry and re-validate.

---

## Finally

The auto-deploy watcher commits and pushes on every file save — do NOT run `push.bat` from the sandbox (it has no GitHub credentials, and the watcher races it with fragmented commits anyway). Instead, verify the deploy:

```
git status -sb   # expect "## main...origin/main" with no ahead/behind
```

If main is ahead of origin and the watcher hasn't pushed within a minute, tell JP to run `push.bat` manually.

---

## Reference

- Letterboxd watchlist: `https://letterboxd.com/zidanejp/watchlist/`
- Letterboxd diary: `https://letterboxd.com/zidanejp/films/diary/`
- Live dashboard: `https://jplappage.github.io/dashboard/`
- Plex links: `https://watch.plex.tv/en-GB/movie/{slug}` — use `plexSlug` field to override when Plex slug differs from Letterboxd slug (e.g. Plex adds a year suffix like `fuze-2026`)
- Letterboxd links: `https://letterboxd.com/film/{slug}/` — use `lbSlug` field to override when needed (e.g. `deep-water-1`)
- JP is in **GB** — UK platforms preferred, but US digital dates count
- **All footer/LAST_UPDATED timestamps use UK time** — the sandbox clock is UTC, so always get the time with `TZ='Europe/London' date '+%d %b %Y %H:%M'`
- `whentostream.com` is sandbox-blocked — always use WebSearch instead
- Retro watchlist scrape cutoff: check the comment above `const RETRO_LETTERBOXD` in `retro-data.js`

## Data rules

**Posters for the TV poster display — text-free is the rule (JP, 23 Oct 2026):** every poster in `watchlist-posters.js`, `favourite-posters.js`, `retro-posters.js` and `show-posters.js` should be a TMDB "No Language" poster (`image_language=xx`), at least ~1000px wide (prefer ≥1400). Only fall back to the official English poster when no sharp text-free one exists. Some posters tagged "No Language" still carry the title — eyeball picks as a thumbnail grid and skip those.

**VOD dates:** Confirmed = streaming now or specific announced date. Pre-order or "coming soon" = do not set `vodDate`.
**JP says a film is out / gives a date himself:** set that `vodDate` (`estimated: false`) AND add `vodLocked: true`. The 6-hourly `update-vod-dates` workflow skips locked films, otherwise it reverts the date to WhenToStream's (happened with Heart of the Beast, 8 Nov 2026).
**IMDb ratings:** Only from the film's actual IMDb page. No guesses.
**Runtime:** Integer minutes, scraped from the film's Letterboxd page (`runtime: 95`). No guesses — if Letterboxd doesn't list it, leave the field absent. Powers the runtime badge on the films-watchlist card.
**Estimated dates:** Set `estimated: true` and add a `note` string explaining the expected window.
**Platform names:** `'Prime Video'` · `'Netflix'` · `'Disney+'` · `'Apple TV+'` · `'MUBI'` · `'Sky Cinema / NOW'` · `'Paramount+'` · multiple: `'Prime Video / Apple TV+'`
**Show log `next` field:** Only a full **day + month + year** counts as a confirmed date (e.g. `"S3 · 14 Sep 2026"`). A month+year alone (e.g. `"Oct 2026"`) is an estimate — the show-log page files it under *Awaiting Date*, not *Date Announced*. Format for confirmed: `"S3 · 14 Sep 2026"`.

**1-month reliability rule (was 3 months; JP tightened it 5 Sep 2026):** A premiere/VOD date more than **1 month** in the future is not dependable yet — treat it as an estimate only, even if officially announced. For shows: still store the real date in `next` (e.g. `"S3 · 11 Nov 2026"`); the show-log page automatically keeps it in *Awaiting Date* until it falls within the 1-month window, then promotes it to *Date Announced*. For films: don't set a firm `vodDate` for a date >1 month out — keep `estimated: true` with a `note` describing the window. Dated shows beyond the window MUST still get the dated-show sanity check each refresh (Phase 2).
