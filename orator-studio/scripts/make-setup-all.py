#!/usr/bin/env python3
"""Rebuild supabase/setup-all.sql from reset.sql and every migration, in order."""
import glob, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "supabase"))
migs = sorted(glob.glob("migrations/*.sql"))
last = os.path.basename(migs[-1])[:4]
out = f"""-- OratorStudio: the whole database, for pasting once into the Supabase SQL Editor.
-- Part 1 removes anything from an earlier setup (DELETES ALL APP DATA; signed-in users are kept).
-- Part 2 creates everything (migrations 0001 to {last}). Generated from supabase/reset.sql and supabase/migrations/.

-- ===== Part 1: reset.sql =====
""" + open("reset.sql").read()
for m in migs:
    out += f"\n-- ===== Part 2: {m} =====\n" + open(m).read()
open("setup-all.sql", "w").write(out)
print(f"setup-all.sql: reset plus {len(migs)} migrations (to {last})")
