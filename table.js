function renderPage() {
    const statusDiv = document.getElementById("status");
    const moleculeList = document.getElementById("moleculeList");

    moleculeList.innerHTML = "";

	
	if (!STATE.allData.length) {
    statusDiv.innerHTML = "no result";

    const btnDiv = document.createElement("div");
    btnDiv.className = "button-area";

    const searchBtn = document.createElement("button");
    searchBtn.innerText = "Search";
    searchBtn.onclick = showSearchDialog;

    const clearSearchBtn = document.createElement("button");
    clearSearchBtn.innerText = "Clear";
    clearSearchBtn.onclick = clearSearch;

    btnDiv.appendChild(searchBtn);
    btnDiv.appendChild(clearSearchBtn);

    moleculeList.appendChild(btnDiv);
    return;
}

    const pageSize = CONFIG.PAGE_SIZE;
    const start = STATE.currentPage * pageSize;
    const end = Math.min(start + pageSize, STATE.allData.length);

    const table = document.createElement("table");
    table.className = "mol-table";

    const keys = Object.keys(STATE.allData[0]);
    const visibleKeys = keys.filter(k =>
        k !== STATE.smilesColumn && !STATE.hiddenColumns.has(k)
    );

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headerRow.innerHTML = `
        <th>#</th>
        <th>Index</th>
        <th>Structure</th>
    `;

    visibleKeys.forEach(function (k) {
        const th = document.createElement("th");
        th.innerText = k;

        th.oncontextmenu = function (e) {
            e.preventDefault();

            if (confirm("Delete column？")) {
                STATE.allData.forEach(row => delete row[k]);
                STATE.hiddenColumns.delete(k);
                renderPage();
            }
        };

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    let success = 0;

    for (let i = start; i < end; i++) {
        const row = STATE.allData[i];
        const tr = document.createElement("tr");

        const tdCheck = document.createElement("td");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = STATE.selectedRows.has(i);

        checkbox.onchange = function () {
            if (checkbox.checked) STATE.selectedRows.add(i);
            else STATE.selectedRows.delete(i);
        };

        tdCheck.appendChild(checkbox);
        tr.appendChild(tdCheck);

        const tdIndex = document.createElement("td");
        tdIndex.innerText = i + 1;
        tr.appendChild(tdIndex);

        const tdMol = document.createElement("td");
        const mol = getMol(row[STATE.smilesColumn]);

        if (mol) {
            tdMol.innerHTML = mol.toSVG(
                CONFIG.STRUCT_WIDTH,
                CONFIG.STRUCT_HEIGHT
            );
            success++;
        } else {
            tdMol.innerText = "Failed to parse";
        }

        tr.appendChild(tdMol);

        visibleKeys.forEach(function (k) {
            const td = document.createElement("td");

            if (k.toLowerCase().includes("structure")) {
                const mol = getMol(row[k]);
                if (mol) {
                    td.innerHTML = mol.toSVG(
                        CONFIG.STRUCT_WIDTH,
                        CONFIG.STRUCT_HEIGHT
                    );
                } else {
                    td.innerText = "";
                }
            } else {
				td.innerText = row[k];

				if (STATE.editMode) {
					td.contentEditable = true;
					td.onblur = function () {
						row[k] = td.innerText;
					};
				}
            }

            td.oncontextmenu = function (e) {
                e.preventDefault();

                if (confirm("Delete row？")) {
                    row[k] = "";
                    renderPage();
                }
            };

            tr.appendChild(td);
        });

        tr.oncontextmenu = function (e) {
            e.preventDefault();

            if (confirm("Delete row？")) {
                STATE.allData.splice(i, 1);
                rebuildSelectedRowsAfterDelete(i);
                renderPage();
            }
        };

        tbody.appendChild(tr);
    }

    table.appendChild(tbody);
    moleculeList.appendChild(table);

    renderButtons(start, end);

    statusDiv.innerHTML = `${success} results | page ${STATE.currentPage + 1} | total ${STATE.allData.length} rows`;
    statusDiv.innerHTML = `<button id="settingBtn">⚙ Display</button><button id="structureFromBtn">⬡ From</button><button id="sortBtn">Sort</button><button id="addRowBtn">Add row</button><button id="addColumnBtn">Add column</button><button id="editBtn">Edit</button><button id="saveEditBtn">Save</button><button id="convertBtn">convert</button> Done: ${success} results | Page ${STATE.currentPage + 1} | total ${STATE.allData.length} rows`;
    bindTopButtons();
    enableMolZoom();
}

function renderButtons(start, end) {
    const moleculeList = document.getElementById("moleculeList");
    const pageSize = CONFIG.PAGE_SIZE;

    const btnDiv = document.createElement("div");
    btnDiv.className = "button-area";

    const prevBtn = document.createElement("button");
    prevBtn.innerText = `<<${pageSize}`;
    prevBtn.disabled = STATE.currentPage === 0;
    prevBtn.onclick = function () {
        STATE.currentPage--;
        renderPage();
    };

    const nextBtn = document.createElement("button");
    nextBtn.innerText = `${pageSize}>>`;
    nextBtn.disabled = end >= STATE.allData.length;
    nextBtn.onclick = function () {
        STATE.currentPage++;
        renderPage();
    };
    const searchBtn = document.createElement("button");
    searchBtn.innerText = "Search";
    searchBtn.onclick = showSearchDialog;
    const clearSearchBtn = document.createElement("button");
    clearSearchBtn.innerText = "Return";
    clearSearchBtn.onclick = clearSearch;
    const calcBtn = document.createElement("button");
    calcBtn.innerText = "Calculate";
    calcBtn.onclick = showCalculateDialog;
	
	const canonicalBtn = document.createElement("button");
	canonicalBtn.innerText = "Canonical";
	canonicalBtn.onclick = addCanonicalSmiles;
	
	const filterBtn = document.createElement("button");
	filterBtn.innerText = "Filter";
	filterBtn.onclick = showFilterDialog;	

	
    const selectAllBtn = document.createElement("button");
    selectAllBtn.innerText = "Select All";
    selectAllBtn.onclick = function () {
        for (let i = start; i < end; i++) {
            STATE.selectedRows.add(i);
        }
        renderPage();
    };

    const invertBtn = document.createElement("button");
    invertBtn.innerText = "Invert";
    invertBtn.onclick = function () {
        for (let i = start; i < end; i++) {
            if (STATE.selectedRows.has(i)) STATE.selectedRows.delete(i);
            else STATE.selectedRows.add(i);
        }
        renderPage();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerText = "Delete";
    deleteBtn.onclick = function () {
        if (STATE.selectedRows.size === 0) {
            alert("Select data");
            return;
        }

        if (!confirm("Delete data？")) return;

        STATE.allData = STATE.allData.filter((row, index) =>
            !STATE.selectedRows.has(index)
        );

        STATE.selectedRows.clear();

        if (
            STATE.currentPage * pageSize >= STATE.allData.length &&
            STATE.currentPage > 0
        ) {
            STATE.currentPage--;
        }

        renderPage();
    };

	const saveCsvBtn = document.createElement("button");
	saveCsvBtn.innerText = "⬇CSV";
	saveCsvBtn.onclick = saveCSV;

	const saveXlsxBtn = document.createElement("button");
	saveXlsxBtn.innerText = "⬇XLSX";
	saveXlsxBtn.onclick = saveXLSX;

	const saveSdfBtn = document.createElement("button");
	saveSdfBtn.innerText = "⬇SDF";
	saveSdfBtn.onclick = saveSDF;

    btnDiv.appendChild(prevBtn);
    btnDiv.appendChild(nextBtn);
    btnDiv.appendChild(searchBtn);
    btnDiv.appendChild(clearSearchBtn);
    btnDiv.appendChild(calcBtn);
	btnDiv.appendChild(canonicalBtn);
	btnDiv.appendChild(filterBtn);
    btnDiv.appendChild(selectAllBtn);
    btnDiv.appendChild(invertBtn);
    btnDiv.appendChild(deleteBtn);
	btnDiv.appendChild(saveCsvBtn);
	btnDiv.appendChild(saveXlsxBtn);
	btnDiv.appendChild(saveSdfBtn);
    moleculeList.appendChild(btnDiv);
}

function rebuildSelectedRowsAfterDelete(deletedIndex) {
    const newSet = new Set();

    STATE.selectedRows.forEach(function (i) {
        if (i < deletedIndex) newSet.add(i);
        if (i > deletedIndex) newSet.add(i - 1);
    });

    STATE.selectedRows = newSet;
}

