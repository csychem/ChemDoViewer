function addCanonicalSmiles() {
    STATE.allData.forEach(function (row) {
        const mol = getMol(row[STATE.smilesColumn]);

        if (!mol) {
            row["Canonical SMILES"] = "";
            return;
        }

        try {
            if (mol.toSmiles) {
                row["Canonical SMILES"] = mol.toSmiles();
            } else {
                row["Canonical SMILES"] = "";
            }
        } catch {
            row["Canonical SMILES"] = "";
        }
    });

    renderPage();
}