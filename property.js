function showCalculateDialog() {
    const oldDialog = document.getElementById("calculateDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "calculateDialog";
    dialog.className = "popup-dialog";

    dialog.innerHTML = `
        <h3>Calculate</h3>

        <b>Properties</b><br>
        <label><input type="checkbox" class="calc-item" value="formula"> Formula</label><br>
        <label><input type="checkbox" class="calc-item" value="mw"> MW</label><br>
        <label><input type="checkbox" class="calc-item" value="hba"> HBA</label><br>
        <label><input type="checkbox" class="calc-item" value="hbd"> HBD</label><br>
        <label><input type="checkbox" class="calc-item" value="logp"> cLogP</label><br>
        <label><input type="checkbox" class="calc-item" value="logs"> cLogS</label><br>
        <label><input type="checkbox" class="calc-item" value="tpsa"> TPSA</label><br>
        <label><input type="checkbox" class="calc-item" value="rotb"> RotB</label><br>
        <label><input type="checkbox" class="calc-item" value="stereo"> StereoCenters</label><br>

        <hr>

        <b>Druglikeness</b><br>
        <label><input type="checkbox" class="calc-item" value="druglikeness"> Druglikeness</label><br>
        <label><input type="checkbox" class="calc-item" value="drugscore"> DrugScore</label><br>

        <hr>

        <b>Tox</b><br>
        <label><input type="checkbox" class="calc-item" value="mutagenic"> Mutagenic</label><br>
        <label><input type="checkbox" class="calc-item" value="tumorigenic"> Tumorigenic</label><br>
        <label><input type="checkbox" class="calc-item" value="irritant"> Irritant</label><br>
        <label><input type="checkbox" class="calc-item" value="reproductive"> Reproductive</label><br>

        <hr>

        <b>Rules</b><br>
        <label><input type="checkbox" class="calc-item" value="lipinski"> Lipinski</label><br>
        <label><input type="checkbox" class="calc-item" value="veber"> Veber</label><br>

        <br>
        <button id="applyCalculate">Calculate</button>
        <button id="closeCalculate">Close</button>
    `;

    document.body.appendChild(dialog);
    makeDialogDraggable(dialog);

    document.getElementById("applyCalculate").onclick = async function () {
        const selected = Array.from(document.querySelectorAll(".calc-item:checked"))
            .map(cb => cb.value);

        dialog.remove();

        const waitBox = showWaitBox("Calculating, do not close this window...");

        await sleep(50);
        await calculateProperties(selected);

        waitBox.remove();
        renderPage();
        alert("Calculation completed, results added to table");
    };

    document.getElementById("closeCalculate").onclick = function () {
        dialog.remove();
    };
}

function showWaitBox(text) {
    const waitBox = document.createElement("div");
    waitBox.id = "calcWaitBox";
    waitBox.className = "popup-dialog";
    waitBox.innerText = text;
    document.body.appendChild(waitBox);
    return waitBox;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function calculateProperties(selected) {
    const drugPredictor = new OCL.DruglikenessPredictor();
    const toxPredictor = new OCL.ToxicityPredictor();

    for (let i = 0; i < STATE.allData.length; i++) {
        const row = STATE.allData[i];
        const mol = getMol(row[STATE.smilesColumn]);

        if (!mol) continue;

        let props = null;
        try {
            props = new OCL.MoleculeProperties(mol);
        } catch {}

        const mw = getMolWeight(mol);
        const formula = getFormula(mol);

        if (selected.includes("formula")) row["Formula"] = formula;
        if (selected.includes("mw")) row["MW"] = roundValue(mw);

        if (props) {
            if (selected.includes("hba")) row["HBA"] = props.acceptorCount;
            if (selected.includes("hbd")) row["HBD"] = props.donorCount;
            if (selected.includes("logp")) row["cLogP"] = roundValue(props.logP);
            if (selected.includes("logs")) row["cLogS"] = roundValue(props.logS);
            if (selected.includes("tpsa")) row["TPSA"] = roundValue(props.polarSurfaceArea);
            if (selected.includes("rotb")) row["RotB"] = props.rotatableBondCount;
            if (selected.includes("stereo")) row["StereoCenters"] = props.stereoCenterCount;
        }

        let druglikeness = null;

        try {
            druglikeness = drugPredictor.assessDruglikeness(mol);
            if (selected.includes("druglikeness")) {
                row["Druglikeness"] = roundValue(druglikeness);
            }
        } catch {
            if (selected.includes("druglikeness")) row["Druglikeness"] = "";
        }

        const toxRisks = [];

        try {
            const risk = toxPredictor.assessRisk(mol, OCL.ToxicityPredictor.TYPE_MUTAGENIC);
            toxRisks.push(risk);
            if (selected.includes("mutagenic")) row["Tox_Mutagenic"] = riskToText(risk);
        } catch {}

        try {
            const risk = toxPredictor.assessRisk(mol, OCL.ToxicityPredictor.TYPE_TUMORIGENIC);
            toxRisks.push(risk);
            if (selected.includes("tumorigenic")) row["Tox_Tumorigenic"] = riskToText(risk);
        } catch {}

        try {
            const risk = toxPredictor.assessRisk(mol, OCL.ToxicityPredictor.TYPE_IRRITANT);
            toxRisks.push(risk);
            if (selected.includes("irritant")) row["Tox_Irritant"] = riskToText(risk);
        } catch {}

        try {
            const risk = toxPredictor.assessRisk(mol, OCL.ToxicityPredictor.TYPE_REPRODUCTIVE_EFFECTIVE);
            toxRisks.push(risk);
            if (selected.includes("reproductive")) row["Tox_Reproductive"] = riskToText(risk);
        } catch {}

        if (selected.includes("drugscore")) {
            try {
                const logP = props ? props.logP : 0;
                const logS = props ? props.logS : 0;
                const dl = druglikeness === null ? 0 : druglikeness;

                row["DrugScore"] = roundValue(
                    OCL.DrugScoreCalculator.calculate(logP, logS, mw, dl, toxRisks)
                );
            } catch {
                row["DrugScore"] = "";
            }
        }

        if (selected.includes("lipinski")) {
            row["Lipinski"] = lipinskiResult(row);
        }

        if (selected.includes("veber")) {
            row["Veber"] = veberResult(row);
        }

        if (i % 50 === 0) {
            await sleep(1);
        }
    }
}

function getFormula(mol) {
    try {
        const mf = mol.getMolecularFormula();

        if (typeof mf === "string") return mf;
        if (mf && mf.formula) return mf.formula;
        if (mf && mf.molecularFormula) return mf.molecularFormula;
        if (mf && mf.toString) return mf.toString();
    } catch {}

    return "";
}

function getMolWeight(mol) {
    try {
        if (mol.getMolecularWeight) return mol.getMolecularWeight();
    } catch {}

    try {
        const mf = mol.getMolecularFormula();

        if (typeof mf === "number") return mf;
        if (mf && mf.relativeWeight) return mf.relativeWeight;
        if (mf && mf.absoluteWeight) return mf.absoluteWeight;
    } catch {}

    return 0;
}

function lipinskiResult(row) {
    const mw = Number(row["MW"]);
    const logp = Number(row["cLogP"]);
    const hba = Number(row["HBA"]);
    const hbd = Number(row["HBD"]);

    if (mw <= 500 && logp <= 5 && hba <= 10 && hbd <= 5) {
        return "Pass";
    }

    return "Fail";
}

function veberResult(row) {
    const tpsa = Number(row["TPSA"]);
    const rotb = Number(row["RotB"]);

    if (tpsa <= 140 && rotb <= 10) {
        return "Pass";
    }

    return "Fail";
}

function roundValue(v) {
    if (v === null || v === undefined || isNaN(v)) return "";
    return Math.round(Number(v) * 1000) / 1000;
}

function riskToText(risk) {
    if (risk === OCL.ToxicityPredictor.RISK_HIGH) return "High";
    if (risk === OCL.ToxicityPredictor.RISK_LOW) return "Low";
    if (risk === OCL.ToxicityPredictor.RISK_NO) return "No";
    if (risk === OCL.ToxicityPredictor.RISK_UNKNOWN) return "Unknown";
    return risk;
}