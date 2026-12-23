import { getHskLevels } from "../../api/routes.js";
import {
    state,
    practiceArea,
    locationMarker
} from "../../document-areas.js";

/**
 * Moves the location marker to show the user's farthest point in the text
 */
export function updateLocationMarker() {
    locationMarker.style.visibility = 'visible';
    if (state.transcriptShowing) {
        for (const snippet of practiceArea.getElementsByTagName('span')) {
            for (const word of snippet.children) {
                if (word.hasAttribute('data-index')) {
                    if (state.lastIndex == -1) {
                        word.before(locationMarker);
                        return;
                    }
                    if (word.dataset.index == state.lastIndex) {
                        word.after(locationMarker);
                        return;
                    }
                }
            }
        }
    }
    else {
        for (const word of practiceArea.getElementsByTagName('span')) {
            if (state.lastIndex == -1) {
                word.before(locationMarker);
                return;
            }
            if (word.hasAttribute('data-index')) {
                if (word.dataset.index == state.lastIndex) {
                    word.after(locationMarker);
                    return;
                }
            }
        }
    }
}

/**
 * Updates the colors of the words on the screen based on the proficiency levels of each word.
 * 
 * @param {object} proficiencyLevels Proficiency levels of each word ID
 */
export function updateWordColors(proficiencyLevels) {
    // console.log(proficiencyLevels)
    const segmentedWords = practiceArea.getElementsByTagName('span');
    
    for (const word of segmentedWords) {
        if (word.dataset.id in proficiencyLevels) {
            word.dataset.proficiency = proficiencyLevels[word.dataset.id];
        }
    }
}

/**
 * Updates the words that should be underlined based on if the user saved the word or not
 * 
 * @param {string} wordToUpdate Word to update underlines for
 */
export function updateWordUnderlines(wordToUpdate) {
    const segmentedWords = practiceArea.getElementsByTagName('span');

    for (const word of segmentedWords) {
        if (word.dataset.word == wordToUpdate) {
            word.classList.toggle('saved-word');
        }
    }
}

/**
 * Updates the table with percent of HSK words user knows
 */
export async function updateHskLevels() {
    const hskPercentages = await getHskLevels();

    console.log(hskPercentages);

    for (const standard of ['old', 'new']) {
        for (const level of ['1', '2', '3', '4', '5', '6', '7']) {
            for (const block of ['learning', 'mastered', 'total']) {
                const elementId = `${standard}-hsk-${level}-${block}-percent`;
                const element = document.getElementById(elementId);

                if (element) {
                    console.log(`Updating ${elementId} with ${hskPercentages[standard][level][block]}`);
                    element.textContent = Math.round(hskPercentages[standard][level][block] * 100) / 100 + '%';
                }
            }
        }
    }
}