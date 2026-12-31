# Foundry Character Converter

A browser-based tool for importing, editing, converting, and exporting D&D 5e NPC and monster statblocks. It is designed for creatures—not player character sheets.

## Features

- Import creature statblocks from Foundry actor JSON, 5eTools JSON, plain text, Markdown, and PDFs with extractable text.
- Edit creature names, size, type, alignment, armor class, hit points, speed, ability scores, saves, skills, resistances, immunities, senses, languages, challenge rating, and feature text.
- Add fields that are absent from the imported statblock, including resistances and immunities.
- Add and remove Traits, Features, Actions, Bonus Actions, Reactions, Legendary Actions, Lair Actions, and Regional Effects.
- Switch between 2014- and 2024-style statblock presentation, and choose a one- or two-column editor layout. Two-column flow keeps individual traits and actions together rather than splitting an entry across columns.
- Export or copy Foundry JSON, 5eTools JSON, plain text, Markdown, and Homebrewery-style Markdown.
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
- Foundry round-trips preserve the converter's original section placement and skill modifiers. Other source-specific fields and markup may still require review.
- Foundry enrichers are resolved into static text using the exported Actor and owning Item data. Supported commands include attack, damage, heal, save, check, skill, tool and vehicle checks, concentration, roll, item, lookup, language, references, and spellcasting.
- Item-linked attack and damage enrichers use the owning weapon or feature's activities, base damage, versatile damage, ability modifiers, proficiency bonus, range, target, and damage types where those values are present in the export. Explicit formulas, multiple damage parts, averages, thrown attacks, and 2014/2024 extended attack formats are also supported.
- The spellcasting enricher is converted into a static spellcasting block using exported spell Items, spellcasting ability, derived save DC and attack bonus, spell slots, innate-use frequencies, and linked Cast activity uses.
- Foundry's interactive roll dialogs, tooltips, condition application, item-use actions, and other live behavior cannot be reproduced in a static statblock. They are replaced with readable text.
- Formulas requiring unavailable data or unsupported roll syntax are left intact and listed in the import warnings so they can be reviewed.
- PDF import depends on the PDF containing selectable/extractable text and may need manual cleanup.
- The 2014/2024 selector changes statblock presentation; it does not automatically rewrite a creature's rules or mechanics from one edition to the other.

## Regression tests

The project includes dependency-free Node.js regression tests for Foundry enricher conversion. Run them with:

```bash
npm test
```

GitHub Actions runs the same tests on pushes and pull requests.

## Project files

- `index.html` — application interface, creature editing, browser Library, and import/export controls.
- `core.js` — creature data model and format conversion functions.
- `enrichers.js` — Foundry enricher and roll-data resolution, separated from the conversion code for easier maintenance.
