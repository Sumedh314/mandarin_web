import { getWordsForHskLevel } from "../api/routes.js";
import { dictionaryTable, hskLevelSelect, hskStandardSelect } from "../document-areas.js";

document.getElementById('account').textContent = localStorage.getItem('username');

async function updateDictionaryTable() {
    while (dictionaryTable.rows.length > 1) {
        dictionaryTable.deleteRow(1);
    }

    // Read the selected HSK standard and level to determine which words to display.
    const hskStandard = hskStandardSelect.value;
    const hskLevel = hskLevelSelect.value;
    const data = await getWordsForHskLevel(hskStandard, hskLevel);

    for (const word of data) {

        // One row is needed per translation so each translation can be shown separately.
        const rowSpan = word.translations.length;
        const rows = Array.from({ length: rowSpan }, () => document.createElement('tr'));

        for (const row of rows) {
            // Add a dataset to each row for styling purposes.
            row.dataset.proficiency = word.proficiency[0] ?? 0;
        }

        // The word itself spans every row associated with that word.
        const wordElement = document.createElement('td');
        wordElement.rowSpan = rowSpan;
        wordElement.textContent = word.text;
        rows[0].appendChild(wordElement);

        const columns = ['pinyin', 'translations', 'times_clicked', 'saved', 'proficiency'];

        // These values belong to the word, rather than an individual translation.
        const singleValueColumns = new Set(['times_clicked', 'saved', 'proficiency']);
        const defaults = {'times_clicked': 0, 'saved': false, 'proficiency': 0};

        for (const column of columns) {

            // Normalize scalar values into an array matching the number of translation rows.
            const values = Array.isArray(word[column]) ? word[column] : Array(rowSpan).fill(word[column]);

            if (singleValueColumns.has(column)) {

                // Place word-level values once and span them across all translation rows.
                const cell = document.createElement('td');
                cell.rowSpan = rowSpan;
                cell.textContent = values[0] ?? defaults[column];
                rows[0].appendChild(cell);
                continue;
            }

            // Group consecutive matching translation-level values into one cell.
            for (let i = 0; i < rowSpan;) {
                let span = 1;
                while (i + span < rowSpan && Object.is(values[i + span], values[i])) {
                    span++;
                }

                const cell = document.createElement('td');
                cell.rowSpan = span;
                cell.textContent = values[i] ?? defaults[column];
                rows[i].appendChild(cell);
                i += span;
            }
        }

        // Append all rows for this word to the dictionary table.
        for (const row of rows) {
            dictionaryTable.appendChild(row);
        }
    }
}

hskStandardSelect.addEventListener('change', updateDictionaryTable);
hskLevelSelect.addEventListener('change', updateDictionaryTable);

await updateDictionaryTable();