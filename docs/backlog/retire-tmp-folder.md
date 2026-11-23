---
priority: low
created: 2026-11-23
where: [.gitignore]
---

# Retire the .tmp folder

## Description

This is a personal project, so agent notes belong in the tracked `docs/` folder. `.tmp/` should not
exist. Right now it holds:

- `.tmp/plans/redesign.md`, untracked. The `radio-redesing` branch tracks
  `docs/plans/radio-redesign.md`; the `.tmp` file may be an older copy of it or a separate plan.
- `.tmp/photo-originals/` (about 6 MB of source images).

## Reasoning

Low: the site does not depend on `.tmp/`. The risk is an untracked plan getting lost or diverging
from the tracked one.

## Possible fix

1. Compare `.tmp/plans/redesign.md` with `docs/plans/radio-redesign.md`. Merge or move it into
   `docs/plans/`, or delete it if it is outdated.
2. Decide where the photo originals live: outside the repository, or in a tracked asset folder if
   the build needs them.
3. Remove `.tmp/` and the `/.tmp/` line in `.gitignore`.
