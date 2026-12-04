# Character Forge v1.4.0 — 2026-12-04

## Changes

- Added Library Afflictions and Injuries, with hidden Physical/Mental/Spiritual and Blunt/Cut/Fire categories, locked Core entries, and Add from Library on Overview and Condition Trackers. The supplied catalogs include 63 Afflictions and 65 Injuries.
- Added a remembered Settings toggle to roll each entry’s Duration formula once when adding it. With rolling off, choose the number of days in Forge’s inline form; no browser prompt is required.
- Extended Injury and Affliction trackers to 39 days, including duration formulas, progress boxes, saving, backup restoration and printed notes. Existing trackers retain their saved duration.
- Applied supported numeric Injury and Affliction effects to skills, attributes, thresholds, armor and Initiative without overwriting saved base values. Red asterisks beside skill percentages and weapon Load values explain conditional restrictions. Completing or removing a tracker ends its effects.
- Kept Cut Internal Bleeding (Agility −30%) separate from Blunt Internal Bleeding (Combat −20%). Soldier’s Heart reduces Damage output only. Both Fire Partial Blindness variants retain their supplied name and display their original duration in Library choices. Repeated Fire Martyr’s Mercy is consolidated; its NONE duration resolves without an active Injury tracker.
- Updated Help, Settings guidance, README and the shared database contract. Database schema 5 migrates schemas 1–4 while preserving saved payloads; older apps reject the new schema before writes. Core catalog version: 2026.12.04.4.

AP costs and limits, triggered Peril, daily effects, conditional rolls and Fortune costs remain tracker instructions, not automatic fight actions.

## Download and update

Download **Character.Forge.html**. Export a full backup, close Forge, and replace the old HTML in the same folder. Reopen Forge in the same browser to retain its local characters and libraries. New Core entries import once; existing populated entries, custom libraries and later deliberate edits or removals are preserved.

Validation: **70 test files passed**, including 39-day progress, expiry, restoration and print checks. The standalone HTML checksum is recorded in **version.json**. **database-schema.json** documents the shared Library format for future GM Companion compatibility.
