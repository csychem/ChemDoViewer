function addRowBelowHeader() {
    if (!STATE.allData.length) return;

    const keys = Object.keys(STATE.allData[0]);
    const newRow = {};

    keys.forEach(function (k) {
        newRow[k] = "";
    });

    STATE.allData.unshift(newRow);
    STATE.currentPage = 0;
    renderPage();
}

function addColumnAfterStructure() {
    if (!STATE.allData.length) return;

    let colName = prompt("Column name:", "New Column");
    if (!colName) return;

    colName = colName.trim();
    if (!colName) return;

    const existingKeys = Object.keys(STATE.allData[0]);
    if (existingKeys.includes(colName)) {
        alert("Column already exists");
        return;
    }

    STATE.allData = STATE.allData.map(function (row) {
        const newRow = {};

        newRow[STATE.smilesColumn] = row[STATE.smilesColumn] || "";
        newRow[colName] = "";

        Object.keys(row).forEach(function (k) {
            if (k !== STATE.smilesColumn) {
                newRow[k] = row[k];
            }
        });

        return newRow;
    });

    renderPage();
}

function enableEditMode() {
    STATE.editMode = true;
    renderPage();
}

function saveEditMode() {
    STATE.editMode = false;
    renderPage();
    alert("Edits saved");
}