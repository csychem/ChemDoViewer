# ChemDo Viewer V1

A lightweight chemistry data viewer built with OpenChemLib. The application runs entirely in the browser and requires no installation, database, or server-side components.

## Features

### File Support

* TXT
* CSV
* XLSX
* SDF

### Structure Visualization

* Automatic SMILES parsing
* Chemical structure rendering using OpenChemLib
* Structure zoom view
* SVG structure download

### Search

* Text search
* Substructure search

### Filtering

* Text contains filter
* Numeric minimum filter
* Numeric maximum filter

### Sorting

* Multi-level sorting
* Ascending and descending order

### Property Calculation

Available molecular properties:

* Formula
* Molecular Weight (MW)
* HBA
* HBD
* cLogP
* cLogS
* TPSA
* Rotatable Bonds
* Stereo Centers
* Druglikeness
* Drug Score
* Toxicity Prediction

### Canonical SMILES

Generate canonical SMILES for all compounds.

### Data Editing

* Add rows
* Add columns
* Edit cell contents
* Delete rows
* Delete columns

### Export

* CSV
* XLSX
* SDF

## Usage

Open:

```text
chemdoviewer.html
```

in a modern web browser.

No installation is required.

## Project Structure

```text
chemdoviewer.html
index.html

style.css

config.js
state.js

chem.js
file.js
table.js

dialog.js
search.js
sort.js

property.js
canonical.js
convert.js

edit.js
zoom.js
```

## Dependencies

* OpenChemLib 8.7.2
* PapaParse 5.4.1
* SheetJS (xlsx) 0.18.5

All dependencies are loaded directly from public CDN sources.

## Browser Support

Tested in:

* Google Chrome
* Microsoft Edge

Modern Chromium-based browsers are recommended.

## Notes

This application is designed as a lightweight local chemistry data viewer and editor. All calculations and data processing are performed in the browser. No data is uploaded to any server.
