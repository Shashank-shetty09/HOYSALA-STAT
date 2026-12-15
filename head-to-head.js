
import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const viewSelect = document.getElementById("viewSelect");
const bowlerSelect = document.getElementById("bowlerSelect");
const selectionLabel = document.getElementById("selectionLabel");
const dismissalContent = document.getElementById("dismissalContent");

let allRecords = [];
let bowlers = [];
let batters = [];

function displayName(id) {
    return id
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());
}

// Fetch all dismissal records
async function loadAllRecords() {

    dismissalContent.textContent = "Loading records...";

    try {

        const bowlerSnapshot = await getDocs(
            collection(db, "bowlers")
        );

        allRecords = [];
        bowlers = [];
        const batterSet = new Set();

        const requests = bowlerSnapshot.docs.map(async bowlerDoc => {

            const bowlerId = bowlerDoc.id;
            const bowlerName =
                bowlerDoc.data().name || displayName(bowlerId);

            bowlers.push({
                id: bowlerId,
                name: bowlerName
            });

            const batterSnapshot = await getDocs(
                collection(
                    db,
                    "bowlers",
                    bowlerId,
                    "dismissed_batters"
                )
            );

            batterSnapshot.forEach(batterDoc => {

                const count = Number(batterDoc.data().dismissals);

                if (Number.isFinite(count) && count > 0) {

                    const batterId = batterDoc.id;

                    batterSet.add(batterId);

                    allRecords.push({
                        bowlerId,
                        bowlerName,
                        batterId,
                        batterName: displayName(batterId),
                        dismissals: count
                    });

                }

            });

        });

        await Promise.all(requests);

        bowlers.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

        batters = [...batterSet]
            .map(id => ({
                id,
                name: displayName(id)
            }))
            .sort((a, b) => a.name.localeCompare(b.name));

        updateView();

    } catch (error) {

        console.error("Firestore error:", error);

        dismissalContent.textContent =
            "Unable to load records. Please try again.";

    }

}

// Update dropdown according to selected view
function updateView() {

    const mode = viewSelect.value;

    bowlerSelect.innerHTML =
        '<option value="">Select</option>';

    const items = mode === "bowler" ? bowlers : batters;

    selectionLabel.innerHTML =
        mode === "bowler"
            ? "<b>Select Bowler</b>"
            : "<b>Select Batter</b>";

    items.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.name;

        bowlerSelect.appendChild(option);

    });

    dismissalContent.textContent =
        mode === "bowler"
            ? "Select a bowler to see the batters dismissed by them."
            : "Select a batter to see the bowlers who dismissed them.";

}

// Display selected records
function showRecords(selectedId) {

    const mode = viewSelect.value;

    let records = [];

    if (mode === "bowler") {

        records = allRecords
            .filter(r => r.bowlerId === selectedId)
            .map(r => ({
                name: r.batterName,
                count: r.dismissals
            }));

    } else {

        records = allRecords
            .filter(r => r.batterId === selectedId)
            .map(r => ({
                name: r.bowlerName,
                count: r.dismissals
            }));

    }

    records.sort((a, b) => b.count - a.count);

    if (records.length === 0) {

        dismissalContent.textContent = "No records found.";

        return;

    }

    const table = document.createElement("table");
    table.className = "h2h-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const firstHeading =
        mode === "bowler" ? "BATTER" : "BOWLER";

    [firstHeading, "DISMISSALS"].forEach(title => {

        const th = document.createElement("th");
        th.textContent = title;
        headerRow.appendChild(th);

    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    records.forEach(record => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = record.name;

        const countCell = document.createElement("td");
        countCell.textContent = record.count;
        countCell.className = "h2h-count";

        row.appendChild(nameCell);
        row.appendChild(countCell);

        tbody.appendChild(row);

    });

    table.appendChild(tbody);

    dismissalContent.replaceChildren(table);

}

// Events
viewSelect.addEventListener("change", updateView);

bowlerSelect.addEventListener("change", () => {

    if (bowlerSelect.value) {
        showRecords(bowlerSelect.value);
    } else {
        dismissalContent.textContent = "Select an option.";
    }

});

// Start
loadAllRecords();