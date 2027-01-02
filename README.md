# Foundry Character Converter

A browser-based tool for importing, editing, converting, and exporting D&D 5e NPC and monster statblocks. It is designed for creatures—not player character sheets.

## Features

- Import creature statblocks from Foundry actor JSON, 5eTools JSON, plain text, Markdown, Homebrewery, and PDFs with extractable text. Pasting into the start area, the Paste text dialog, or the page imports immediately; Undo restores the prior creature.
- Edit creature names, size, type, alignment, armor class, hit points, speed, ability scores, saves, skills, resistances, immunities, senses, languages, challenge rating, and feature text.
- Add fields that are absent from the imported statblock, including resistances and immunities.
- Add and remove Traits, Features, Actions, Bonus Actions, Reactions, Legendary Actions, Lair Actions, and Regional Effects.
- Switch between 2014- and 2024-style statblock presentation, and choose a one- or two-column editor layout. Two-column flow keeps individual traits and actions together rather than splitting an entry across columns.
- Export or copy Foundry JSON, 5eTools JSON, plain text, Markdown, and Homebrewery-style Markdown. Foundry export uses official dnd5e monster-feature documents for matching features and official Items compendium documents for matching weapons, armor, and shields. The larger compendium datasets load only when Foundry export is requested. It preserves original rules wording while replacing only the exact phrases represented by roll enrichers, and separates saving-throw damage from attack damage.
- Print a statblock or use the browser's print dialog to save it as a PDF.
- Keep creatures in a browser-based Library, with undo for editing actions.
- Import files by selecting them or dragging and dropping them into the page.

## Supported formats

| Format | Import | Export |
| --- | :---: | :---: |
| Foundry VTT actor JSON | Yes | Yes |
| 5eTools creature JSON | Yes | Yes |
| Plain text statblocks | Yes | Yes |
| Markdown / Homebrewery-style statblocks | Yes | Yes |
| PDF with readable, extractable text | Yes | — |
| PDF (print/save from the statblock view) | — | Yes |

### PDF notes

PDF import extracts text from the document. It does not perform OCR, so scanned or image-only PDFs are not supported. PDF text order and formatting can vary by source; review the imported statblock after conversion.

PDF export uses the browser's print dialog. Choose **Save as PDF** in the print destination to create a PDF file.

## Using the converter

1. Open the converter in a modern browser.
2. Import a creature file, drop a statblock onto the page, or paste statblock text.
3. Review and edit the creature. Use **Add** to add features or missing fields.
4. Choose the 2014 or 2024 statblock style.
5. Open **Export** to download or copy a supported format, or choose **Print or save PDF**.

You can also choose **Start blank** to create a creature manually, or **Try a sample** to load the example creature.

## Creature Library and browser storage

The Library is stored locally in your browser using local storage. It is not a cloud-synced account or shared database. Creatures saved in the Library remain in that browser profile unless its site data is cleared.

If you need to keep a creature outside the browser, export it to a file.

## Running the project

This is a static web application made from `index.html`, `core.js`, and `enrichers.js`. It uses JavaScript modules and loads PDF.js from a CDN for PDF text extraction.

You can run it using a static web server or host it with a static-site service such as GitHub Pages. When running locally, serve the files over HTTP rather than opening `index.html` directly as a `file://` URL, since browsers may restrict JavaScript module loading.

## Notes and limitations

- The converter focuses on NPCs and monsters; player character sheet conversion is outside its scope.
- Foundry round-trips preserve the converter's original section placement, legendary-action introduction, gear, initiative, structured senses, and skill modifiers. Wrapped or unclassified imported text is retained and shown in the warning list for review. Inline 2024-style initiative and ability-score rows are supported, including when they share a line with Speed or AC.
- Foundry enrichers are resolved into static text using the exported Actor and owning Item data. Supported commands include attack, award, damage, heal, save, check, skill, tool and vehicle checks, concentration, roll, item, lookup, language, references, and spellcasting. Foundry export uses interactive activity-linked enrichers for common recognizable mechanics. Foundry exports include a clickable XP award enricher for the creature's challenge rating; it only awards XP when the DM activates it. Currency awards are never guessed. Unusual or ambiguous prose remains editable rather than receiving a guessed activity.
- Matched monster-feature templates supply official icons, document defaults, and compatible activity configuration. Matched weapons, armor, and shields are copied from the official Items compendium with new embedded IDs and compendium-source references. Weapon properties such as thrown and versatile are preserved; a second same-type damage formula is assigned to versatile damage when the official weapon supports that property, rather than being added to the normal damage roll. Armor identified in the Armor Class parenthetical is embedded and equipped, allowing Foundry to calculate AC from the actual armor. Recognized passive bonuses are converted into transferable dnd5e Active Effects on the feature item. The deterministic rules cover AC ability modifiers, flat AC bonuses, saving-throw bonuses, ability-check bonuses, and melee/ranged weapon or spell attack bonuses. Unarmored Defense receives a conditional native AC formula that applies only when the creature is wearing no armor and wielding no shield; the actor retains standard unarmored and armored calculations, rather than baking the statblock's calculated AC into its base. Other conditional wording (for example, bonuses that apply only while near an ally or against a particular effect) is deliberately left as description text rather than made always active. Existing Active Effects on matched compendium templates are preserved and receive fresh embedded IDs. No LLM or open-ended description interpretation is used. The converter always replaces template descriptions with enriched text from the imported creature and uses creature-specific parsed mechanics rather than sample DCs or damage from the template. Only matching activity types are used as structural starting points. Generated attack activities preserve the recognized attack bonus, range, target, and all parsed damage components. Damage gated behind a separate saving throw is placed on a separate save activity instead of being applied automatically by the attack. Save activities use half damage on success only when the statblock explicitly says successful saves take half damage. Exact roll-linked phrases are replaced without deleting intervening rules text. The selected 2014/2024 edition is passed to extended attack, damage, and check enrichers. Existing activity-linked enrichers can use an item's base and versatile damage, ability modifiers, proficiency bonus, range, target, and damage types. Recognized attack bonuses, skill bonuses, and passive Perception are recalculated when relevant ability scores or CR change. Complex multi-part damage, thrown attacks, and unusual activity wording should be reviewed in Foundry.
- Spellcasting export creates a passive-trait Spellcasting feature containing the creature's spellcasting rules, with no spell Items or Cast activities attached to that feature. Individual spells are added directly to the actor's Spells tab and copied from complete official dnd5e 6.1.x compendium source documents, with new embedded Item IDs and compendium-source references. A GitHub Actions job refreshes both the spell UUID index and full spell document data from the official dnd5e 6.1.x system source on pushes and pull requests. Spells not present in that compendium remain in the export without a source link so they can be identified and corrected during testing. The spellcasting enricher uses spellcasting ability, derived save DC and attack bonus, spell slots, and daily/at-will frequencies, whether or not the feature is labeled innate. Foundry export reports spell names that have no official compendium match.
- Foundry's interactive roll dialogs, tooltips, condition application, item-use actions, and other live behavior cannot be reproduced in a static statblock. They are replaced with readable text.
- Formulas requiring unavailable data or unsupported roll syntax are left intact for manual review. Unclassified imported lines are retained, highlighted in the editor, and included in the warning list.
- PDF import depends on the PDF containing selectable/extractable text and may need manual cleanup.
- The 2014/2024 selector changes statblock presentation; it does not automatically rewrite a creature's rules or mechanics from one edition to the other.

## Regression tests

The project includes Node.js regression tests for format conversion and Foundry enrichers, representative 2014/2024/PDF-copy text fixtures, text export/re-import round-trip checks, inline one-row ability tables, attack/save damage separation, initiative conversion, and Playwright browser tests for paste, editing, Undo, Library synchronization, lazy compendium loading, and mobile popover placement. The 2014/2024/PDF fixtures exercise representative layouts; they are not verbatim D&D Beyond clipboard captures. Run them with:

```bash
npm test
```

GitHub Actions installs Playwright and Chromium, then runs the same tests on pushes and pull requests.

## Project files

- `index.html` — application interface, creature editing, browser Library, and import/export controls.
- `core.js` — creature data model and format conversion functions.
- `spell-uuids.js` — generated mapping of official dnd5e spell names to compendium UUIDs.
- `spell-data.js` — generated full official spell documents used as templates for embedded actor Items.
- `monster-feature-data.js` — generated official dnd5e monster-feature documents used as optional templates for matching creature features.
- `item-data.js` — generated official dnd5e weapon and armor/shield documents used as templates for matching equipment.
- `scripts/generate-spell-uuids.mjs` — refreshes the spell UUID mapping and complete spell document data from the official dnd5e 6.1.x source.
- `scripts/generate-monster-feature-data.mjs` — refreshes complete monster-feature documents from the official dnd5e 6.1.x source.
- `scripts/generate-item-data.mjs` — refreshes official weapon and armor/shield documents from the dnd5e 6.1.x Items source.
- `enrichers.js` — Foundry enricher and roll-data resolution, separated from the conversion code for easier maintenance.
