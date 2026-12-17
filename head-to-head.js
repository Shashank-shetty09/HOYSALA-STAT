import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const bowlerSelect = document.getElementById("bowlerSelect");
const dismissalContent = document.getElementById("dismissalContent");

function displayName(id) {
    return id
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());
}

// Load all bowlers
async function loadBowlers() {

    try {

        const snapshot = await getDocs(
            collection(db, "bowlers")
        );

        bowlerSelect.innerHTML =
            '<option value="">Select Bowler</option>';

        snapshot.forEach(doc => {

            const data = doc.data();

            const option = document.createElement("option");

            option.value = doc.id;
            option.textContent = data.name || displayName(doc.id);

            bowlerSelect.appendChild(option);

        });

        if (snapshot.empty) {
            bowlerSelect.innerHTML =
                '<option value="">No bowlers found</option>';
        }

        dismissalContent.textContent =
            "Select a bowler to view dismissal records.";

    } catch (error) {

        console.error(error);

        dismissalContent.textContent =
            "Unable to load bowlers. Please try again.";

    }
}

// Load dismissed batters for selected bowler
async function loadDismissals(bowlerId) {

    dismissalContent.textContent = "Loading records...";

    try {

        const snapshot = await getDocs(
            collection(
                db,
                "bowlers",
                bowlerId,
                "dismissed_batters"
            )
        );

        let records = [];

        snapshot.forEach(doc => {

            const data = doc.data();

            const count = Number(data.dismissals);

            if (Number.isFinite(count) && count > 0) {

                records.push({
                    batter: doc.id,
                    dismissals: count
                });

            }

        });

        records.sort((a, b) =>
            b.dismissals - a.dismissals
        );

        if (records.length === 0) {

            dismissalContent.textContent =
                "No dismissal records found for this bowler.";

            return;

        }

        const table = document.createElement("table");
        table.className = "h2h-table";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["BATTER", "DISMISSALS"].forEach(title => {
            const th = document.createElement("th");
            th.textContent = title;
            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");

        records.forEach(record => {

            const row = document.createElement("tr");

            const batterCell = document.createElement("td");
            batterCell.textContent = displayName(record.batter);

            const countCell = document.createElement("td");
            countCell.textContent = record.dismissals;
            countCell.className = "h2h-count";

            row.appendChild(batterCell);
            row.appendChild(countCell);

            tbody.appendChild(row);

        });

        table.appendChild(tbody);

        dismissalContent.replaceChildren(table);

    } catch (error) {

        console.error(error);

        dismissalContent.textContent =
            "Unable to load dismissal records.";

    }

}

// Bowler selection event
bowlerSelect.addEventListener("change", () => {

    if (bowlerSelect.value) {
        loadDismissals(bowlerSelect.value);
    } else {
        dismissalContent.textContent =
            "Select a bowler to view dismissal records.";
    }

});

// Start
loadBowlers();
