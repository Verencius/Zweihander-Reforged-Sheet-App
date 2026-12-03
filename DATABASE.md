# Zweihander Reforged database contract

Character Forge and the future Zweihander Reforged GM Companion can exchange data using this contract. This release adds format versioning; it does not yet connect the apps or synchronize their browser storage.

## Independent versions

- **App version:** the Character Forge release, currently 1.2.1.
- **Database schema:** integer `1`. This governs data compatibility and migrations, independently of app releases.
- **Bundled catalog version:** `2026.12.03.1`. This identifies the seed catalog packaged with the writing app, not an exact checksum or revision of a user's edited libraries. A different catalog version does not make an otherwise supported schema incompatible.

Saved database metadata and exported JSON contain:

```json
{
  "database": {
    "id": "zweihander-reforged",
    "schemaVersion": 1,
    "catalogVersion": "2026.12.03.1"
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

## Migration and rejection

Missing database metadata means legacy schema `0`. The `0 → 1` migration adds metadata without changing character fields, portraits, campaign assignments, Library IDs, descriptions, or lock flags. Original bare character objects and World Anvil `variables` objects remain accepted. Existing conflict-safe backup merging still applies after migration.

Malformed metadata, another database identifier, or a schema newer than the reader supports is rejected before import mutates saved data. When local storage declares an unsupported schema, startup stops before catalog migrations or storage writes. Persist also rechecks the local version before writing. A future schema increment must add an explicit migration step rather than silently treating unknown data as the current format.

## Browser storage

`zweihander-reforged-database-version` stores the metadata object. Existing `zweihander-forge-*` storage keys and payloads are retained for compatibility. Storage-key suffixes are historical names and are not the database schema version. Display preferences remain app-specific.

`zweihander-forge-active-character-id` stores Character Forge's last selected character ID as an app-specific preference. Startup restores it when the character exists, otherwise selecting the first saved character or creating a blank character if none remain. It does not change the shared schema or character payloads; full backups retain their existing `activeCharacterId` field.

Browser storage is origin-scoped; standalone `file:` pages must not assume that another file can read the same storage. A future shared storage service or explicit import/export integration is required for live sharing. The schema contract provides a common exchange format, not a concurrency or synchronization protocol.
