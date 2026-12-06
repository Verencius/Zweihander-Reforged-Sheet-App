# Character Forge v1.6.0 — 2026-12-06

## Changes

- Replaced large Overview spell and ritual cards with compact, expandable lists. Spell summaries show **Principle: Petty Spell (Arcane Magic) · Thread: … · Materials: …** on one line; ritual summaries show Time to Conduct, Duration and Materials. Expand a row to read full details. Magic uses the same summaries above its editable fields.
- Added per-character favorite stars for spells and rituals. Favorites always appear first, with all other entries still visible. The Favorites only checkbox has been removed; older saved filter values are ignored. Favorites follow their record when another entry is removed, and survive character JSON, full backups and reloads. Character and list locks protect favorite changes.
- Added remembered spell sorting: alphabetical by default, Type / Principle (Petty, Lesser, Greater), or Wellspring. The selected sort applies separately within favorite and non-favorite groups; names break ties. Rituals sort alphabetically within each group. Sorting does not rewrite saved record indices.
- Added **Remove Library** for unlocked custom libraries, with an inline confirmation showing its name and entry count. Individual entry locks and Core remain protected. Removal keeps character copies and other libraries; pending confirmations are rechecked if the target changes or becomes locked.
- Updated Help, README, database documentation and automated checks. Database schema 6 declares favorite record metadata and migrates schemas 1–5 without rewriting saved payloads. Older apps reject schema 6 before writes so their earlier row-removal logic cannot assign a favorite to the wrong record. Core catalog version remains 2026.12.04.4.

Printouts retain every spell followed by every ritual in the existing full-text grid and pagination, independently of screen sorting and favorites.

## Download and update

Download **Character.Forge.html**. Export a full backup, close Forge, and replace the old HTML in the same folder. Reopen it in the same browser to retain saved characters and libraries. After opening this version, use a schema-6-compatible build for these saves and backups.

Validation: **72 test files passed**, including favorites-first ordering, all sort modes, record shifts and backups, compact summaries, print preservation, custom-library removal and migration/compatibility guards. The standalone HTML checksum is recorded in **version.json**; **database-schema.json** describes the shared Library format.
