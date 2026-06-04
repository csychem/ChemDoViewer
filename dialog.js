function bindTopButtons() {
    const settingBtn = document.getElementById("settingBtn");
    if (settingBtn) settingBtn.onclick = showSettingDialog;

    const convertBtn = document.getElementById("convertBtn");
    if (convertBtn) convertBtn.onclick = showConvertDialog;
}

function showSettingDialog() {
    const oldDialog = document.getElementById("settingDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "settingDialog";
    dialog.className = "popup-dialog";

    const keys = Object.keys(STATE.allData[0] || {});
    let html = `<h3>Display</h3>`;

    keys.forEach(function (k) {
        const checked = STATE.hiddenColumns.has(k) ? "" : "checked";
        html += `
            <label>
                <input type="checkbox" class="col-toggle" value="${k}" ${checked}>
                ${k}
            </label><br>
        `;
    });

    html += `
        <br>
        <button id="applySetting">OK</button>
        <button id="closeSetting">Close</button>
    `;

    dialog.innerHTML = html;
    document.body.appendChild(dialog);

    document.getElementById("applySetting").onclick = function () {
        STATE.hiddenColumns.clear();

        document.querySelectorAll(".col-toggle").forEach(function (cb) {
            if (!cb.checked) STATE.hiddenColumns.add(cb.value);
        });

        dialog.remove();
        renderPage();
    };

    document.getElementById("closeSetting").onclick = function () {
        dialog.remove();
    };
}

function showConvertDialog() {
    const oldDialog = document.getElementById("convertDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "convertDialog";
    dialog.className = "popup-dialog";

    const keys = Object.keys(STATE.allData[0] || {});
    let html = `<h3> strucuture<>SMILES </h3>`;

    keys.forEach(function (k, index) {
        html += `
            <label>
                <input type="radio" name="convertColumn" value="${k}" ${index === 0 ? "checked" : ""}>
                ${k}
            </label><br>
        `;
    });

    html += `
        <br>
        <button id="applyConvert">Convert</button>
        <button id="closeConvert">Close</button>
    `;

    dialog.innerHTML = html;
    document.body.appendChild(dialog);

    document.getElementById("applyConvert").onclick = function () {
        const checked = document.querySelector("input[name='convertColumn']:checked");
        if (!checked) return;

        convertColumn(checked.value);
        dialog.remove();
        renderPage();
    };

    document.getElementById("closeConvert").onclick = function () {
        dialog.remove();
    };
}

function bindTopButtons() {

    const settingBtn = document.getElementById("settingBtn");
    if (settingBtn) {
        settingBtn.onclick = showSettingDialog;
    }
	
	const structureFromBtn = document.getElementById("structureFromBtn");
	if (structureFromBtn) structureFromBtn.onclick = showStructureFromDialog;	

    const sortBtn = document.getElementById("sortBtn");
    if (sortBtn) {
        sortBtn.onclick = showSortDialog;
    }

    const convertBtn = document.getElementById("convertBtn");
    if (convertBtn) {
        convertBtn.onclick = showConvertDialog;
    }

	const addRowBtn = document.getElementById("addRowBtn");
	if (addRowBtn) addRowBtn.onclick = addRowBelowHeader;

	const addColumnBtn = document.getElementById("addColumnBtn");
	if (addColumnBtn) addColumnBtn.onclick = addColumnAfterStructure;

	const editBtn = document.getElementById("editBtn");
	if (editBtn) editBtn.onclick = enableEditMode;

	const saveEditBtn = document.getElementById("saveEditBtn");
	if (saveEditBtn) saveEditBtn.onclick = saveEditMode;	
	
	
	
}