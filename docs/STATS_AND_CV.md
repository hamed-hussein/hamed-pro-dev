# Stats strip + CV file

## The four stats

The homepage stats strip reads from the `site_stats` table (`label`, `value`,
`suffix`, `icon`, `order_index`, `is_published`). The component matches the
label to decide where the tile links and what one-line explanation it shows —
it never changes the numbers.

| Label | Value | Suffix | Icon | Links to |
| --- | --- | --- | --- | --- |
| `Years of coding` | `5` | `+` | `Code` | `/about` |
| `GitHub repositories` | `86` | — | `Github` | `settings.github_url`, else `github.com/hamedProDev` |
| `Certificates` | `20` | — | `Award` | `/achievements` |
| `IT HAHU subscribers` | `4.5k` | — | `Youtube` | `settings.youtube_url` (no link until it is set) |

### What production actually shows (found 2026-12-22)

`site-check` now prints the stats tiles it finds. The live homepage renders:

| Label | Value |
| --- | --- |
| Projects Completed | 32+ |
| Students Taught | 5+ |
| Certificates Issued | 4+ |

These are the template's demo rows, not the numbers below — "4 Certificates
Issued" in particular contradicts the 20 certificates the site claims
elsewhere. Because rows exist, the code fallback does not apply: **the strip
must be corrected in the database**, by admin panel or SQL.

Note the distinction that "Certificates Issued" is ambiguous about: certificates
the platform issued *to students* are not the same as certifications Hamed
himself earned. Pick whichever the tile is meant to count, and label it so.

### Code fallback (already shipped)

`src/lib/content/home-stats.ts` holds those same four values and is used **only
when the table returns no published rows**, so the strip is never simply absent
from the homepage. The moment rows exist in `site_stats`, the database wins and
the fallback is ignored — including if the numbers there are different. Editing
the four numbers therefore means editing the rows, not the code.

### Option A — admin panel (no SQL)

`/admin-control/stats` → delete the old rows, then **New Stat** four times with
the values above. Nothing to run.

### Option B — Supabase SQL editor

```sql
-- Replace the stats strip with the four real numbers.
delete from site_stats;

insert into site_stats (label, value, suffix, icon, is_published, order_index) values
  ('Years of coding',      '5',    '+', 'Code',   true, 1),
  ('GitHub repositories',  '86',   '',  'Github', true, 2),
  ('Certificates',         '20',   '',  'Award',  true, 3),
  ('IT HAHU subscribers',  '4.5k', '',  'Youtube',true, 4);
```

Set the YouTube channel URL once in **Settings → YouTube** and the subscriber
tile becomes clickable; without it the tile still shows the number and its
description, just without a link (so it can never point at a wrong handle).

## The CV

`public/cv/Hamed-Hussein-CV.pdf` is the file behind every "Download CV" /
"Download Resume" button (hero, `/cv`, `/achievements`). Replace that file with
a new export, keeping the name, and every button follows — the path lives in
`src/lib/cv.ts`.

`/api/cv/pdf` still exists (a PDF generated from site content). It is no longer
the default download; if you ever want the generated one back, point
`CV_PATH` at `/api/cv/pdf`.
