function convertColumn(col) {
    const sampleValue = String((STATE.allData[0] || {})[col] || "").trim();
    const sampleMol = getMol(sampleValue);

    if (!sampleMol) {
        alert("This column cannot be recognized as a SMILES string or structural formula");
        return;
    }

    const looksLikeStructure =
        sampleValue.includes("M  END") ||
        sampleValue.includes("V2000") ||
        sampleValue.includes("V3000") ||
        sampleValue.includes("\n");

    if (looksLikeStructure) {
        convertStructureToSmiles(col);
    } else {
        convertSmilesToStructure(col);
    }
}

function convertSmilesToStructure(col) {
    const newCol = col + "_structure";

    STATE.allData.forEach(function (row) {
        const value = String(row[col] || "").trim();
        const mol = getMol(value);

        if (mol) {
            row[newCol] = value;
        } else {
            row[newCol] = "";
        }
    });
}

function convertStructureToSmiles(col) {
    const newCol = col + "_smiles";

    STATE.allData.forEach(function (row) {
        const mol = getMol(row[col]);

        try {
            row[newCol] = mol && mol.toSmiles ? mol.toSmiles() : "";
        } catch {
            row[newCol] = "";
        }
    });
}