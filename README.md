# Zweihänder Reforged Character Forge

An offline character sheet builder based on the accompanying World Anvil templates.

## Start

Download **Character Forge.html** and open it in a modern browser. This single file contains the entire app: no installation, account, server, or internet connection is required.

## Features

- Editable identity, equipment, magic, advancement and condition tracks.
- Affliction and Injury day trackers with synchronized Overview summaries and one-page note printing.
- Live attribute, skill, threshold, armor, carrying-limit and initiative calculations.
- A 256 × 256 portrait token, with automatic center crop and resizing.
- Gallery cards with profession, ancestry, gender and total RP.
- Campaign tabs with dropdown and drag-and-drop character assignment.
- Character locking that prevents editing and deletion until explicitly unlocked.
- Browser autosave, portable JSON export/import, and confirmed character removal.
- A collapsible side menu and a Settings tab for choosing the Overview's Peril Threshold position.
- Weapon Type choices (M / R / S), calculated attack success and automatic talent damage modifiers.
- Per-character Notes and the talent-enabled Bag Of Curiosities with 18 supplies.
- A4 character printing with two core pages, an optional Advancement sheet, recorded magic, and an optional tracker notes page.

## Saving your characters

Characters and campaign assignments are stored in this browser on this device. Export JSON backups before moving the app, clearing browser data or changing browsers. Character exports include the portrait, lock state and campaign name. Character data is not bundled into this repository.

## Calculations

Purchased +5% attribute adjustments are applied before taking the attribute’s tens digit. Purchased bonus advances, ancestral bonuses and custom bonuses are added afterward. Thresholds and other dependent values use those final bonuses.

Recognized talent and equipment keywords are explained in the app. Only purchased talent names activate their automatic effects; descriptions remain notes. The first nine purchased Basic advances are free. Special-case formulas follow the source templates where applicable; this app does not contain a profession or lifepath database.

## Print / PDF

Choose A4, 100% scale, disable browser headers/footers, and enable background graphics for the parchment treatment. **Include Advancement sheet** adds its own page; **Include Affliction Trackers** appends all tracker notes on one page. **Export current state** includes track-stage dots, Peril-adjusted success, Temporary Damage Bonus and Horror annotations; it is unchecked by default. Long content scales to fit. Print layout has automated structural checks; visual pagination may vary by browser and still needs local review.

## Weapons and talent effects

On Equipment, choose **M** (Melee), **R** (Ranged) or **S** (Blackpowder). The selected letter highlights; Overview and printouts show that selection under **Type**, with attack success under **%**. Existing weapons default to M. Purchased ranks, supported ancestral attack bonuses, talismans and Peril feed the percentage.

Enter the weapon's base Damage formula. Automatic talent bonuses appear in the adjusted formula without changing the saved input. Hover damage for its breakdown. Melee and Ranged attack traits add their +1 Damage only to the matching weapon type. Forged in Battle uses related skill ranks, Iron Giant adds 1D6 to every type, and Calloused Body uses the higher final CB or BB for Melee damage references. Warg-blooded does not grant Agility Bonus.

Purchased professional **Stand & Deliver** uses Persuasion for M attacks when higher than Melee. Equipment suggests a beneficial [FB] replacement for [AB] or [CB]; **Use [FB]** applies the chosen edit. **Battle Frenzy** adds 1D6 to M damage while Seriously Wounded, Grievously Wounded or Dying, stacking with Iron Giant. **The End Is Nigh** keeps +3 Damage Threshold and disables restoring the Damage Condition Track to Alive while purchased.

Ancestral **Seal Skin** adds +1 to every Damage Threshold. **Clay Construct** ignores the -5% and -10% Peril skill penalties; -15% and Exhausted apply normally. **Saltborne** uses +3 or the combined eligible Peril bonus from other talents, whichever is higher, while equipment and situational modifiers still apply.

**Temporary Damage Bonus** sits at the right of the weapons hint row on Overview. Positive or negative values apply to every weapon type. Clear it or enter 0 when it ends. It saves with the character and prints only with **Export current state**.

## Notes and Bag Of Curiosities

**Notes**, above Condition Trackers, saves a separate notes field for each character. Purchased professional **Bag Of Curiosities** enables 18 supply rows there: rows 1-6 share names and ratings with Equipment, and rows 7-18 are additional entries on Notes. Disabling the talent retains entries and makes the section read-only. Notes and all supply entries are included in character JSON and full backups, and character locks protect editing.

## Development

Edit `index.html`, `app.js`, `style.css`, and `schema.js`. Rebuild the single-file edition with Python 3:

```sh
python package_app.py
```

Run the checks with Node.js:

```sh
node run-tests.cjs
```

The app itself has no runtime dependencies. Python and Node.js are needed only for development.

Peril, Damage and Horror stages are selected directly on Overview. Personal contains Scars, Corruption and Malignancies; Equipment contains weapons, supplies, silver and six object/penalty rows. The Condition Trackers tab manages Affliction and Injury recovery progress.

Use the icon at the top-right of the side menu to hide it; the top-left icon restores it. In **Settings**, enable **Peril Threshold on the left** to move Peril before Attributes and Skills. It appears on the right by default. These display preferences are remembered in this browser.

## Full-library backup

In Gallery, choose **Export full backup** to download `Zweihander - Full Backup - YYYY-MM-DD_HH-mm-ss.json`. It contains every character and its embedded portrait, gallery data, campaigns, assignments, lock states and the active character ID. Images are included as data URLs; no separate image folder is needed.

Use **Restore backup** in Gallery to load this format (up to 50 MB). Restore validates the complete file, asks for confirmation, and adds its characters alongside the existing library. Character IDs are remapped to avoid collisions, matching campaign names are reused, and existing characters—including locked characters—are not overwritten. Importing the same backup repeatedly adds additional copies of its characters. Keep the downloaded backup independently of browser storage.

### App versions and updates

About shows the installed version and offers an on-demand GitHub update check. When a newer version is available, Download update verifies the standalone HTML file against the SHA-256 value in version.json. Export a full backup, close the app, replace the existing Character Forge.html in the same folder, and reopen it.

For a new release, increment APP_RELEASE.version in app.js and set its date, then run python package_app.py. Commit app.js, the rebuilt Character Forge.html, and the generated version.json together. The version manifest and standalone HTML must come from the same build.

## Condition trackers

Use **Add tracker** on Condition Trackers or **Add Affliction / Injury** beside Starving on Overview. Enter a condition type, name, Duration (1–33), Days passed, and a single-line description. Checking a day fills it and earlier boxes; unchecking clears it and later boxes. Progress is shown as passed / total, for example `3 / 33`.

Tracker summaries update automatically beneath Attributes and Skills. Manual notes remain separate and start two lines tall, with vertical resizing. Trackers are included in character JSON and full backups; character locks protect them from edits and removal.

**Print all notes** prints every tracker together on one A4 page. Up to six notes retain their 3 × 3-inch size; larger sets scale down together. Notes record progress without automatically advancing days or applying penalties.
