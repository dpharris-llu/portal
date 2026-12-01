# Deploying OratorStudio

How the live site is set up, how to set it up again from scratch, and what to watch for. No secret values are recorded here, only where each one lives.

## Current setup (as of Nov 28, 2026)

| Piece | Where | Notes |
| --- | --- | --- |
| Code | GitHub `dpharris-llu/portal`, folder `orator-studio/` | Default branch: `claude/wonderful-lamport-y0ycay`. Every push to it redeploys the site. |
| Website | Vercel project `orator-studio`, team `dpharris-llu` (Hobby plan) | Live at https://orator-studio-dusky.vercel.app. Dashboard: https://vercel.com/dpharris-llu/orator-studio |
| Database and sign-in | Supabase project `orators-studio` (ref `nhssgqvpnibinejxebrz`), organization "dpharris-llu's Org" (Free plan), region East US (Ohio), `us-east-2` | Project URL: `https://nhssgqvpnibinejxebrz.supabase.co`. Database set up with `supabase/setup-all.sql` (the presentation model: `presentations`, `decks`, their logs, and the live-session tables). |
| Claude on the server | Not set up yet | Needs `ANTHROPIC_API_KEY` in Vercel. Decide first whose account it bills to (personal or LLU). |

The accounts are personal for now. The spec says LLU will own the product (section 9), so move the Vercel project and Supabase project to LLU-owned teams before others depend on them; both services support transferring a project.

## Environment variables

Set in Vercel → project → **Settings → Environment Variables** (https://vercel.com/dpharris-llu/orator-studio/settings/environment-variables). They apply to **Production**. A change takes effect only after a new deployment: **Deployments → ⋯ → Redeploy**.

Vercel marks each variable as **Config** (readable after saving) or **Secret** (hidden after saving). Use the type in this table. Vercel warns about any `NEXT_PUBLIC_` variable set as Secret: switch those to Config, and keep the `NEXT_PUBLIC_` prefix, because the browser part of the app reads those exact names.

| Variable | Type | Value comes from | What it does |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Config | Supabase → Project Settings → API Keys (or the project home page): the Project URL | Sign-in, cloud storage, live sessions. Public by design. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config | Supabase → Project Settings → API Keys → **Publishable key** (`sb_publishable_…`) | Same. Public by design: row-level security protects the data. The variable keeps its old name; the new publishable key goes in it. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Supabase → Project Settings → API Keys → **Secret key** (`sb_secret_…`) | Server only. Writes audience sessions and the Claude usage record. Never in the browser, a chat or a screenshot. The new secret key goes in the old variable name. |
| `ANTHROPIC_API_KEY` | **Secret** | Claude Console (console.anthropic.com) → API keys | Claude on the server. Takes effect only when the Supabase variables are set, so only signed-in people can use it. Set a monthly spending limit in the console. |
| `AI_MONTHLY_BUDGET_USD` | Config | Your choice, for example `25` | Optional. A monthly limit on the estimated Claude cost, per tenant. When this month's estimate reaches it, Claude requests are refused until the 1st; the usage page warns at 80%. A safety net on top of the console's own spending limit. |
| `NCBI_API_KEY` | **Secret** | NCBI: sign in at ncbi.nlm.nih.gov → Account settings → **API Key Management** → Create | Optional. Raises PubMed's limit from about 3 to 10 requests a second, so discovery doesn't hit "too many requests" (429) on Vercel's shared addresses. The app already paces and retries without it. |
| `OPENALEX_API_KEY` | **Secret** | openalex.org: create a free account and API key | Optional. Raises OpenAlex's daily limit for the "Research in all fields" part of Discover. Without it, OpenAlex is searched with the free anonymous allowance. |
| `API_BIBLE_KEY` | **Secret** | api.bible → sign in → Dashboard (the key is at the top right). Starter plan, **non-commercial**, with NIV, NKJV and NLT chosen | Bible passages in Curate ("Add a Bible passage", F-123). Without it, only The Passion Translation (typed by the author) can be added. |
| `SOURCE_ALLOWED_HOSTS` | Config | Your choice, for example `api.open-meteo.com` | Hosts that data URL sources may be fetched from. Empty means any public host. Database searches (PubMed, Europe PMC, ClinicalTrials.gov) don't use this list. |
| `REQUIRE_SIGN_IN` | Config | `1` | Only for hosts other than Vercel: turns off Claude and URL fetching when sign-in isn't configured. Automatic on Vercel. |

Supabase's legacy `anon` and `service_role` keys also work in the same variables, but Supabase retires them in early 2027, so use the publishable and secret keys.

## Setting it up from scratch

### 1. Vercel
1. Make sure the GitHub repository's **default branch** contains the `orator-studio/` folder (GitHub → repo → Settings → General → Default branch). Vercel imports the default branch, and the Root Directory picker only lists folders on it.
2. Vercel → **Add New → Project** → **Import** `dpharris-llu/portal` (allow Vercel's GitHub app access to the repo if it isn't listed).
3. **Project Name:** `orator-studio`. **Root Directory:** `orator-studio`. **Application Preset:** **Next.js** (if it says "Other", choose Next.js). Leave build settings alone.
4. **Deploy.** With no variables, the site runs in local mode: each visitor's work stays in their own browser, and Claude and URL fetching are off.

### 2. Supabase
1. supabase.com → sign in with GitHub → **New project** (Free plan; a U.S. region). Save the generated database password somewhere safe.
2. **SQL Editor → New query:** paste all of `orator-studio/supabase/setup-all.sql` (GitHub → the file → "Copy raw file") and **Run**. The file first removes anything from an earlier setup (**all app data is deleted**; signed-in users are kept and get their workspace back), then creates everything. Supabase may warn that the query is destructive; confirm. **Table Editor** should then list 12 tables: `deck_ops`, `decks`, `live_devices`, `live_polls`, `live_questions`, `live_responses`, `live_sessions`, `live_votes`, `memberships`, `presentation_ops`, `presentations`, `tenants`.
3. **Authentication → URL Configuration:** Site URL `https://<your-vercel-address>`, and add the redirect URL `https://<your-vercel-address>/auth/callback`. Magic Link sign-in fails without these.
4. **Realtime → Settings:** turn off **Allow public access**, so only the private, access-checked channels work.
5. **Project Settings → API Keys:** copy the Project URL, the publishable key and the secret key (with the copy icon; the secret key is shown masked).

### 3. Connect them
1. Add the variables above in Vercel with the types shown.
2. **Redeploy.**
3. Open the site: the yellow "Local mode" banner is gone and the sign-in page appears. Sign in with the Magic Link.

Work created in local mode stays in that browser; it doesn't move into the cloud account.

## Changing the database

The database is defined by `supabase/migrations/` (0001 core: tenants, presentations, decks and their logs; 0002 and 0003: live sessions; 0004: the Claude usage record). A new migration that only adds a table, like 0004, can be pasted on its own into the SQL Editor without losing data. `supabase/reset.sql` removes everything the app created. `supabase/setup-all.sql` is reset.sql followed by the migrations, regenerated whenever either changes; pasting it rebuilds the database from scratch.

## Claude usage and cost

Which model does which task is set in one table, `src/ai/models.ts`: Claude Sonnet 5.5 is the standard, and Claude Haiku 5.5 (about 20 times cheaper) does low-stakes work whose result the author sees at once, such as search plans. Every Claude request the server makes is recorded in the `ai_usage` table: who asked, for which presentation, which task, which model answered (a refused request can fall back to another model, billed at that model's price), the tokens in, out and thinking, the time it took, Anthropic's request id, and an estimated cost at list prices (`src/ai/pricing.ts`). The **Claude usage** page (`/usage`, linked in the top bar) shows this month, each month, and the totals by presentation, task and model. Each request is also one `[ai-usage]` line in Vercel → Logs.

The estimate is for watching spend; the bill is in the Claude Console → **Usage** and **Cost**. Compare the two each month: the request ids match the console's. Claude used inside claude.ai runs on the person's own Claude plan and isn't recorded here. Database searches are free.

## Switching the live database to the knowledge model (once)

The app now runs on the knowledge model (spec section 5): Discover, Curate and Build use new tables. The live database needs them before those screens work. **This deletes the earlier presentations and slide decks** (nothing was in real use). Usage records, administrators and invitations are kept.

In Supabase → SQL Editor → New query, run each of these files from `supabase/migrations/`, one at a time, in this order:

1. `0004_ai_usage.sql` and `0005_invites.sql`: safe to run again if you already did.
2. `0006_knowledge.sql`: **once.** It removes the old presentation tables and creates the new ones.
3. If you haven't yet: `supabase/make-admin.sql` with your address.

Then reload the site. To check the database rules locally before a change like this: `sudo scripts/test-db.sh` runs every migration on a throwaway Postgres and tests the access rules.

## Presentation details (types, event, date, pace)

Run `supabase/migrations/0010_presentation_types.sql` once in the SQL Editor. It only adds columns to presentations (type, event, date, pace); existing presentations become lectures, which you can change in their details.

## The outline

Run `supabase/migrations/0011_outline.sql` once in the SQL Editor. It only adds two tables (outline sections and items), readable by anyone with a role on the presentation and changed by its owner and collaborators.

## Lasting links to shared files

Run `supabase/migrations/0015_material_links.sql` once (after 0014). It adds the private token behind each shared file's lasting link (`/m/<token>`). The link is resolved on the server with `SUPABASE_SERVICE_ROLE_KEY`, already set in Vercel.

## Materials of a presentation

Run `supabase/migrations/0014_materials.sql` once in the SQL Editor (after 0013). It only adds the table linking presentations to Library items.

## The Library (images, files and links)

Run `supabase/migrations/0013_library.sql` once in the SQL Editor. It adds the library table, creates a private storage bucket called `library` (50 MB a file), and sets who can read and write it: each person their own folder, everyone the LLU folder, administrators alone adding to it. Nothing else to set: the files are shown through links that expire after an hour. The free plan includes 1 GB of storage in all.

## Evidence for the outline

Run `supabase/migrations/0012_outline_evidence.sql` once in the SQL Editor. It adds the links between outline items and facts, and records which topic and assertions a section was saved as in the Topic Library. It only adds; nothing existing changes.

## Ingestion (bring in your body of work)

Run `supabase/migrations/0009_ingestion.sql` once in the SQL Editor (it only adds tables: ingestion jobs, their items, and sources worth exploring). Nothing else to set: ingestion uses `ANTHROPIC_API_KEY` (Message Batches at half price), `OPENALEX_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` (shared readings and usage records). Reading runs on Anthropic's side; the page checks every minute while open and collects the results on the server once the batch has finished, usually within an hour and always within 24 hours. Results stay available to collect for 29 days.

## Inviting people

OratorStudio is invite-only: open sign-ups are off in Supabase (Authentication → Sign In / Providers → "Allow new users to sign up" off), and administrators invite people on the **People** page (`/people`, in the top bar for administrators).

1. **Once:** run `supabase/migrations/0005_invites.sql` in the Supabase SQL Editor (it only adds tables), then `supabase/make-admin.sql` with your own address in place of `you@example.org`, to make yourself the first administrator.
2. **To invite:** People → enter the email → **Invite**. This creates the person's account with their own private space. The page then gives you an invitation to send from your own email (**Open in my email** or **Copy the text**), with a link to the sign-in page.
3. **The invitee** opens the link, clicks "Email me a sign-in link", and signs in from the email. Someone who wasn't invited is told to ask an administrator.
4. **Block / Restore** stops or restores someone's sign-in without deleting their work. **Make admin** lets them invite people too.

**Sign-in emails need an email service for real use.** Supabase's built-in sender is for testing: it sends only a few emails an hour and, for new projects, only to members of the Supabase organization's team. Before inviting colleagues, set up custom SMTP: Supabase → Authentication → Emails → SMTP Settings, with LLU's mail service or a transactional email provider. Until then, invited people may not receive their sign-in emails.

**Meanwhile, send sign-in links yourself.** When you invite someone, the invitation letter includes a one-time sign-in link; for anyone already invited, **Copy sign-in link** on the People page makes a new one. Paste it into your own email. The link opens a page where they click "Sign in to OratorStudio" (so email scanners that open links in advance don't use it up); it works once, and they then stay signed in on that browser. To give people a day to use it, set Supabase → Authentication → Email → Email OTP Expiration to 86400 seconds (the most it allows).

## Bible passages (API.Bible)

"Add a Bible passage" fetches NIV, NKJV, NLT (licensed through API.Bible's free non-commercial Starter plan) and KJV (public domain). To confirm the setup: open `https://<your-vercel-address>/api/sources/bible`; it should say `"available": true` and list the versions on the account. API.Bible's terms are built in: the copyright line with every passage, a visible "Scripture provided by API.Bible" link, the text never altered, each displayed passage reported through API.Bible's usage tracker (FUMS), and stored text fetched again before 30 days pass (when the presentation is opened). The Starter plan allows 5,000 requests a month; the NKJV only while the app has 5,000 or fewer monthly users. Keep the app non-commercial on this plan.

## Word study data (STEPBible)

Word study (Curate → Add a Bible passage → Word study, F-128) reads static files in `public/wordstudy/`: each verse's Greek or Hebrew words, every place each word occurs, and brief definitions, built from STEPBible's open data (Tyndale House, Cambridge; CC BY 4.0, credited on screen as "STEP Bible"). They need no key and cost nothing to serve. To rebuild after STEPBible updates its data: `node scripts/build-wordstudy.mjs` (downloads the source files from raw.githubusercontent.com into `.wordstudy-src/`, which isn't committed), then commit `public/wordstudy/`.

## Checks

- **Database connections:** open `https://<your-vercel-address>/api/sources/search`. It reports whether Europe PMC, PubMed, ClinicalTrials.gov and OpenAlex answer from Vercel, and how fast. On Nov 28, 2026: PubMed 136 ms, ClinicalTrials.gov 75 ms, Europe PMC 8.4 s (which is why paper searches go to PubMed first).
- **Sign-in emails:** Supabase's built-in email sender allows only a few emails an hour. Fine for one person; set up a transactional email service (Supabase → Authentication → Emails → SMTP) before inviting colleagues.
- **Free plans:** Vercel's Hobby plan is for personal, non-commercial use, so move to Pro or an LLU arrangement before colleagues rely on it. Supabase free projects pause after a period without use and need a click to resume. Check both providers' current terms.

## If a secret leaks

If the secret key (or any Secret variable) appears in a chat, screenshot, email or file:
1. Supabase → Project Settings → API Keys → **New secret key**.
2. Paste the new key into the Vercel variable (type **Secret**), save, and redeploy.
3. Delete the old secret key in Supabase.

The same applies to an Anthropic key: create a new one in the Claude Console, replace it in Vercel, redeploy, then delete the old one. Anthropic's commercial terms (including the API and enterprise agreements) don't use your content for training by default; replacing a leaked key is about keeping copies of the key out of places you don't control.

## Data rules for version .3

Non-sensitive content only (spec sections 11 and 12). Nothing here is set up for patient or student data. A HIPAA agreement with the hosts, or a move to Azure, comes first.

## Poll results on phones (0028)

Run `supabase/migrations/0028_poll_results_shown.sql` once in the SQL Editor. When you click **Show results** while presenting, phones show the same results, updating as answers come in, and hide them again with **Hide results**; a phone that reloads or joins late sees them too. Before it's run, the screen still shows results and phones don't (the live panel says to run it). Safe to run twice.

## The Plan's removed items (0027)

Run `supabase/migrations/0027_outline_removed.sql` once in the SQL Editor. Removing an item or a section from the Plan, or replacing the outline with a suggestion, no longer erases anything: they're marked removed (with their evidence links kept), the Plan offers Undo, and "Removed from the Plan" lists each step with Restore or Bring it back. Before it's run, removing and Suggest again report that the columns are missing. Safe to run twice.

## Archive and Trash (0026)

Run `supabase/migrations/0026_soft_delete.sql` once in the SQL Editor. Presentations, Library items and Ask AI chats are no longer erased by the app: Archive puts one out of sight (Build → Archived; the Library's "Show archived"), Delete moves it to Trash (side menu → Trash), and both come back. The database records who deleted it. Trash keeps things forever for now; an administrator's Purge (for mistakes such as patient information) comes later. Before it's run, Archive and Delete say to run it. Safe to run twice.

## Visits to About (0025)

Run `supabase/migrations/0025_about_visits.sql` once in the SQL Editor. It counts visits to /about (administrators' own visits aren't counted; repeat visits from one browser within half an hour count once), names signed-in colleagues and personal links, and marks requests for a login link sent from About. Administrators see the counts at the foot of About and on People, where personal links are made. Only the server reads or writes these tables. Without it, About works and nothing is counted. Safe to run twice.

## Requests for a login link (0024)

Run `supabase/migrations/0024_access_requests.sql` once in the SQL Editor. It keeps requests from the sign-in page ("Want to preview the alpha version? … Request a login link"): name, email and a line about why. Administrators see them on People (**Invite** or **Decline**) and a count on Home. Only the server reads or writes the table. Without it, the form says requests can't be taken yet. Safe to run twice.

## Ask AI (0023)

Run `supabase/migrations/0023_chats.sql` once in the SQL Editor. It keeps each person's last 20 chats, private to them. Without it, the chat works but isn't kept. Safe to run twice.

The chat uses Claude Haiku (fast and inexpensive) unless you set **`CHAT_MODEL`** in Vercel (Settings → Environment Variables) to another model id, for example `claude-sonnet-5-5`; "Ask again with a stronger model" uses `CHAT_STRONG_MODEL`, Claude Sonnet if unset. Changing either needs a redeploy, not a new version. Usage shows chats as "Ask AI (chat)" and "Ask AI (chat), stronger model".

## Saving with notes (0022)

Run `supabase/migrations/0022_room_save.sql` once in the SQL Editor. It adds the per-presentation switch "Let the room save it with their notes" (off by default), remembered for next time. Without it the switch still works for the session in progress, and isn't remembered. Safe to run twice.

## Questions about a page (0021)

Run `supabase/migrations/0021_question_pages.sql` once in the SQL Editor. A question from the room can now carry the page it's about (its number and headline), shown to the presenter. Without it, questions still arrive, without their page. Safe to run twice.

## The presentation on the room's screens (0020)

Run `supabase/migrations/0020_room_copy.sql` once in the SQL Editor. It adds the room copy: the pages as the room may see them (no speaker notes, no unrevealed answers), kept a week, of which a device gets only the pages already shown. Only the server reads or writes it. Images in the copy are links signed for a week; images that lived only in the presenter's browser are uploaded to their Library folder (`<user>/room/…`) first. Safe to run twice.

## Engage, fixed (0019)

Run `supabase/migrations/0019_live_room.sql` once in the SQL Editor. It keeps the page on screen, a revealed answer and the shared materials with each audience session, so phones that reload or join late get them, and lets anyone with a role on a presentation read its pages deck (so a collaborator can present it). Safe to run twice. Engage also needs `SUPABASE_SERVICE_ROLE_KEY` in Vercel (already set) and, in Supabase **Realtime → Settings**, **Allow public access** turned off.

## Topics on facts (0018)

Run `supabase/migrations/0018_fact_topics.sql` once in the SQL Editor. It adds a list of topics to facts, and clears the topics given to assertions while testing (topics now belong to sources and facts). Safe to run twice. `scripts/make-setup-all.py` rebuilds `setup-all.sql` after a migration is added.

## Topics (0017)

Run `supabase/migrations/0017_topics.sql` once in the SQL Editor. It adds a list of topics to sources and to outline items, and copies the names of any existing topic containers into it. It only adds columns, so nothing is lost, and it is safe to run twice.

## Live data (0016)

Run `supabase/migrations/0016_live_data.sql` once in the SQL Editor. It adds two tables that only administrators can change: approved hosts, and data connections.

Then, signed in as an administrator: **Curate → Live data**.
1. **Weather forecast…** → check the place and its latitude and longitude (Loma Linda is filled in) → **Set up**.
2. When it says `api.weather.gov` isn't approved yet, click **Approve api.weather.gov**.
3. **Fetch a sample** to see the next hours, then **Save**.

Anyone signed in can then use it in Pages: on a timeline, chart or big number, choose **Live data → Loma Linda weather**. The page refreshes when it's opened while presenting; tick "Keep updating while the page is on screen" to refresh at the connection's interval (30 minutes for weather). Nothing else to set: the National Weather Service needs no key. Its forecasts cover the United States only. For anywhere else, choose **Anywhere (Open-Meteo)** in the same Weather forecast form (°C or °F) and approve `api.open-meteo.com`; Open-Meteo is free without a key for non-commercial use.

**Latest publications (PubMed):** Curate → Live data → **Publications (PubMed)…** → keep or change the search (`"Loma Linda University"[Affiliation]`, or an author: `Smith J[Author] AND "Loma Linda"[Affiliation]`) → **Set up** → **Approve eutils.ncbi.nlm.nih.gov** → **Fetch a sample** → **Save**. It refreshes daily. Use it in Pages on **Cards** or **Key points** (titles are long), or a timeline. The server adds `NCBI_API_KEY` (already set in Vercel) to PubMed requests; the key never reaches the browser.

**Latest news (GDELT):** nothing to set up for Find evidence (its "Latest news" section searches GDELT from the server). For news on a page: Curate → Live data → **Latest news (GDELT)…** → a topic and how far back → **Set up** → **Approve api.gdeltproject.org** → **Fetch a sample** → **Save**; use it on Cards or Key points. Every story is labeled news, not peer-reviewed.

**Trusted news feeds:** Curate → Live data → **Trusted news feeds**. Click a suggested feed (FDA, NIH, WHO, KFF Health News, STAT, ScienceDaily, Adventist Review) or **+ Another feed…** for any RSS or Atom address → **Approve** its host if asked → **Fetch a sample** (feed addresses change: this confirms it works) → **Save**. Find evidence's **Latest news** section then draws on them: the last 30 days, filtered by the topic, official sources first. GDELT stays available as an extra (tick it under Where to search).

