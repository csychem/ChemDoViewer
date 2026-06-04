function showSortDialog() {
    const oldDialog = document.getElementById("sortDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "sortDialog";
    dialog.className = "popup-dialog";

    const keys = getSortableColumns();

    let optionsHtml = `<option value=""> </option>`;

    keys.forEach(function (k) {
        optionsHtml += `<option value="${escapeHtml(k)}|asc">${escapeHtml(k)} ↑</option>`;
        optionsHtml += `<option value="${escapeHtml(k)}|desc">${escapeHtml(k)} ↓</option>`;
    });

    dialog.innerHTML = `
        <h3>Sort</h3>

        <label>1st</label><br>
        <select id="sort1" style="width:260px;">
            ${optionsHtml}
        </select>

        <br><br>

        <label>2nd</label><br>
        <select id="sort2" style="width:260px;">
            ${optionsHtml}
        </select>

        <br><br>

        <label>3rd</label><br>
        <select id="sort3" style="width:260px;">
            ${optionsHtml}
        </select>

        <br><br>

        <button id="applySort">Sort</button>
        <button id="closeSort">Close</button>
    `;

    document.body.appendChild(dialog);

    if (typeof makeDialogDraggable === "function") {
        makeDialogDraggable(dialog);
    }

    document.getElementById("applySort").onclick = function () {
        applySort();
        dialog.remove();
        renderPage();
    };

    document.getElementById("closeSort").onclick = function () {
        dialog.remove();
    };
}

function getSortableColumns() {
    const keys = Object.keys(STATE.allData[0] || {});

    return keys.filter(function (k) {
        const lower = k.toLowerCase();

        if (k === STATE.smilesColumn) return true;

        if (lower === "structure") return false;
        if (lower.includes("_structure")) return false;
        if (lower.includes("molfile")) return false;

        return true;
    });
}

function applySort() {
    const sortRules = [];

    ["sort1", "sort2", "sort3"].forEach(function (id) {
        const value = document.getElementById(id).value;

        if (!value) return;

        const parts = value.split("|");
        const col = parts[0];
        const dir = parts[1];

        sortRules.push({
            col: col,
            dir: dir
        });
    });

    if (sortRules.length === 0) {
        alert("Please select at least one sorting condition");
        return;
    }

    STATE.allData.sort(function (a, b) {
        for (const rule of sortRules) {
            const result = compareValues(a[rule.col], b[rule.col]);

            if (result !== 0) {
                return rule.dir === "asc" ? result : -result;
            }
        }

        return 0;
    });

    STATE.currentPage = 0;
    STATE.selectedRows.clear();
}

function compareValues(a, b) {
    const textA = String(a ?? "").trim();
    const textB = String(b ?? "").trim();

    const numA = Number(textA);
    const numB = Number(textB);

    const isNumA = textA !== "" && !isNaN(numA);
    const isNumB = textB !== "" && !isNaN(numB);

    if (isNumA && isNumB) {
        return numA - numB;
    }

    return textA.localeCompare(textB, undefined, {
        numeric: true,
        sensitivity: "base"
    });
}