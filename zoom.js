function enableMolZoom() {
    const moleculeList = document.getElementById("moleculeList");
    if (!moleculeList) return;

    moleculeList.onclick = function (e) {
        const svg = e.target.closest("svg");
        if (!svg || !moleculeList.contains(svg)) return;

        const tr = svg.closest("tr");
        if (!tr) return;

        const indexCell = tr.children[1];
        const indexNumber = indexCell ? indexCell.innerText.trim() : "unknown";

        showMolZoom(svg, indexNumber);
    };
}

function showMolZoom(svg, indexNumber) {
    const oldOverlay = document.getElementById("molZoomOverlay");
    if (oldOverlay) oldOverlay.remove();

    const svgText = svg.outerHTML;

    const overlay = document.createElement("div");
    overlay.id = "molZoomOverlay";

    overlay.innerHTML = `
        <div id="molZoomBox">
            <div id="molZoomImage">${svgText}</div>
            <div id="molZoomButtons">
                <button id="downloadMolSvg">Download</button>
                <button id="closeMolZoom">Close</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("downloadMolSvg").onclick = function () {
        downloadMolSvg(svgText, indexNumber);
    };

    document.getElementById("closeMolZoom").onclick = function () {
        overlay.remove();
    };

    overlay.onclick = function (e) {
        if (e.target === overlay) {
            overlay.remove();
        }
    };
}

function downloadMolSvg(svgText, indexNumber) {
    const blob = new Blob([svgText], {
        type: "image/svg+xml;charset=utf-8"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ChemDo_" + indexNumber + ".svg";
    link.click();
}