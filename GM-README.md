# Zweihänder Reforged GM Companion 1.0.0

Download [GM Companion 1.0.0](https://github.com/Verencius/Zweihander-Reforged-Sheet-App/releases/tag/gm-v1.0.0), then open **GM Companion.html** in a modern browser. It is self-contained and works offline, using the same sidebar, parchment styling, gallery and rules engine as Character Forge 1.6.0.

## Start a campaign

1. Import character JSON using **Import** on a character sheet, or open **Heroes → Restore backup** to import a Character Forge full backup. Existing Character Forge import and locking behavior is retained.
2. Create a campaign in **Campaign Designer**, then assign characters to it in **Heroes**.
3. Select the campaign on the desk. Heroes assignment determines campaign membership; there is no second campaign checkbox. Session checkboxes select the characters attending the selected session.
4. Create a session and scene. Scene checkboxes enable session participants in the initiative tracker. Every scene retains its own enabled participants, initiative overrides, notes, current turn and round.
5. Mark **Incapacitated** in an initiative row to temporarily skip that hero or foe. They stay visible with their saved score and can be restored by clearing the checkbox. Incapacity is independent per scene and included in GM backups. When all participants are incapacitated, Next turn is disabled.
6. **Next turn** moves through descending initiative, advancing the round when it wraps. Equal values sort by name, then ID. Initiative starts with Character Forge's calculated final initiative; scene overrides do not change the character sheet. **Reset round** returns to round 1 and the first participant; it retains overrides and participants.

Heroes campaign membership and session attendance are prerequisites for scene participation. Removing session attendance temporarily excludes a character without clearing saved selections in other scenes. Legacy campaign activity flags are ignored. Character edit locks protect the sheet, while GMs can still change attendance. Removed characters are ignored in historical rosters.

## Campaign Desk controls

Choose the campaign in the sidebar. Campaign creation is in Campaign Designer. Campaign Desk places session selection and creation on the top row, with scene selection and creation on the row below. Counts for campaign membership, session attendance, enabled scene participants and the current round appear in **Session stats** within the session summary, with the selected scene identified.

## Session summaries and locks

Select a session on Campaign Desk and use **Session summary** to reach its recap. Write an autosaved recap of the events, outcomes and next steps; recorded attending heroes, active foes, session notes and scenes appear beneath it. Campaign Designer also displays saved recaps and each session’s lock status.

**Lock session** makes its recap, notes, attendance, creature additions and all scene controls read-only, including initiative scores, turns, rounds and incapacitated toggles. Existing scenes remain available for viewing. **Unlock session** restores editing. Other sessions and campaign planning remain editable. Summaries and locks survive reloads and GM backups; older sessions default to unlocked with a blank recap.

## Antagonists

The **Antagonists** tab beside Heroes manages the selected campaign’s adversaries. It shares the same records and add/remove controls as Campaign Designer. Sessions appear on the left of Campaign Designer and antagonists on the right. Choose campaigns using the sidebar; the duplicate campaign buttons have been removed from the designer.

## Campaign Designer

Create a campaign with a name and description, or select an existing one to rename it and update its description. Add antagonists with motives and descriptions, and create sessions for the campaign. Open a session to plan its scenes and manage attendance on Campaign Desk. Campaign descriptions and antagonist records are saved in the GM database and included in GM backups. Renaming a campaign retains its ID, sessions and hero assignments.

**Heroes** contains imported character portraits and summaries. Use each hero’s Campaign dropdown to assign them to a created campaign. Existing character locks and backup/import controls remain available.

## Character summaries and GM notes

The GM sidebar replaces the player sheet sections with **Character Summary**, which opens a roster of imported heroes with portraits, professions, campaign labels and short descriptions. Choose **View details** for the full narrative and GM notes. Details include **Back to roster**, Previous/Next character buttons, and a character switcher. Opening a hero from Heroes or Campaign Desk goes straight to details. Open a character from Heroes or click a campaign roster name to view their portrait, description and backstory, inner strength, tragic flaw, renowns and goals. Imported Character Forge fields supply this read-only narrative view. Appearance and background are composed into a short prose hook using recorded facts. An authored description takes precedence; the full imported backstory appears under its own Backstory heading. Imported description details are bold. Generated prose uses she/her for Female, he/him for Male, and they/them otherwise, with matching verbs. Use **Heroes → Import character** to import existing characters.

**GM notes** autosave independently for each character, including locked characters. They are stored in the separate GM database and included only in GM backups, without changing the player’s character notes or exports. Old GM saves without character notes remain compatible.

Removing the last unlocked character leaves an empty gallery; no replacement character is created. Empty rosters survive reloads and GM backup restoration. The sidebar selects the active Campaign and stays available even when no characters are imported; character summaries are opened from Heroes or the campaign roster.

## Two codices

**Player Codex** is the existing Character Forge shared Library: Core spells, rituals, talents, professions, afflictions and injuries, with existing custom libraries, metadata, entry locks, library locks and JSON exchange. Bundled Core content is reused directly, without maintaining a separate GM copy of its catalog.

**GM Codex** holds user-created Traits and Creatures. Creatures have a name, description, initiative, freeform stat block and trait text. Search, category filters, editing, locking, removal, import and export are provided. No new rulebook creature or trait text is invented or bundled.

Add creatures from GM Codex to the selected session. Each addition creates a separate instance, allowing several copies of the same creature. Codex edits and deletion do not modify those copies. Use the session roster's **All session creatures** controls to bring inactive copies back. Scene toggles include them in initiative.

## Sharing and saving

Everything saves in browser storage on this device. The Player Codex and characters use the original Character Forge storage keys and schema 6. Apps served on the same origin use those stores; offline file storage behavior depends on the browser. Separate devices, browser profiles, origins or file-storage contexts exchange data through existing Character Forge character, Library and full-backup JSON. This release does not provide a multiplayer server, cloud sync or live cross-tab editing; close the other app before editing shared data.

**Export GM backup** on Campaign Desk includes characters, portraits, campaign assignments, Player Codex, GM Codex, sessions, creatures, scenes, notes and initiative state. **Restore GM backup** validates the file before asking to replace the current data. Export a backup before replacing data or moving browsers.

The original **Heroes → Export full backup** preserves the Character Forge exchange format and includes player data only. **Player Codex → Export Library** likewise excludes GM data. **GM Codex → Export GM Codex** exports only traits and creature templates. Importing GM Codex merges distinct entries with fresh IDs and skips exact duplicates. Local storage is not a security boundary: do not share a GM backup with players if it contains secrets.

## Development and verification

The upstream Character Forge source is retained unchanged. `gm-index.html` loads its scripts and styles, followed by `gm.js` and `gm.css`. `package_gm.py` creates the standalone file without changing Character Forge's bundle or version metadata.

```sh
python package_gm.py
node --check gm.js
node run-tests.cjs
```

GM storage is `zweihander-gm-companion-v1`, with independent version `1`. Unknown GM versions and unsupported shared database schemas are rejected. GM snapshots and GM Codex exports have separate format names and include the shared database metadata. They are intentionally not passed into the Character Forge Library importer.

The automated GM tests cover roster hierarchy, independent scenes and campaigns, character locks, turn order and rounds, creature instance isolation, safe text rendering, Codex locks, backup restoration/cancellation, deduplication and schema rejection. The desktop browser workflow was checked for campaigns, rosters, creature additions, scene isolation, initiative rounds, and reload persistence. Character Summary navigation and GM note persistence were also verified in the browser. Mobile layouts have not been visually checked.

Derived from [Verencius/Zweihander-Reforged-Sheet-App](https://github.com/Verencius/Zweihander-Reforged-Sheet-App), version 1.6.0. The source archive includes the original license and source. Software is GPL-3.0; this does not grant rights to third-party game content.
