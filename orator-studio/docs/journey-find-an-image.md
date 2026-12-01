# Journey: Find an image (comics and memes), tried and rewound

December 1, 2026. Built in two rounds, tried by the product owner on the live
site, and taken out the same day. Kept here so the next attempt starts from
what was learned, not from scratch. The code is in the history and can be
restored as it was (see "Bringing it back").

## The ask

> "Is there a way for creators to add memes or comics to the slide deck? I
> can't imagine how. I mean search for..."

At the time, an image had to come from the presenter: uploaded to the Library,
or added as a link, then chosen for an image block.

## The constraint we chose to keep

Most memes and comics are someone's copyrighted work. A talk in OratorStudio
can be saved by the room and exported to PowerPoint, so "fair use in a
lecture" gets murky. For a tool whose philosophy is *worthy of trust*, search
should find only images the presenter may use, and record the credit. Sources
that met that bar:

| Source | What it offers | Licence |
|---|---|---|
| xkcd | Science and research humour; a JSON record per comic | CC BY-NC 2.5 (non-commercial, with credit) |
| Openverse | Over 700 million openly licensed images | Licence and attribution per image |
| Wikimedia Commons | Diagrams, historical cartoons, public domain | Per file |
| GIPHY | Reaction GIFs | Free API, "Powered by GIPHY" |

Meme sites were ruled out (templates are mostly copyrighted); a meme maker
(your caption over an image you have rights to) was proposed instead.

## Round 1: search (commit e653897)

**Built.** Library → Find an image, and the same inside the image picker on a
page. Two tabs:
- **Comics (xkcd):** titles from xkcd's archive (no search service exists), or
  a comic's number.
- **Openly licensed images:** Openverse search.

Adding an image fetched it on the server (https, public addresses only,
15 MB), stored it at projector quality, and filled in its credit and licence
("“Significant”, xkcd #882, by Randall Munroe…, CC BY-NC 2.5."), which showed
under it on the page and in PowerPoint.

**Feedback.** "It works, the comic search found Significant. Sure, but the
results aren't very interesting."

**Why, as diagnosed.** The search was literal. xkcd's best comic for a point
rarely has the point in its title; Openverse returned mostly photos; neither
knew the talk, so the presenter had to think of the words.

## Round 2: relevance (commit 4a5fa68)

**Built.**
- **Suggest comics for a point:** Claude read the page's headline, text and
  talk title and proposed xkcd comics, each with why it fits. Every suggestion
  was checked against xkcd (title must match the number; a misremembered
  number corrected from the archive, or the suggestion dropped).
- **xkcd by meaning:** the explain xkcd wiki's search of transcripts and
  explanations, then titles.
- **Openverse illustrations first,** with photos as an option.

**Feedback.** "It works, suggest comics found Citogenesis. But still not
interesting. Let's rewind, but document this journey."

## What we learned

1. **Relevant isn't interesting.** Round 2 made the results *apt*:
   "Citogenesis" is the textbook comic for fabricated references. It still
   didn't delight, likely because the apt choice is also the expected one, and
   because a room of health professionals may not share xkcd's humour.
2. **The licensed pool is narrow.** Openly licensed collections are deep for
   photos and diagrams, shallow for humour. What people mean by "memes and
   comics" is mostly copyrighted, and we chose not to go there.
3. **Search may be the wrong shape.** Humour that lands is specific to *this*
   audience and *this* moment. A search box over someone else's archive
   produces someone else's joke.
4. **The verification pattern held.** Claude proposed, the app checked every
   suggestion against the source, and dropped what it couldn't confirm. Worth
   reusing anywhere Claude names a real thing (a comic, a passage, a paper).
5. **The plumbing was sound and is reusable:** a safe server-side image fetch,
   projector-quality storage, and credit and licence carried from the Library
   to the page and the PowerPoint caption.

## What came next

The same day, the meme maker and the room's own captions were built (see
status.md, "Meme maker with the room's captions"): an image block takes the
author's top and bottom caption, and a short-text poll with a picture is a
caption contest, its approved captions shown over the picture.

## Ideas not tried (at the time)

- **A meme maker:** the presenter's caption over their own photo, an LLU
  library image, or an openly licensed one. The joke is theirs; the image is
  clean. Closest to what "meme" means, without the copyright problem.
- **Cartoons drawn for the point:** an image-generation service making a
  one-off illustration of the page's point (Claude itself doesn't make images).
  Original, so no licence question, but needs a provider and an AI-image label
  (spec principle 5: AI changes are labelled).
- **The room's own:** a word cloud or a caption contest on a projected image,
  using Engage. The audience makes the humour.
- **GIFs** (GIPHY) for reaction moments.

## Bringing it back

The two commits are intact in the history. To restore either:

- Both rounds: revert the commit titled "Rewind Find an image (comics and
  openly licensed images); document the journey" (`git log --grep "Rewind Find an image"`).
- Round 1 only: cherry-pick `e653897`; round 2 on top of it: `4a5fa68`.

No database migration was involved.
