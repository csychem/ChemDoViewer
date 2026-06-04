function canDraw(value) {
    try {
        OCL.Molecule.fromSmiles(String(value || "").trim());
        return true;
    } catch {
        return false;
    }
}

function getMol(value) {
    const text = String(value || "").trim();
    if (!text) return null;

    try {
        return OCL.Molecule.fromSmiles(text);
    } catch {}

    try {
        if (OCL.Molecule.fromMolfile) return OCL.Molecule.fromMolfile(text);
    } catch {}

    try {
        if (OCL.Molecule.fromIDCode) return OCL.Molecule.fromIDCode(text);
    } catch {}

    return null;
}

function detectSmilesColumn() {
    if (!STATE.allData.length) return;

    const keys = Object.keys(STATE.allData[0]);

    if (keys.length === 1 && keys[0] === "field1") {
        STATE.allData = STATE.allData.map(row => ({
            SMILES: row["field1"]
        }));
        STATE.smilesColumn = "SMILES";
        return;
    }

    const firstKey = keys[0];
    const secondKey = keys[1];

    if (canDraw(STATE.allData[0][firstKey])) {
        STATE.smilesColumn = firstKey;
    } else if (secondKey && canDraw(STATE.allData[0][secondKey])) {
        STATE.smilesColumn = secondKey;
    } else {
        STATE.smilesColumn = firstKey;
    }
}