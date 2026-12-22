# Character Forge v1.7.0 — 2026-12-22

**Export to Alchemy** now creates a detailed Survivor in Of Elves and Men.

- Keep the avatar and generated public biography.
- Export all seven adjusted attributes and their final bonuses.
- Fill all 21 skills using the attribute score plus 10 percentage points per purchased advance.
- Include named weapons with skill, distance, damage, damage type, load and qualities. Active status stays in Forge.

In Alchemy, choose **Library → Characters → Create → Import** and select the exported JSON. Each import creates a new character.

# Character Forge v1.6.3 — 2026-12-15

- Move connected-folder setup and saving status into Settings → Saving and backups; remove the panel from Overview.
- Keep folder conflict recovery, retry and permission controls together in Settings.

# Character Forge v1.6.2 — 2026-12-15

- Add a connected CharacterForge folder with automatic per-Survivor JSON saves, shared campaigns/libraries, remembered folder access, startup loading and permission renewal.
- Protect conflicting browser/folder edits; preserve previous committed versions during interrupted writes; retain removed Survivor files for recovery.
- Add Settings controls, a setup/status banner, retry/disconnect support and durable-save regression tests.
- Include Export to Alchemy for the Survivor avatar and generated public biography.

# Character Forge v1.6.1 — 2026-12-08

- Fix startup when browser data declares shared schema 7, as written by GM Companion. Older schema 0–6 saves and imports still migrate; unsupported future schemas remain protected against writes.
- Preserve optional permanent character identity, revision and edit timestamp through character imports, exports and backup restoration. Player content changes advance existing source revisions; unchanged saves and GM-only edits retain them.
- Validate identity metadata before writes and add schema-7 recovery, backup, reload and malformed-metadata checks.

Close older Forge/GM tabs and replace the old HTML using the same filename and location in the same browser. Do not clear browser data or manually downgrade its schema marker.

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
