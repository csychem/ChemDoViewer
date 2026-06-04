function showSearchDialog() {
    const oldDialog = document.getElementById("searchDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "searchDialog";
    dialog.className = "popup-dialog";

    dialog.innerHTML = `
        <h3>Search</h3>

        <label><input type="radio" name="searchType" value="text" checked> text</label><br>
        <label><input type="radio" name="searchType" value="substructure"> substructure SMILES</label><br>
        <label><input type="radio" name="searchType" value="smarts"> smarts/SMILES</label><br>

        <br>
        <input type="text" id="searchInput" placeholder="Keyword / SMILES" style="width:260px;">
        <br><br>

        <button id="applySearch">Search</button>
        <button id="closeSearch">Close</button>
    `;

    document.body.appendChild(dialog);
    makeDialogDraggable(dialog);

    document.getElementById("applySearch").onclick = function () {
        const type = document.querySelector("input[name='searchType']:checked").value;
        const query = document.getElementById("searchInput").value.trim();

        if (!query) {
            alert("Enter search content");
            return;
        }

        applySearch(type, query);
        dialog.remove();
        renderPage();
    };

    document.getElementById("closeSearch").onclick = function () {
        dialog.remove();
    };
}

function applySearch(type, query) {
    if (!STATE.originalData) {
        STATE.originalData = STATE.allData.slice();
    }

    if (type === "text") textSearch(query);
    if (type === "substructure" || type === "smarts") substructureSearch(query);

    STATE.currentPage = 0;
    STATE.selectedRows.clear();
}

function clearSearch() {
    if (STATE.originalData) {
        STATE.allData = STATE.originalData.slice();
        STATE.originalData = null;
    }

    STATE.currentPage = 0;
    STATE.selectedRows.clear();
    renderPage();
}

function textSearch(query) {
    const q = query.toLowerCase();

    STATE.allData = STATE.originalData.filter(function (row) {
        return Object.values(row).some(function (value) {
            return String(value).toLowerCase().includes(q);
        });
    });
}

function substructureSearch(query) {
    let queryMol = null;

    try {
        queryMol = OCL.Molecule.fromSmiles(query);
        queryMol.setFragment(true);
    } catch {
        alert("Substructure SMILES parsing failed");
        return;
    }

    STATE.allData = STATE.originalData.filter(function (row) {
        const mol = getMol(row[STATE.smilesColumn]);
        if (!mol) return false;

        try {
            const searcher = new OCL.SSSearcher();
            searcher.setMolecule(mol);
            searcher.setFragment(queryMol);
            return searcher.isFragmentInMolecule();
        } catch {
            return false;
        }
    });
}

function showFilterDialog() {
    const oldDialog = document.getElementById("filterDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "filterDialog";
    dialog.className = "popup-dialog filter-dialog";

    const keys = Object.keys(STATE.allData[0] || {});
    let html = `
        <h3>Filter</h3>
        <table class="filter-table">
            <thead>
                <tr>
                    <th>Column</th>
                    <th>contain</th>
                    <th>min</th>
                    <th>max</th>
                </tr>
            </thead>
            <tbody>
    `;

    keys.forEach(function (k) {
        html += `
            <tr>
                <td>
                    <label>
                        <input type="checkbox" class="filter-use" data-col="${escapeHtml(k)}">
                        ${escapeHtml(k)}
                    </label>
                </td>
                <td><input type="text" class="filter-contain" data-col="${escapeHtml(k)}"></td>
                <td><input type="text" class="filter-min" data-col="${escapeHtml(k)}"></td>
                <td><input type="text" class="filter-max" data-col="${escapeHtml(k)}"></td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>

        <br>
        <button id="applyFilter">Filter</button>
        <button id="closeFilter">Close</button>
    `;

    dialog.innerHTML = html;
    document.body.appendChild(dialog);
    makeDialogDraggable(dialog);

    document.getElementById("applyFilter").onclick = function () {
        applyColumnFilter();
        dialog.remove();
        renderPage();
    };

    document.getElementById("closeFilter").onclick = function () {
        dialog.remove();
    };
}

function applyColumnFilter() {
    if (!STATE.originalData) {
        STATE.originalData = STATE.allData.slice();
    }

    const rules = [];

    document.querySelectorAll(".filter-use").forEach(function (cb) {
        if (!cb.checked) return;

        const col = cb.dataset.col;

        const contain = document.querySelector(`.filter-contain[data-col="${cssEscape(col)}"]`).value.trim();
        const min = document.querySelector(`.filter-min[data-col="${cssEscape(col)}"]`).value.trim();
        const max = document.querySelector(`.filter-max[data-col="${cssEscape(col)}"]`).value.trim();

        if (contain || min || max) {
            rules.push({ col, contain, min, max });
        }
    });

    if (rules.length === 0) {
        alert("Please select at least one column and enter filter criteria");
        return;
    }

    STATE.allData = STATE.originalData.filter(function (row) {
        return rules.every(function (rule) {
            const valueText = String(row[rule.col] ?? "");
            const valueNumber = Number(valueText);

            if (rule.contain && !valueText.toLowerCase().includes(rule.contain.toLowerCase())) {
                return false;
            }

            if (rule.min !== "") {
                if (isNaN(valueNumber)) return false;
                if (valueNumber < Number(rule.min)) return false;
            }

            if (rule.max !== "") {
                if (isNaN(valueNumber)) return false;
                if (valueNumber > Number(rule.max)) return false;
            }

            return true;
        });
    });

    STATE.currentPage = 0;
    STATE.selectedRows.clear();
}

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function cssEscape(text) {
    if (window.CSS && CSS.escape) return CSS.escape(text);
    return String(text).replace(/["\\]/g, "\\$&");
}

function makeDialogDraggable(dialog) {
    const header = dialog.querySelector("h3");
    if (!header) return;

    header.style.cursor = "move";
    header.style.userSelect = "none";

    header.onpointerdown = function (e) {
        const rect = dialog.getBoundingClientRect();

        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;

        dialog.style.left = rect.left + "px";
        dialog.style.top = rect.top + "px";
        dialog.style.right = "auto";
        dialog.style.bottom = "auto";

        function move(ev) {
            dialog.style.left = (ev.clientX - offsetX) + "px";
            dialog.style.top = (ev.clientY - offsetY) + "px";
        }

        function stop() {
            document.removeEventListener("pointermove", move);
            document.removeEventListener("pointerup", stop);
        }

        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", stop);

        e.preventDefault();
    };
}