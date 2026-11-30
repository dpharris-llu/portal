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

Use only non-sensitive content: no patient information.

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
   select 'sources.topics (run 0017)' where not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'sources' and column_name = 'topics');
   ```

   **Expect:** no rows. If any rows come back, stop and send them to me.

## 1. Sign-in and people (5 min)

2. Open the site and sign in. **Expect:** Home, with **Build · Engage · Curate** in the menu on the left and the logo in the browser tab.
3. Top bar → **People**. **Expect:** the list of people, with you marked Admin.
4. Invite your second address, with a first and last name. **Expect:** an invitation letter that greets them by first name and includes a sign-in link, and the name appears in the list.
5. Click the name in the list and change it. **Expect:** the change is saved.
6. Copy only the link from the letter, open a private (incognito) window and paste it. **Expect:** a page with a **Sign in to OratorStudio** button. Clicking it signs you in as the second person, with an empty Build.
7. Close the private window. On People, click **Copy sign-in link** for that person. **Expect:** "Link copied".

## 2. Build: a presentation with Claude (12 min)

8. **Build.** **Expect:** your presentations listed. Above the list are **New presentation**, **Import from PowerPoint** and **Open the demo**, and each row has **Plan**, **Pages** and **Present**.
9. **New presentation.** Choose Lecture, give it a title, a purpose and an audience, set 20 minutes, and create it. **Expect:** its **Plan**, with **Plan · Pages** at the top.
10. **Suggest an outline.** **Expect:** within about 30 seconds, sections with items, each with a note on what it's for. The minutes bar shows the total against 20.
11. In one assertion item, write an assertion of your own, for example "Weekly rest lowers burnout among nurses".
12. **Go to Pages** and choose that item. Under the page, use **Find evidence**: search, open a result and keep a few facts. **Expect:** the facts are listed under Evidence, each marked supports, qualifies or contradicts, and the item says how many facts it has. If linking fails, the panel says why; send me that message.
13. **Link from your Body of Knowledge** on the same item and link one more fact. **Expect:** it joins the list.
14. **Ask Claude to choose the form and draft it.** **Expect:** a drafted page whose numbers all come from your facts, or a message naming any number it refused.
15. Try another form on a page: change it to **Timeline**. Add three points, each with a date and a label, then switch the timeline between days and hours. **Expect:** a horizontal line with the points spaced by date and labels that don't overlap. **Steps** shows numbered steps instead.
16. Press **Ctrl+Z** twice, then **Ctrl+Shift+Z**. **Expect:** your last changes undo and redo.
17. Back in the **Plan**, add a **Knowledge check** item and open it in Pages. Under **Facts for this check**, link a fact or two, click **Draft with Claude**, then tick **Approved**. **Expect:** a question with one correct answer and an explanation that cites your facts.
18. Add a **Poll** item and open it. **Expect:** a question with choices, no facts panel and no correct answer.

## 3. Topics (8 min)

19. In the **Plan**, under the assertion from step 11, type a topic (for example "Nurse burnout") and press Enter, then add a second. **Expect:** each appears as a chip with an ×.
20. Click **✦ Suggest** beside them. **Expect:** within a few seconds, "Claude suggests:" with one to four topics. New ones are marked "(new)" and topics you already use are reused. Click one to add it, then **Dismiss** the rest.
21. Click one of the item's topic chips. **Expect:** a drawer slides out from the right. It shows the topic's assertion and the sources of its facts, marked "Carried up". The Plan stays behind it. Close it with **Escape**, and it slides back.
22. **Curate → Body of Knowledge.** **Expect:** each source reads as title, then a line of details, then its topics. The source you linked in step 12 shows the assertion's topics with a dashed outline, because they came from your assertion.
23. Click a topic chip on a source's row. **Expect:** the drawer opens; the row doesn't open the source. Click **Show only this topic here**. **Expect:** the list shows only sources with that topic. Click **× (the topic)** beside the filters to show everything again.
24. Open a source, give it a topic of its own, and try **✦ Suggest** there. **Expect:** the topic appears filled in (its own), alongside the outlined ones it got from assertions.
25. **Body of Knowledge → Topics.** **Expect:** every topic, with how many assertions and sources carry it. Add the topics "nurse" and "Nurses" somewhere first, then come back. **Expect:** under **Duplicates**, the two are paired, with "Same words, spelled differently".
26. Click **✦ Ask Claude to look for duplicates**. **Expect:** pairs that mean the same thing (for example an acronym and its words), or "Claude found no topics that mean the same thing". Pick which name to keep and **Merge** one pair. **Expect:** the other name disappears, and everything it was on now has the kept name.

## 4. Curate: finding and keeping evidence (8 min)

27. **Curate.** **Expect:** a page leading to Discover, the Body of Knowledge, the Library and Live data.
28. **Discover → Find evidence:** search a health topic. **Expect:** results grouped into strongest, newest, ongoing trials, reports and news, each with where it's from.
29. In the news group, choose **Find the original study** on a story. **Expect:** a drawer with the story at the top and research results only, no news. Keep a study. **Expect:** it is kept with a note that it was found through the story, and the search behind the drawer is as you left it.
30. **Keep as news** on a story. **Expect:** it is kept as a dated news source, marked as context rather than proof.
31. **Discover → Add your own → Upload a file** with the WPV report. **Expect:** about 71 facts grouped by slide. Keep them, and the report appears in the Body of Knowledge.

## 5. Library and materials (4 min)

32. **Curate → Library → Upload** the large phone photo. **Expect:** it appears. Open it and add alt text.
33. In your presentation's Pages, **Materials → Add materials**: attach the photo, then **Put on this page**. **Expect:** the photo on the page.
34. Tick **Share with the room** for the photo.

## 6. Live data (6 min, as an administrator)

35. **Curate → Live data → Weather forecast…** Set it up for Loma Linda and save. **Expect:** a preview of the forecast, and the connection listed.
36. In a presentation's Pages, put a **Timeline** on a page and, under **Live data**, choose the forecast. **Expect:** the timeline fills with the coming hours or days. **Refresh now** updates it.
37. **Publications (PubMed)…** Set it up for the latest LLU publications. **Expect:** a preview of recent papers, newest first.
38. Under **Trusted news feeds**, add one or two of the suggested feeds. **Expect:** each one either previews stories or says plainly why it can't be read (for example, the site refused automated requests). Send me which feeds worked; remove any that didn't, and the adventistreview.org approved host.

## 7. Engage with the room (6 min)

39. **Engage → Present with the room** on your presentation. **Expect:** the presenter view, with a join code and a QR code.
40. On your phone, scan the QR code or go to the site's /join and enter the code. **Expect:** the phone joins with no account, and the shared photo appears under Materials.
41. Move to the poll and answer it on the phone. **Expect:** the results on screen, with no right answer marked.
42. Move to the knowledge check and answer it on the phone, then click **Reveal answer**. **Expect:** the results on screen, and the phone shows whether you were right, with the explanation.
43. On the phone, open the shared photo. **Expect:** it opens.
44. End the session and reload the page on the phone. **Expect:** the material is still there and still opens.
45. Back in Pages → Materials, untick **Share with the room**, then try the photo's link on the phone again. **Expect:** it no longer opens.

## 8. Import and the demo (5 min)

46. **Build → Import from PowerPoint** with the Auckland deck. **Expect:** an import report. **Open its Plan** shows sections 01–04, and **Open its Pages** shows the content rebuilt as pages (headline plus content), not a copy of the slide layout.
47. **Build → Open the demo.** **Expect:** a short briefing with sections, cards, a chart whose two numbers are linked to facts, a poll, an approved knowledge check and a backup page.

## 9. Cost (1 min)

48. Top bar → **Usage**. **Expect:** today's Claude use by task, including "Suggest or tidy topics", with the cost counted against your presentation.

---

**Afterwards:** delete the test presentations if you like. On People, **Block** the second address unless you want to keep it.
