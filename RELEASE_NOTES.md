# Character Forge v1.5.0 — 2026-12-04

## Changes

- Added **Settings → Portraits → Portrait upload resolution**, with **256 × 256 (Standard)** and **512 × 512 (Higher detail)** options. The default remains 256; the selection is remembered in this browser.
- New portrait uploads use the chosen PNG resolution with the same center crop and high-quality image smoothing. Upload guidance and processing status show the selected size. Each upload keeps the size chosen when it starts, even if Settings changes while the image is decoding.
- Existing portraits retain their saved pixels until replaced. Higher-resolution portraits use the same screen and print layout and are preserved through character JSON, full backups and reloads. Character locks still protect portrait replacement.
- Updated Help, README, database documentation and automated portrait checks. Shared database schema 5 and Core catalog 2026.12.04.4 are unchanged.

## Try higher-detail portraits

Choose **512 × 512** in Settings, then open **Personal → Replace image** and upload the original image. Switching the setting alone does not resize an existing portrait or recover detail discarded in a previous 256-pixel upload. Higher-resolution PNGs generally increase character and backup storage.

## Download and update

Download **Character.Forge.html**. Export a full backup, close Forge, and replace the old HTML in the same folder. Reopen it in the same browser to retain saved characters and libraries.

Validation: **70 test files passed**, including both portrait resolutions, crop coordinates, input limits, remembered settings, upload guards, stable layouts and export/backup preservation. The standalone HTML checksum is recorded in **version.json**; **database-schema.json** describes the shared Library format.
