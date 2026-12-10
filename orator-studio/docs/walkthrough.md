# Live walkthrough before inviting users

Everything below has been tested only in the development sandbox. The sandbox can't reach Claude, the live database or file storage, so it used stand-ins. This walkthrough checks each part on the live site, https://orator-studio-dusky.vercel.app. Nothing in it is assumed to work yet.

**Time:** about an hour in all. Each part stands alone, so you can do them on different days.

**You need:**
- a laptop with Chrome or Edge;
- your phone;
- a second email address of your own (a personal one works);
- a PowerPoint deck (the Auckland deck);
- the WPV report;
- a large phone photo (5 MB or more).

Use only non-sensitive content: nothing that could identify a patient, student or employee. Aggregate figures are fine.

**Before each session:** do a hard reload (**Ctrl+Shift+R**, or **Cmd+Shift+R** on a Mac). A tab left open keeps running the previous version of the site.

**When something doesn't match "Expect":** note the step number and what you saw, with a screenshot if you can, and carry on. Send me the list at the end.

---

## 0. The database (2 min)

1. In Supabase, open **SQL Editor → New query**, paste the following and run it:

   ```sql
   select t as missing_table
   from unnest(array['sources','facts','topics','assertions','presentations','ingest_jobs','ingest_items',
     'outline_sections','outline_items','outline_item_facts','library_items','presentation_materials',
     'data_hosts','data_connections','ai_usage','invitations']) as t
   where to_regclass('public.' || t) is null
   union all
   select 'sources.topics (run 0017)' where not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'sources' and column_name = 'topics')
   union all
   select 'facts.topics (run 0018)' where not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'facts' and column_name = 'topics')
   union all
   select 'access_requests (run 0024)' where to_regclass('public.access_requests') is null
   union all
   select 'page_visits (run 0025)' where to_regclass('public.page_visits') is null
   union all
   select 'outline_items.removed_at (run 0027)' where not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'outline_items' and column_name = 'removed_at')
   union all
   select 'presentations.deleted_at (run 0026)' where not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'presentations' and column_name = 'deleted_at');
   ```

   **Expect:** no rows. If any rows come back, stop and send them to me.

## 1. Sign-in and people (5 min)

2. Open the site and sign in. **Expect:** Home greets you by first name ("Good evening, Dan"), with **Build · Engage · Curate** in the menu on the left and the logo in the browser tab. (Your own name is set on People; click it there to change it.)
3. Top bar → **People**. **Expect:** the list of people, with you marked Admin.
4. Invite your second address, with a first and last name. **Expect:** an invitation letter that greets them by first name and includes a sign-in link, and the name appears in the list.
5. Click the name in the list and change it. **Expect:** the change is saved.
6. Copy only the link from the letter, open a private (incognito) window and paste it. **Expect:** a page with a **Sign in to OratorStudio** button. Clicking it signs you in as the second person, with an empty Build.
7. Close the private window. On People, click **Copy sign-in link** for that person. **Expect:** "Link copied".
7b. (After 0024.) In a private window, open the sign-in page and click **Request a login link** under "Want to preview the alpha version?". Fill in a made-up name and a third address you own, and send. **Expect:** "Your request has been sent." Back in your own window, reload Home. **Expect:** "1 person is asking to join OratorStudio" with **See the request**. On People, under **Asking to join**, click **Invite**. **Expect:** the invitation letter, as in step 4, and the request is gone from the list.
7d. (After 0025.) On People, under **The About page**, make a personal link for a made-up name and copy it. Open it in a private window. Back on People (reload): **Expect:** 1 visit, 1 different visitor, the name listed "personal link", and the link "opened 1 time". At the foot of About, signed in, you see the same counts; in the private window you see only the line "Visits to this page are counted…". (Your own visits as an administrator aren't counted.)
7c. Open **/about** (also **About** at the bottom of the menu, and "What is OratorStudio?" on the sign-in page). **Expect:** "Your message matters.", "From curiosity to connection.", the journey graphic on the Body of Knowledge, the four commitments, and "Stay connected to your sources", ending "worthy of trust".

## 2. Build: a presentation with Claude (12 min)

8. **Build.** **Expect:** your presentations listed. Above the list are **New presentation**, **Import from PowerPoint**, **Open the demo** and **✦ Explore an idea**, and each row has **Plan**, **Pages** and **Present**.
9. **New presentation.** **Expect:** the list of presentations hides while the form is open, and each box is empty, with its example in small grey text under the label instead of inside the box. Choose Lecture, give it a title, a purpose and an audience, set 20 minutes, and create it. **Expect:** its **Plan**, with **Plan · Pages** at the top.
10. **Suggest an outline.** **Expect:** a twirling ✦ beside "Claude is suggesting an outline…" while it works, then within about 30 seconds sections with items, each with a note on what it's for. The minutes bar shows the total against 20. Click the ▸ beside a section title. **Expect:** the section folds to one line with its item count, and unfolds again.
11. In one assertion item, write an assertion of your own, for example "Weekly rest lowers burnout among nurses". **Expect:** under it, **Open its page →** and **Find evidence**.
12. Click **Find evidence** under that item. **Expect:** Pages opens on that item with the Find evidence search already open. Search, then click **Review** on a result. **Expect:** the paper's text opens for you to read, with no Claude reading yet; tick a few sentences. Then click **✦ Ask Claude to review it**. **Expect:** Claude's findings and limitations, each quote checked, none ticked for you; your sentences stay chosen. Tick any you want. At the bottom, which stays in view as you scroll: **Keep the source with N facts**, **Remove from list**, **Defer** and **Cancel**. Keep it. **Expect:** the facts are listed under Evidence, each marked supports, qualifies or contradicts. If linking fails, the panel says why; send me that message.
13. **Link from your Body of Knowledge** on the same item. **Expect:** your facts grouped under their sources, with sources related to the assertion first (marked Related and open), then the most recently kept (folded). Link one more fact. **Expect:** it joins the list.
14. **Ask Claude to choose the form and draft it.** **Expect:** a drafted page whose numbers all come from your facts, or a message naming any number it refused.
15. Try another form on a page: change it to **Timeline**. Add three points, each with a date and a label, then switch the timeline between days and hours. **Expect:** a horizontal line with the points spaced by date and labels that don't overlap. **Steps** shows numbered steps instead.
16. Press **Ctrl+Z** twice, then **Ctrl+Shift+Z**. **Expect:** your last changes undo and redo.
17. Back in the **Plan**, add a **Knowledge check** item and open it in Pages. Under **Facts for this check**, link a fact or two, click **Draft with Claude**, then tick **Approved**. **Expect:** a question with one correct answer and an explanation that cites your facts.
18. Add a **Poll** item and open it. **Expect:** a question with choices, no facts panel and no correct answer.

## 3. Topics (8 min)

Topics belong to sources and facts. A source also shows the topics of its facts; an assertion shows the topics of the facts linked to it, and you don't give topics to assertions directly.

19. **Curate → Body of Knowledge**, open the source you kept in step 12. Under **Topics**, add a topic to the whole source (type, then Enter). Then, under one of its facts, add a different topic. **Expect:** the source's own topic as a filled chip; the fact's topic under the fact, and also under the source's Topics as an outlined chip ("From 1 of its facts").
20. Click **✦ Suggest** beside the source's topics. **Expect:** a twirling ✦ and "Thinking…", then one to four topics; new ones are marked "(new)". Click one to add it, then **Dismiss** the rest.
21. Back in the **Plan**. **Expect:** the assertion from step 11 shows the fact's topic, read-only, because that fact is linked to it. It doesn't show the source's other topics, and other sources don't get the assertion's topics. Click the topic. **Expect:** a drawer slides out from the right, showing its sources and the assertions using its facts. Close it with **Escape**.
22. **Body of Knowledge.** **Expect:** each source reads as title, a line of details, then its topics; topics from its facts are outlined. Click a topic chip on a row. **Expect:** the drawer opens (the row doesn't open the source). Click **Show only this topic here**. **Expect:** only sources with that topic. Click **× (the topic)** beside the filters to show all.
23. **Body of Knowledge → Topics.** **Expect:** every topic, with how many sources, facts and assertions. Give one fact "nurse" and another "Nurses", then come back. **Expect:** under **Duplicates**, the two are paired with "Same words, spelled differently".
24. Click **✦ Ask Claude to look for duplicates**. **Expect:** pairs that mean the same thing, or "Claude found no topics that mean the same thing". Pick the name to keep and **Merge** one pair. **Expect:** the other name disappears from every source and fact.

## 3b. Ask AI (3 min)

25. On any screen, click **✦ Ask AI** at the top. **Expect:** a chat slides out from the right; the page behind stays. Ask a general question. **Expect:** the answer streams in, with the twirling mark while it starts, and "Quick model" under it.
26. Open a presentation's Plan and click **✦ Ask AI**. **Expect:** "Use (its title)" ticked. Click "What's missing from my outline?". **Expect:** advice that fits your talk. Try **Ask again with a stronger model**, then **Add to my outline**: a new assertion item appears in the Plan's last section. Close and reopen: **Recent chats** lists both chats.

## 4. Curate: finding and keeping evidence (8 min)

27. **Curate.** **Expect:** a page leading to Discover, the Body of Knowledge, the Library and Live data.
28. **Discover → Find evidence:** search a health topic. **Expect:** a twirling ✦ while Claude plans the search, then results grouped into strongest, newest, ongoing trials, reports and news. Run the same search twice. **Expect:** it appears once under Recent searches.
29. On a result, click **Review**, then **Defer**. **Expect:** the drawer closes and the result stays, marked Deferred. Review another and click **Remove from list**. **Expect:** it disappears from these results.
30. In the news group, choose **Find the original study** on a story. **Expect:** a drawer with the story at the top, then "Claude is looking for:" with the clues it found (journal, authors, institution, finding, year) and the search it ran; results from research sources only. The study the story reports should be among the first few. Review and keep it. **Expect:** it is kept with a note that it was found through the story, and the search behind the drawer is as you left it.
31. **Keep as news** on a story. **Expect:** it is kept as a dated news source, marked as context rather than proof.
32. **Discover → Add your own → A web page:** paste https://www.sciencedaily.com/releases/2022/02/220210154159.htm and click **Read the page**. **Expect:** the headline, outlet, date and any DOI it cites, then the article's sentences to tick (no menus, ads or related links). Keep a sentence or two. **Expect:** "Kept … as context", with **Find the study it reports**; click it. **Expect:** Find evidence searches for the study. If the site refuses, the message says so and suggests saving the page as a PDF.
33. **Discover → Add your own → Upload a file** with the WPV report. **Expect:** about 71 facts grouped by slide, and **Keep the source with N facts** stays in view at the bottom of the window as you scroll. Keep them, and the report appears in the Body of Knowledge.

## 5. Library and materials (4 min)

34. **Curate → Library → Upload** the large phone photo. **Expect:** it appears. Open it and add alt text.
35. In your presentation's Pages, **Materials → Add materials**: attach the photo, then **Put on this page**. **Expect:** the photo on the page.
36. Tick **Share with the room** for the photo.

## 6. Live data (6 min, as an administrator)

37. **Curate → Live data → Weather forecast…** Set it up for Loma Linda and save. **Expect:** a preview of the forecast, and the connection listed.
38. In a presentation's Pages, put a **Timeline** on a page and, under **Live data**, choose the forecast. **Expect:** the timeline fills with the coming hours or days. **Refresh now** updates it.
39. **Publications (PubMed)…** Set it up for the latest LLU publications. **Expect:** a preview of recent papers, newest first.
40. Under **Trusted news feeds**, add one or two of the suggested feeds. **Expect:** each one either previews stories or says plainly why it can't be read (for example, the site refused automated requests). Send me which feeds worked; remove any that didn't, and the adventistreview.org approved host.

## 7. Engage with the room (8 min)

Fixed November 30, 2026 (migration 0019), and checked only on a laptop without the live database so far. Do it with your phone on mobile data or the Wi-Fi, whichever your audience will use.

41. **Engage → Present with the room** on your presentation. **Expect:** the presenter view, with a join code and a QR code.
42. On your phone, scan the QR code or go to the site's /join and enter the code. **Expect:** the phone joins with no account, and the shared photo appears under Materials.
43. On the laptop, move to the next page. **Expect:** within a second or two, the phone shows "On screen · page N of M" with the page's headline. Move again; it follows.
44. Move to the poll and open it. **Expect:** on the phone, the poll appears right under its page; answer it there. **Expect:** the results on screen, with no right answer marked.
44b. **Polls open with their page; results wait for you** (after the first live talk, December 2026). Move to a poll page. **Expect:** the poll opens by itself (Live panel → Polls, "Open with their page" ticked). Answer on a phone. **Expect:** the screen keeps the question and its choices, with "1 response"; **Show results (1)** puts the chart up, **Hide results** takes it back to the question. Long answers read on the left, bars across. Move on: about ten seconds later the poll closes; come back and it reopens with its answers kept, results hidden again until you show them. **Close poll** shows the results. Short-text answers and captions still appear as you approve them.
44c. **Results on phones, and the join badge** (needs 0028). With a poll answered, click **Show results**. **Expect:** within a few seconds every phone shows the results, on its copy of the page and written out under the poll, updating as more answers come in; **Hide results** takes them off the phones too. Short-text answers show on phones as you approve them. Click **Join badge** in the live panel. **Expect:** a small QR code and the join code in the top right corner of the page on screen (and in the audience window); the page stays as it is. Move through pages: it stays until **Hide join badge**. A phone that scans it joins.
45. Move to the knowledge check and answer it on the phone, then click **Reveal answer**. **Expect:** the phone shows whether you were right, with the explanation. Wait 30 seconds and reload the phone. **Expect:** the answer is still shown.
46. Join with a second device (or a private window on the laptop) after the reveal. **Expect:** it shows the revealed answer and the shared materials too.
47. On the phone, open the shared photo. **Expect:** it opens.
48. Back in Pages → Materials (in another tab), untick **Share with the room**. **Expect:** within about 30 seconds the photo leaves the phone's Materials, and its link no longer opens.
49. End the session and reload the phone. **Expect:** "This session has ended", with any materials still shared listed and opening.

50. On the phone, tap **← Back** to an earlier page, then **Questions**. **Expect:** "About page N: (its headline)" ticked under the box. Ask something. **Expect:** on the laptop, a red **⚑ 1 new question** flag pulses in the live panel. Click it. **Expect:** the questions drawer: the question with "p. N", **Approve**, **Dismiss** and **Show page N to me** (a private preview; the room keeps seeing the current page). Approve it. **Expect:** the phone lists it with "p. N".
51. On the phone, open **My notes** and type a note. **Expect:** "Saved on this device only". Go to another page: its notes box is its own; come back and your note is there.
51b. On the starter, present live and go to page 12 ("Fabricated references…"). On the phone, under the page: **Sources on this page**, numbered as in the References pages (1 Topaz et al.). Tap it. **Expect:** the full reference, each fact the page rests on (a limitation marked "Qualifies this point"), "Not yet checked by the presenter" until you check it in your Body of Knowledge, and **Open the source ↗**.
51c. **Meme maker.** In Pages, on an image block, click **Caption it (meme)** and type a top and a bottom line. **Expect:** bold white capitals with a black outline, on the picture itself (not the margin around it). Save as PowerPoint: the captions are there as editable text over the picture.
51d. **Caption contest.** Add a poll, choose **Short text**, then **Make it a caption contest: choose a picture** (or paste a link), with alt text and, if you like, your own top line (the setup). Present live and open the poll. **Expect:** the phone asks for "Your caption for the picture" (120 characters). Send two captions from two phones and approve them. **Expect:** each approved caption appears along the bottom of the picture, under your top line, and they take turns every six seconds ("Caption 1 of 2 from the room"); with reduced motion turned on, the newest stays still. Nothing shows on screen before you approve it.
52. On the laptop, tick **Let the room save it with their notes (for a week)** under the live panel. **Expect:** within about 15 seconds, the phone shows **Save with my notes** at the top. Tap it. **Expect:** the whole presentation (backup pages only if shown), with your note under its page, and **Save as PDF or print**; save a PDF. Untick the switch and reload that page. **Expect:** "The presenter hasn't allowed saving this presentation."

## 8. Import, Save as PowerPoint, and the demo (7 min)

53. **Build → Import from PowerPoint** with the Auckland deck. **Expect:** an import report. **Open its Plan** shows sections 01–04, and **Open its Pages** shows the content rebuilt as pages (headline plus content), not a copy of the slide layout.
53b. Import a deck with a table beside cards, a horizontal stacked chart and a full-slide screenshot (Ken's "Students at Risk" is the test deck). **Expect:** the import page says plainly what's kept and what isn't; tables run the full width, horizontal charts stay horizontal, the screenshot is kept, and a chart's page carries an import note ("its numbers are a copy…") instead of "spreadsheet not linked" under the chart. **Save as PowerPoint**: tables fit their space with sensible column widths.
53c. After the import finishes, **Expect:** "Claude is reading the deck to fill in the Plan…", then "Claude filled in the Plan from the deck: Board briefing · Purpose: … · For …" (for Ken's deck: a briefing, the purpose from slide 1's speaker notes, the committee as the audience). **Open its Plan**. **Expect:** a banner saying what was filled and where it came from, with the length marked as an estimate; **Looks right** clears it, **Edit details** opens the form. On an older import whose purpose is empty, **✦ Fill from the pages** does the same.
53d. On an imported page with figures (Ken's "Failing is rare…"), under **Evidence**, click **Our data**. **Expect:** the page's figures already in the box, one a line. Name the dataset (report, where the numbers live, owner, pulled on), tick "These are aggregate figures", **Keep**. **Expect:** "Unsupported" becomes "3 facts from 1 source"; on the next page the dataset is already chosen. Type an ID number into the box: **Expect:** it's stopped ("Keep only aggregate figures"). Presenting live, tapping that source on a phone says "The institution's own data, as reported by the presenter".
53e. On the Plan, **✦ Find evidence for every item**. **Expect:** the assertions still without supporting evidence, ticked (pages already on Our data aren't listed), with how long it takes. Untick a few and **Search for N items**. **Expect:** "Searching 2 of 4: …", a **Stop** button, then a summary per item: what was found ("2 strongest evidence") and the top two titles, or "Nothing found" with what to try. **Review** opens that item's results as saved: "Results saved on …", not a new search.
53f. **Find evidence reads the whole page** (Ken's suggestions, December 2026). On a page whose headline is a claim and whose notes cite papers (for example "What the research says: history predicts, early contact works, a person has to act", with Sonderlund et al. 2019 in the notes), open Find evidence. **Expect:** first **The search plan**, nothing searched yet: where (for a student-success page, ERIC and OpenAlex first, PubMed after, each with Claude's reason), the PubMed search and the words for the others (both editable), Published (the usual windows, or since a year), and **Works this page already cites**. Click **Search**. **Expect:** "Already cited on this page" first, each marked Matched by DOI or Matched by title (any not found are named), then Education research (ERIC), then the rest in the plan's order. On the Plan, **Find evidence for every item** → **Plan the searches** shows every item's plan on one screen before anything runs.
53g. **Polls from a PowerPoint's labels** (December 9). In a deck you import, a page whose small label above the headline starts with **Poll** becomes a live poll asking the headline: lettered choices (A, B, C… in boxes) make a choice poll, and the label says any other kind: "Poll · Choose all that apply", "Poll · Rank" (with lettered choices), "Poll · Rate 1 to 5", "Poll · Word cloud", "Poll · Short text". "Knowledge check" with lettered choices makes a check whose answer comes from the speaker notes ("Answer: C", explanation on the next line), already approved, since the answer is the author's own (without an answer in the notes, mark one and approve it in Pages). **Expect:** each imports as that kind, with no note to confirm.
54. **Build → Open the demo.** **Expect:** a short briefing with sections, cards, a chart whose two numbers are linked to facts, a poll, an approved knowledge check and a backup page.
54b. In any presentation with linked evidence, open a **References** item's page and click **Fill from the evidence**. **Expect:** "N references, numbered in the order the talk first uses them", shared evenly across all its References pages (the starter: 23 on 5 pages), and the starter's in-text numbers match them ("1 in 277" cites [1]; Daniel 6:4 cites its own number).
55. Open the Scientific Integrity starter's **Pages** and click **Save as PowerPoint** (top bar, beside Present). **Expect:** the button twirls ("Gathering images…", "Writing the PowerPoint…"), then "Scientific Integrity in the AI Era.pptx" downloads and a note says how many pages were saved and what PowerPoint shows differently (polls show their question and choices; knowledge-check answers are in the speaker notes). Open it in PowerPoint. **Expect:** the GHLA cover, navy section pages with the strip, every headline and text box editable, the Dratsch bar chart as a real PowerPoint chart (right-click → Edit Data), the cards as boxes, the references without bullets, and your speaker notes under each page.

## 8b. Archive and Trash (3 min)

56b. On Build, click **Delete** on a duplicate presentation. **Expect:** "… moved to Trash" with **Undo**; it leaves the list. Click **Archive** on another. **Expect:** "… archived"; **Archived** above the list shows it, with **Unarchive**.
56c. Side menu → **Trash**. **Expect:** the deleted presentation with the date; **Restore** brings it back to Build, outline and pages whole. On its Plan page, **Move to Trash** shows "This presentation is in Trash. Nothing in it has been erased." with **Restore it**.
56e. On a Plan, remove an item that has evidence linked (✕). **Expect:** 'Removed "…". Undo'; Undo brings it back with its evidence. Remove a section: it asks, saying it can be brought back. **Suggest again**: it says your outline is kept; after it, "Your outline before it was replaced (… sections, … items) was kept. Bring it back". **Removed from the Plan** lists every removal with Restore.
56f. **Edit in place** (direct editing, step 1). In Pages, click any words on the page: a key point, a card's heading, a table cell, a quote, a big number, a timeline label, a poll's question or choices. Type. **Expect:** the words change where they sit; the panel below shows the same; it saves after a pause and Undo takes it back. In key points, Enter starts the next one and Backspace in an empty one removes it; Escape puts the words back.
56g. **Arrange by hand** (step 2). Under the page, click **Arrange by hand**. Drag a chart down and left; drag a corner to shrink it. **Expect:** pink lines show when an edge or centre meets the page's margin or centre or another box, and it snaps there (hold Alt to place freely); the words fit their box. Reload: it stays. Present and Save as PowerPoint: both show your arrangement. **Back to automatic** hands the page back to the layout; Undo brings your arrangement back.
56h. **Several at once** (step 3). On an arranged page, Shift-click two boxes (the headline counts). **Expect:** a toolbar: Left, Centre, Right, Top, Middle, Bottom line them up (one box lines up with the page); with three or more, Spread across/down; with one block, To front/Forward/Backward/To back. Arrow keys nudge (Shift for bigger steps); dragging one moves the group. Ctrl/⌘+C copies the selected blocks; Ctrl/⌘+V pastes them on this or any other page; Delete removes them; Undo brings them back.
56d. In the Library, open an item: **Archive** and **Move to Trash** (a page using the image still shows it). In Ask AI's **Recent chats**, ✕ moves a chat to Trash; chats beyond the last 20 are archived, listed at the bottom of Trash.

## 9. Cost (1 min)

56. Top bar → **Usage**. **Expect:** today's Claude use by task, including "Suggest or tidy topics", with the cost counted against your presentation.

---

**Afterwards:** delete the test presentations if you like. On People, **Block** the second address unless you want to keep it.
