# Bookmarks: places we may rewind to

## Before direct editing on slides (December 1, 2026)

**Commit:** `4d92c63` on `claude/wonderful-lamport-y0ycay`
("Import poll pages as live polls; choose-all-that-apply polls; hand-drawn tables").

**Why here:** everything up to this point works on the live site: the keynote
import with live polls (single and choose-all), results hidden until shown and
on phones (0028), the join badge, the meme maker. The next piece of work, making
elements on a page draggable, movable and editable in place (WYSIWYG), changes
how pages are edited at their root, so this is the place to come back to if it
goes wrong.

**Database:** migrations 0001–0028. Rewinding the code does not undo a
migration; anything added after 0028 would need its own undo.

**To rewind** (in a terminal, or ask Claude):

```
git checkout claude/wonderful-lamport-y0ycay
git revert --no-edit 4d92c63..HEAD   # keeps history; undoes everything after the bookmark
git push
```

or, to look at the bookmark without changing anything: `git checkout 4d92c63`.

A git tag, `bookmark-before-wysiwyg-2026-12-01`, can be made on GitHub
(Releases → Draft a new release → Choose a tag → type the name → Target: commit
4d92c63); the session that wrote this could not push tags.
