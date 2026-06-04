function showStructureFromDialog() {
    const oldDialog = document.getElementById("structureFromDialog");
    if (oldDialog) oldDialog.remove();

    const dialog = document.createElement("div");
    dialog.id = "structureFromDialog";
    dialog.className = "popup-dialog";

    const keys = Object.keys(STATE.allData[0] || {});

    let html = `<h3>Structure From</h3>`;

    keys.forEach(function (k, index) {
        html += `
            <label>
                <input type="radio" name="structureFromColumn" value="${k}" ${k === STATE.smilesColumn ? "checked" : ""}>
                ${k}
            </label><br>
        `;
    });

    html += `
        <br>
        <button id="applyStructureFrom">Generate</button>
        <button id="closeStructureFrom">Close</button>
    `;

    dialog.innerHTML = html;
    document.body.appendChild(dialog);

    if (typeof makeDialogDraggable === "function") {
        makeDialogDraggable(dialog);
    }

    document.getElementById("applyStructureFrom").onclick = function () {
        const checked = document.querySelector("input[name='structureFromColumn']:checked");
        if (!checked) return;

        STATE.smilesColumn = checked.value;
        dialog.remove();
        renderPage();
    };

    document.getElementById("closeStructureFrom").onclick = function () {
        dialog.remove();
    };
}