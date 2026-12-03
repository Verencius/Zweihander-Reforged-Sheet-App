# Zweihander Reforged database contract

Character Forge and the future Zweihander Reforged GM Companion can exchange data using this contract. This release adds format versioning; it does not yet connect the apps or synchronize their browser storage.

## Independent versions

- **App version:** the Character Forge release, currently 1.3.0.
- **Database schema:** integer `2`. This governs data compatibility and migrations, independently of app releases.
- **Bundled catalog version:** `2026.12.03.3`. This identifies the seed catalog packaged with the writing app, not an exact checksum or revision of a user's edited libraries. A different catalog version does not make an otherwise supported schema incompatible.

Saved database metadata and exported JSON contain:

```json
{
  "database": {
    "id": "zweihander-reforged",
    "schemaVersion": 2,
    "catalogVersion": "2026.12.03.3"
  }
}
```

The identifier is shared and does not change between Character Forge and GM Companion. A companion reader should check it and `schemaVersion` before changing any data. Extra metadata properties are reserved for compatible extensions.

## Export envelopes

Existing envelope names and their `version: 1` remain unchanged, so older Character Forge readers can still read known fields:

| Format | Payload |
| --- | --- |
| `zweihander-forge` | One character in `values`, with `locked` and optional campaign name |
| `zweihander-forge-library` | Shared reference `entries`, named `libraries`, and `libraryLocks` |
| `zweihander-forge-backup` | Characters, campaigns, reference Library entries, names, locks, and active character ID |

Each new export also includes `database`. The envelope version and database schema are separate: changing one envelope does not automatically require changing all of them.

The machine-readable Library contract is [database-schema.json](database-schema.json). Its `$defs.databaseMetadata` also describes the metadata used in character exports and full backups. Generate it after changing reference fields:

```sh
node generate-database-schema.cjs
```

Library entries preserve `id`, `kind`, `library`, `locked`, and the string-valued `values` object. Supported kinds are `spell`, `ritual`, `talent`, and `profession`. Talents use `ancestral`, `professional`, or `general`; blank legacy categories remain readable. Profession talent references use the referenced talent's entry ID. Names alone are not identifiers: custom libraries and variants can contain similarly named entries. Importers must preserve or consistently remap IDs and references, never overwrite a match merely because its name is similar, and enforce library/entry locks.

Ritual Library values include optional `conditions`, displayed after `material`. Character copies store it as `ritual_conditions_1` through `ritual_conditions_10`. Missing conditions in older entries remain blank. The field is optional; legacy entries without it remain readable under schema 2.

Character spell additions reject names already present on that character, ignoring case, repeated whitespace and curly/straight apostrophes. This applies to Library actions, the Magic picker and manual name edits. Library spell drafts also reject same-name entries within their named library; separate libraries may contain their own versions. Existing character records are not silently deleted.

Character spell and ritual lists are unbounded. The existing flat fields `magic_<field>_<index>` and `ritual_<field>_<index>` continue beyond the original 20 and 10 template slots; positive indices start at 1. `spells_count` and `rituals_count` retain manual blank entries. Optional booleans `spells_locked` and `rituals_locked` protect each list independently and travel with character exports and full backups. Missing lock fields mean unlocked. Older fields remain readable without renaming or truncation. Ritual conditions likewise continue as `ritual_conditions_<index>` beyond entry 10.

On startup, existing Addle-Coved, Shadow Slip and Imposter spell records are copied with their saved text into **Core**. Identical spell entries already in any library are reused, and character data is untouched. `zweihander-forge-character-spells-import-v1` records the names already processed on this device so later Library edits and deletions are respected. This copies saved records; it does not supply or reconstruct missing spell descriptions.

The former **Character spells** library is merged into Core once, tracked by `zweihander-forge-character-spells-core-merge-v1`. Moved records retain their IDs and full values. Identical Core records are reused, references to consolidated IDs are remapped, and differing versions remain separate. Source library protection becomes individual entry locks; Core retains its own lock, authorship and catalog version. The empty source library and its metadata are removed. This requested migration can merge protected libraries without unlocking them. A later deliberately created library with the old name is not repeatedly merged.

Library exports also carry optional `libraryMetadata`, an array of `{name, author, version, updatedAt}` records for the exported libraries. Full backups use `referenceLibraryMetadata` for the same records. The name matches a named library, case-insensitively. These fields are optional under schema 2; older backups without metadata are accepted.

Core is authored by **Zweihander Reforged** and its version is the bundled catalog version. Its initial timestamp is the catalog release date. Custom library authors and versions are user-defined. `updatedAt` is a UTC ISO 8601 timestamp for creation, content changes or metadata edits; a date-only value represents a bundled release date. Empty strings mean not recorded, including unknown dates in legacy custom libraries. Character edits and lock changes do not update a library timestamp. Editing Core contents updates its timestamp while retaining the bundled catalog version.

Backup merging fills missing metadata from the incoming backup while preserving existing populated custom-library details. Core authorship and version always follow the bundled catalog. Metadata cannot be edited while a library is locked.

## Migration and rejection

Missing database metadata means legacy schema `0`. The `0 → 1` migration adds metadata without changing character fields, portraits, campaign assignments, Library IDs, descriptions, or lock flags. The `1 → 2` migration retains those fields while declaring the extended Library contract, including ritual conditions, library metadata and the spell Distance value `NearFar` (displayed as Near/Far). Schema 1 saves and exports migrate automatically. Earlier apps that support only schema 1 reject schema 2 data before their catalog initializers or storage writes can discard unsupported fields. Original bare character objects and World Anvil `variables` objects remain accepted. Existing conflict-safe backup merging still applies after migration.

Malformed metadata, another database identifier, or a schema newer than the reader supports is rejected before import mutates saved data. When local storage declares an unsupported schema, startup stops before catalog migrations or storage writes. Persist also rechecks the local version before writing. A future schema increment must add an explicit migration step rather than silently treating unknown data as the current format.

## Browser storage

`zweihander-reforged-database-version` stores the metadata object. Existing `zweihander-forge-*` storage keys and payloads are retained for compatibility. Storage-key suffixes are historical names and are not the database schema version. Display preferences remain app-specific.

`zweihander-forge-active-character-id` stores Character Forge's last selected character ID as an app-specific preference. Startup restores it when the character exists, otherwise selecting the first saved character or creating a blank character if none remain. It does not change the shared schema or character payloads; full backups retain their existing `activeCharacterId` field.

`zweihander-forge-library-metadata-v1` stores the loaded libraries' metadata array independently of the existing library names and entries.

`zweihander-forge-loaded-libraries-expanded` stores the Loaded libraries panel’s expanded/collapsed state as an app-specific preference, preserved across rerenders and browser refresh.

Browser storage is origin-scoped; standalone `file:` pages must not assume that another file can read the same storage. A future shared storage service or explicit import/export integration is required for live sharing. The schema contract provides a common exchange format, not a concurrency or synchronization protocol.

## Bundled Core Rulebook spells

`spell-cards.js` contains all 248 spell entries from the user-supplied `ZWEIHANDER_RPG_Reforged_Edition_CoreRulebook_v1_2_pdf.pdf`, PDF pages 308–369 (printed pages 303–364). This source supersedes the v1.0 spell cards and includes Addle-Coved. Source metadata records the PDF SHA-256, page range, page for each spell, version 1.2, and the approved Lay On Hands Distance override to Close, which the Core book also omits. Rule wording and punctuation are retained; repeated whitespace, PDF font-spacing artifacts and wrapped lexical hyphens are normalized. UI enum values preserve their original display labels.

The one-time import `core-rulebook-v1-2-spells-2026-12-03` adds missing spells to Core and replaces existing same-name Core spell values with the authoritative rulebook values. Same-name Core duplicates are consolidated, preserving the first ID and any individual lock. Custom libraries and character spell copies are not overwritten. New official entries are locked. This explicitly requested authoritative migration works without unlocking Core; normal edit guards still apply afterward. Later deliberate edits and removals are respected through the existing catalog-import marker storage.

`import_spell_cards.py <source.pdf>` regenerates the source catalog with optional development dependency `pypdf`. The audited `spell-name-normalization.json` repairs title spacing without changing letters and is recorded by checksum in the catalog. These files are not required to run Forge or rebuild the extracted catalog into the standalone app.
