# Zweihänder Reforged GM Companion 1.0.0

Download [GM Companion 1.0.0](https://github.com/Verencius/Zweihander-Reforged-Sheet-App/releases/tag/gm-v1.0.0), then open **GM Companion.html** in a modern browser. It is self-contained and works offline, using the same sidebar, parchment styling, gallery and rules engine as Character Forge 1.6.0.

> Local unreleased compatibility build: accepts Character Forge schema 7 source identities and revisions. The published GM Companion 1.0.0 release is unchanged.

## Start a campaign

1. Use **Heroes → Import character** for a Character Forge character export, or **Heroes → Restore backup** for a Forge full backup. Schema 7 imports match persistent source identities; see Updating heroes below.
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

## Antagonist stats, portraits and versions

Antagonists have a permanent `antagonistId` separate from any session instance, a `revision` and an `updatedAt` timestamp. New antagonists start at revision 1. Old campaign antagonists retain their existing IDs and migrate to revision 0 with an unknown timestamp until edited. Saving actual content changes increments the revision; opening, switching tabs or saving unchanged fields does not.

Use **Antagonists** (or the same panel in Campaign Designer) to add or edit a foe. Choose a creature under **Creature stats from GM Codex**, then **Assign selected stats**. Initiative, stat block and traits are copied into the antagonist and can be customized. The selected library entry’s ID and revision are recorded; library edits or deletion never silently replace that copy. To refresh it, edit the antagonist and explicitly assign the current library stats again. GM Codex entries now record content revisions as well (legacy entries start at 0).

Choose a portrait in the editor, then save the antagonist. Uploads use the existing PNG/JPEG/WebP/GIF/BMP processing, center cropping, 256/512-pixel setting and 20 MB source limit. Saved portraits are embedded in GM backups. Invalid portraits and metadata are rejected on restore.

**Add to session** creates an independent foe instance in the selected unlocked session, retaining the antagonist ID and revision, copied stats and portrait. Several instances can share the same antagonist source while keeping distinct local attendance/initiative IDs. Subsequent antagonist edits do not change existing session copies. Antagonist identities, revisions, copied library references and portraits survive GM backups and reloads.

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

## Updating heroes from Character Forge

Character Forge schema 7 exports carry permanent `characterId`, nonnegative `revision`, and UTC `updatedAt` (or null for legacy edit time). GM Companion stores this source metadata separately from each character’s local GM roster ID. It also retains the last raw imported sheet in `forgeSource` so GM assignments, locks and derived local fields do not cause false source conflicts.

- An exact `characterId` match with a higher revision replaces only the imported player values and retained source metadata. The local roster ID, GM notes, GM lock, campaign assignment, session/scene attendance and initiative history are preserved.
- An identical repeated import is a no-op, including when JSON keys are ordered differently. Older revisions are skipped and reported. Equal revisions with different source content or edit times require inline review; choose **Keep local sheet** or **Use incoming sheet**, then **Apply reviewed import**.
- New identities never match by name. When an older roster contains records without a shared identity, review offers **Add new hero** or an explicit **Link and update selected hero** choice. Linking keeps the chosen local roster ID and all its GM-owned state. Legacy exports without identity remain supported through the same safe add/link path.
- Ambiguous duplicate identities, invalid metadata/fields and schemas newer than 7 are rejected before writes. An entire Forge backup is validated before any records or Player Codex data are applied. If the roster or Codex changes while review is pending, cancel and re-import rather than applying a stale decision.
- Full Forge backups use the same identity/revision matching. Their Player Codex data retains the existing conflict-safe library merge behavior. **GM backups** remain complete snapshots, retaining local IDs, source metadata, raw source snapshots and all GM data. Re-exporting an identified player character uses its retained Forge source values/lock/campaign and original source revision; GM-only edits never advance that revision or timestamp.

`characterId` is opaque: no whitespace trimming or name matching is used to establish identity. Unknown legacy timestamps stay null. Updated timestamps are validated as UTC and normalized to milliseconds. The source lock is retained in `forgeSource.locked`; the GM roster’s local lock remains independent on updates.

## Sharing and saving

Everything saves in browser storage on this device. The Player Codex and characters use the original Character Forge storage keys and support shared schemas through 7 (legacy schemas migrate without inventing source identities). Apps served on the same origin use those stores; offline file storage behavior depends on the browser. Separate devices, browser profiles, origins or file-storage contexts exchange data through existing Character Forge character, Library and full-backup JSON. This release does not provide a multiplayer server, cloud sync or live cross-tab editing; close the other app before editing shared data.

**Export GM backup** on Campaign Desk includes characters, portraits, campaign assignments, Player Codex, GM Codex, sessions, creatures, scenes, notes and initiative state. **Restore GM backup** validates the file before asking to replace the current data. Export a backup before replacing data or moving browsers.

The original **Heroes → Export full backup** preserves the Character Forge exchange format and includes player data only. **Player Codex → Export Library** likewise excludes GM data. **GM Codex → Export GM Codex** exports only traits and creature templates. Importing GM Codex merges distinct entries with fresh IDs and skips exact duplicates. Local storage is not a security boundary: do not share a GM backup with players if it contains secrets.

## Development and verification

The shared Character Forge runtime remains in app.js, with conditional metadata and migration hooks for the GM build. `gm-identity.js` loads before it to enable schema 7 and validate stored source metadata before catalog/storage writes. `gm.js` supplies GM features; `gm-import.js` adds identity-aware imports and review. Without the GM prelude, the upstream entry point retains schema 6 behavior. `package_gm.py` rebuilds the standalone app and gm-version.json without changing Character Forge’s bundle or release manifest.

```sh
python package_gm.py
node --check gm.js
node run-tests.cjs
```

GM storage is `zweihander-gm-companion-v1`, with independent version `1`. Unknown GM versions and unsupported shared database schemas are rejected. GM snapshots and GM Codex exports have separate format names and include the shared database metadata. They are intentionally not passed into the Character Forge Library importer.

The automated GM tests cover roster hierarchy, independent scenes and campaigns, character locks, turn order and rounds, creature instance isolation, safe text rendering, Codex locks, backup restoration/cancellation, deduplication and schema rejection. The desktop browser workflow was checked for campaigns, rosters, creature additions, scene isolation, initiative rounds, and reload persistence. Character Summary navigation and GM note persistence were also verified in the browser. Mobile layouts have not been visually checked.

Derived from [Verencius/Zweihander-Reforged-Sheet-App](https://github.com/Verencius/Zweihander-Reforged-Sheet-App), version 1.6.0. The source archive includes the original license and source. Software is GPL-3.0; this does not grant rights to third-party game content.

Compatibility validation: all 74 test files passed. The browser file-chooser path was tested with a synthetic schema-7 export: inline add/link review appeared before changes, then applying the review added the new hero while preserving the existing legacy hero. Conflict/revision combinations and full-backup atomicity are covered by automated tests.

Trackers has its own sidebar tab below Antagonists. Choose the campaign in the sidebar, then Create Combat Tracker or Create Chase Tracker. Name the tracker and assign an unlocked session. Active session participants are included initially; adjust scene attendance on Campaign Desk. Combat uses initiative; Chase records manual progress per participant. Existing scenes appear as combat trackers. Campaign Desk retains attendance and session summaries.

The Chase Tracker follows the chase worksheet: escapee name and condition, a variable number of pursuer names, and nine initial rounds with an escape threshold and one pursuit value per pursuer per round. Add round extends it to 100 rounds. Blank values remain blank; all entries autosave and are included in backups. Session locks protect the worksheet. Earlier chase progress counters remain available under Previous progress counters.

Combat creation now asks for heroes and antagonists from the current campaign (at least one hero; antagonists are optional). Its roster is independent of session attendance; antagonist stats are copied with their identity and revision. Trackers lists explicit combat/chase trackers only; older scenes remain preserved in campaign records.

Add chase pursuers from current campaign Heroes or Antagonists, or enter an ad-hoc name. New worksheets start without pursuers. Add/remove columns as needed; existing worksheets and recorded values remain compatible.

Trackers are stored independently from scenes; earlier typed tracker records migrate without losing values. Close tracker hides its detail view and keeps it available in the list. Remove tracker deletes it (blocked for locked sessions). Chase escapees can be selected from current-campaign Heroes or Antagonists. Escapees and pursuers display their portraits or a generic placeholder.

Combat rows include AP (default 3), Peril and Damage condition tracks saved per combatant per tracker. These edits do not change the imported hero record. AP is adjusted manually. The active hero side sheet follows turns and shows attributes, skills (including tracker Peril), weapons and thresholds; on narrow screens it appears below the combat list. Bestiary shares GM Codex creature records and provides artwork, risk factor, classification, initiative formula/value, immunities, thresholds, movement, attributes/skills, weapons and traits. Assigning creature stats to an antagonist includes these fields.

Bestiary Core (author: Zweihander Reforged) installs once with Harpy Flock, Harpy Claws, and the traits Ambush Tactics, Broken Wings, Flammable, and Mob transcribed from the supplied reference. Stable IDs and revision 1 link the creature to its weapon and traits. GM Codex offers a library filter and a Weapons category. The bundled Bestiary Core.json can also be imported separately. Initiative 3D10+12 is a formula, not a pre-rolled score; its numeric value defaults to 0.

Bestiary creatures select reusable trait entries by ID. The editor displays trait descriptions beside checkboxes. Initiative dice default to 2D10; selecting Ambush Tactics applies 3D10 and preserves the formula modifier. Removing Ambush Tactics restores 2D10. Other dice can be entered when no trait overrides them.

Bestiary editing uses structured attribute values, bonuses and skill bonuses. Matching character-sheet skills appear only for attributes with a nonzero skill bonus; totals use attribute value plus that bonus. Existing attribute text is parsed into fields without discarding the legacy source. Trait selection is an Add/Remove library table. Initiative has a dice field and modifier; the repeated formula and numeric rolled initiative inputs are removed from creature editing.

Creature initiative is edited as one formula (for example 3D10+12). Armor type/value are separate fields; damage thresholds calculate from BB + armor, followed by +6, +12 and +18. Harpy Flock uses Natural armor 4 and BB 6, producing 10/16/22/28. Weapon tables separate attack type, range, chance, damage and effect; trait/weapon removal uses an accessible minus button.

Campaign Designer shows survivor portraits below the campaign name. Click a portrait to toggle campaign activity; inactive portraits are greyed out and can be removed from the campaign without deleting the character. Add survivor assigns an unassigned imported survivor. Sessions span the full width and creation appears first. NPCs are managed on their own tab. Factions stores campaign-specific names, descriptions and goals, with create/edit/remove controls and GM backup support.

Campaign Designer shows the campaign description before its uniform survivor portrait cards. Campaign Desk uses the same portrait controls for session attendance: click to activate or deactivate, add campaign survivors, and remove inactive participants. Scene controls and scene/round summary counters are no longer displayed; existing scene data remains in backups.

Sessions support faction, NPC, and creature tags, shown with notes in the summary and preserved in backups. Tags are references by name, not combat participants. Print summary prints the selected session only, including its recap, attendance, notes, and tags. Player Codex no longer shows character destination or add controls.

Bestiary Core includes 49 additional creatures extracted from the user-supplied bestiary1.pdf (printed pages 416–465), with structured attributes, thresholds, initiative/Deadly values, and linked weapons and traits. Harpy Flock was already present and is preserved. The incremental pack fills missing records without overwriting local edits.

The remaining 25 creatures from bestiary2.pdf (printed pages 466–490) are installed as a separate incremental pack, with their attributes, weapons, traits, thresholds, and Deadly multipliers. Existing library edits are retained.
