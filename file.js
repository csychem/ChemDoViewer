function initFileInput() {
    const fileInput = document.getElementById("fileInput");
    const statusDiv = document.getElementById("status");
    const moleculeList = document.getElementById("moleculeList");

    fileInput.addEventListener("change", function (e) {
        const file = e.target.files[0];
        if (!file) return;

        statusDiv.innerHTML = `Loading：${file.name}`;
        moleculeList.innerHTML = "";

        STATE.allData = [];
        STATE.originalData = null;
        STATE.selectedRows.clear();
        STATE.hiddenColumns.clear();
        STATE.currentPage = 0;

        const reader = new FileReader();
        const fileName = file.name.toLowerCase();

        if (fileName.endsWith(".xlsx")) {
            reader.onload = function (evt) {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: "array" });
                const worksheet = workbook.Sheets[workbook.SheetNames[0]];

                STATE.allData = XLSX.utils.sheet_to_json(worksheet, {
                    defval: ""
                });

                detectSmilesColumn();
                renderPage();
            };

            reader.readAsArrayBuffer(file);

        } else if (fileName.endsWith(".sdf")) {
            reader.onload = function () {
                const text = reader.result;

                STATE.allData = parseSDF(text);
                STATE.smilesColumn = "Molfile";

                renderPage();
            };

            reader.readAsText(file);

        } else {
            reader.onload = function () {
                const text = reader.result;

                const parsed = Papa.parse(text.trim(), {
                    header: true,
                    skipEmptyLines: true
                });

                STATE.allData = parsed.data;

                detectSmilesColumn();
                renderPage();
            };

            reader.readAsText(file);
        }
    });
}

function parseSDF(text) {
    const records = text
        .split(/\$\$\$\$/)
        .map(block => block.trim())
        .filter(block => block.length > 0);

    const rows = [];

    records.forEach(function (record) {
        const lines = record.split(/\r?\n/);
        const molEndIndex = lines.findIndex(line => line.includes("M  END"));

        if (molEndIndex === -1) return;

        const molfile = lines.slice(0, molEndIndex + 1).join("\n");

        const row = {
            Molfile: molfile
        };

        const title = lines[0] ? lines[0].trim() : "";
        if (title) row["Title"] = title;

        let i = molEndIndex + 1;

        while (i < lines.length) {
            const line = lines[i];
            const match = line.match(/^>\s*<(.+?)>/);

            if (match) {
                const fieldName = match[1].trim();
                i++;

                const values = [];

                while (i < lines.length && lines[i].trim() !== "") {
                    values.push(lines[i]);
                    i++;
                }

                row[fieldName] = values.join("\n");
            }

            i++;
        }

        rows.push(row);
    });

    return rows;
}

function getDataToExport() {
    if (STATE.selectedRows.size > 0) {
        return Array.from(STATE.selectedRows)
            .sort((a, b) => a - b)
            .map(i => STATE.allData[i]);
    }

    return STATE.allData;
}

function saveCSV() {
    const dataToSave = getDataToExport();

    const csv = Papa.unparse(dataToSave);
    downloadTextFile(csv, "molecules.csv", "text/csv;charset=utf-8;");
}

function saveXLSX() {
    const dataToSave = getDataToExport();

    const worksheet = XLSX.utils.json_to_sheet(dataToSave);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "molecules");
    XLSX.writeFile(workbook, "molecules.xlsx");
}

function saveSDF() {
    const dataToSave = getDataToExport();

    const sdfText = dataToSave.map(function (row, index) {
        let molfile = "";

        if (row["Molfile"]) {
            molfile = row["Molfile"];
        } else {
            const mol = getMol(row[STATE.smilesColumn]);
            if (mol && mol.toMolfile) {
                molfile = mol.toMolfile();
            }
        }

        if (!molfile) return "";

        let block = molfile.trim() + "\n";

        Object.keys(row).forEach(function (key) {
            if (key === "Molfile") return;
            if (key.toLowerCase().includes("structure")) return;

            const value = row[key];

            if (value === undefined || value === null || value === "") return;

            block += `> <${key}>\n`;
            block += String(value) + "\n\n";
        });

        block += "$$$$";

        return block;
    }).filter(block => block.length > 0).join("\n");

    downloadTextFile(sdfText, "molecules.sdf", "chemical/x-mdl-sdfile;charset=utf-8;");
}

function downloadTextFile(content, fileName, mimeType) {
    const blob = new Blob([content], {
        type: mimeType
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
}