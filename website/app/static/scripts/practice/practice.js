import { addFlashcard, addWords, deleteFlashcard, getTranscript, getUserVideoData, getVideoLastIndex, getWordIds, getWordTimesClicked, incrementWordTimesClicked, toggleWordSaved, updateVideoCompleted, updateVideoLastIndex, updateVideoLastReviewed, updateWordProficiencyLevels, wordInHsk } from "../api/routes.js";
import { videoButton, linkEntry, state, practiceArea, textButton, textEntry, reviewFlashcardsButton, ratingSelectionArea, practiceAreaContainer, showPracticeAndTranslationsArea, videoTitle, locationMarker, continueWatchingList, continueWatchingContainer, hideContinueWatchingArea } from "../document-areas.js";
import { checkIfWordSaved, selectRating, showNextCard, showNumDueCards, toggleWordSavedAndUI } from "./flashcards.js";
import { addDoneButton, printText, printTranscript } from "./render-text/practice-area.js";
import { printTextDefinitions, printWordDefinitions } from "./render-text/translations.js";
import { updateLocationMarker, updateWordColors, updateWordUnderlines } from "./render-text/update-progress.js";
import { formatWordsToUpdate, getVideoIdFromLink } from "../utils.js";
import { embedVideo, findTimestamp, pauseIfPlayOtherwise, removeVideo, showVideo, toggleVideo } from "./video/modifying-video.js";
import { videoReady } from "./video/video-states.js";

/**
 * Handles the click event on a word in the practice area.
 * 
 * @param {MouseEvent} event The place where the user clicked
 */
async function handleWordClick(event) {
    console.log('clicked');

    // If the user highlighted something, print its information if the word is in
    // the database, otherwise print just its translations and pinyin
    const text = window.getSelection().toString();
    if (text != '') {
        console.log('highlighted');
        if (state.transcriptShowing) {
            // state.videoPlayer.seekTo(Number(event.target.parentNode.dataset.timestamp), true);
            pauseIfPlayOtherwise(true);
        }

        // Check if word is in the database
        if (await wordInHsk(text)) {
            await addWords([text]);
            const [wordId] = Object.values(await getWordIds([text]));
            console.log('wordId: ', wordId);
            await printWordDefinitions(wordId, text);
        }
        else {
            await printTextDefinitions(text);
        }
    }

    // If the user clicked a word
    else if (event.target.hasAttribute('data-word') || event.target.hasAttribute('data-action')) {
        console.log('clicked word');
        const doneButtonClicked = event.target.hasAttribute('data-action') && event.target.dataset.action == 'final-word';

        const wordId = event.target.dataset.id;
        const wordText = event.target.dataset.word;
        const currentIndex = parseInt(event.target.dataset.index, 10);
        
        if (state.transcriptShowing) {
            state.videoPlayer.seekTo(Number(event.target.parentNode.dataset.timestamp), true);
            pauseIfPlayOtherwise(state.clickedWord != wordText || state.clickedWord == wordText && state.videoPlayer.getPlayerState() === YT.PlayerState.PLAYING);
        }
        
        if (state.lastIndex != currentIndex && state.clickedWord != wordText) {
            const wordElements = practiceArea.getElementsByTagName('span');
            const wordsToUpdate = formatWordsToUpdate(wordElements, state.lastIndex, currentIndex);
            const proficiencyLevels = await updateWordProficiencyLevels(wordsToUpdate.previousWords, doneButtonClicked ? null : wordsToUpdate.currentWord);
            updateWordColors(proficiencyLevels);
        }
        
        if (state.lastIndex < currentIndex) {
            state.lastIndex = currentIndex;
        }
        
        if (state.transcriptShowing) {
            await updateVideoLastIndex(state.videoId, state.lastIndex);
        }

        if (doneButtonClicked) {
            state.lastIndex--;
            if (state.transcriptShowing) {
                await updateVideoCompleted(state.videoId, true);
            }
        }
        updateLocationMarker();

        state.clickedWord = wordText;
        state.clickedWordElement = event.target;
        
        if (!doneButtonClicked) {
            console.log('printing definitions', wordId, wordText);
            const timesClicked = await incrementWordTimesClicked(wordId);
            await printWordDefinitions(wordId, wordText);

            if (timesClicked == 5 && !await checkIfWordSaved(wordId)) {
                await toggleWordSavedAndUI(wordId);
            }
            console.log('done printing');
        }
    }

    // If the user clicked a timestamp, move the video to that timestamp
    else if (event.target.classList.contains('timestamp')) {
        state.videoPlayer.seekTo(Number(event.target.parentNode.dataset.timestamp), true);
    }

    // Toggle video if the user clicked in the transcript area but not on a word
    else if (state.transcriptShowing) {
        pauseIfPlayOtherwise(state.videoPlayer.getPlayerState() === YT.PlayerState.PLAYING || text != '');
    }
}

/**
 * Runs when a key is pressed
 * 
 * @param {Event} event Key that was pressed
 */
async function handleKeyPress(event) {

    // Make sure user isn't trying to type somewhere
    if (document.activeElement.tagName == 'input') {
        return;
    }

    // Make sure video is ready and transcript is showing
    if (videoReady() && state.transcriptShowing) {
        const currentTime = state.videoPlayer.getCurrentTime();
        const currentTimestamp = findTimestamp(currentTime);
        const indexOfCurrentTimestamp = state.timestampElements.indexOf(currentTimestamp);

        const timeChangeKeys = [' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'j', 'l'];

        // Make sure key pressed is within one of the keys that should adjust the video
        if (timeChangeKeys.includes(event.key)) {
            event.preventDefault();

            let newTime = 0;
            switch (event.key) {

                // Toggle video if spacebar is pressed
                case ' ':
                    toggleVideo();
                    break;

                // Move video back and forth 5 seconds if left or right arrow keys are pressed
                case 'ArrowLeft':
                    newTime = currentTime - 5;
                    break;
                case 'ArrowRight':
                    newTime = currentTime + 5;
                    break;

                // Move video back and forth 10 seconds if j or l are pressed
                case 'j':
                    newTime = currentTime - 10;
                    break;
                case 'l':
                    newTime = currentTime + 10;
                    break;

                // Move to previous or next timestamp if user clicked up or down arrow
                case 'ArrowUp':
                    newTime = Number(state.timestampElements[indexOfCurrentTimestamp - 1].dataset.timestamp);
                    break;
                case 'ArrowDown':
                    newTime = Number(state.timestampElements[indexOfCurrentTimestamp + 1].dataset.timestamp);
                    break;
                
                default:
                    break;
            }

            state.videoPlayer.seekTo(newTime);
        }
    }

    // Toggle word save if user presses the letter s
    if (event.key === 's') {
        console.log(state.clickedWord);
        if (state.clickedWord == '') {
            return
        }

        const wordId = state.clickedWordElement.dataset.id;

        await toggleWordSavedAndUI(wordId);
    }
}

/**
 * Embeds video, loads transcript, and prints the transcript with clickable words. Scrolls video to place user left off.
 */
export async function loadVideoAndTranscript() {
    practiceAreaContainer.style.textAlign = 'left';
    videoTitle.textContent = '';
    practiceArea.textContent = '';
    showVideo();
    showPracticeAndTranslationsArea();
    hideContinueWatchingArea();
    
    // Embed video
    const link = document.getElementById('link-entry').value;
    const videoId = getVideoIdFromLink(link);
    embedVideo(videoId);
    state.videoId = videoId;
    
    const transcript = await getTranscript(videoId);;
    state.lastIndex = await getVideoLastIndex(videoId);
    if (transcript.length != 0) {
        await printTranscript(transcript);
        await updateVideoLastReviewed(state.videoId);
        state.transcriptShowing = true;
        updateLocationMarker();

        console.log(Number(locationMarker.parentElement.dataset.timestamp));
        
        while (!videoReady()) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        state.videoPlayer.seekTo(Number(locationMarker.parentElement.dataset.timestamp), true);
    }
    else {
        await printText('No transcript found');
    }
}

/**
 * Segments and prints text pasted in by the user
 */
async function printUserText() {
    practiceAreaContainer.style.textAlign = 'left';
    
    removeVideo();
    showPracticeAndTranslationsArea();
    
    const text = document.getElementById('text-entry').value;

    const wordIndex = await printText(text, true, true);
    addDoneButton(wordIndex);
    
    state.transcriptShowing = false;
    state.lastIndex = -1;
    updateLocationMarker();
}

document.getElementById('account').textContent = localStorage.getItem('username');
showNumDueCards();

for (const video of await getUserVideoData(false)) {
    const thumbnail = document.createElement('img');
    thumbnail.classList.add('video-thumbnail');
    thumbnail.src = `https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`;
    thumbnail.alt = 'Video Thumbnail';
    thumbnail.dataset.id = video.video_id;

    const title = document.createElement('p');
    title.classList.add('video-title');
    title.textContent = video.title;
    thumbnail.dataset.title = video.title;

    const videoLink = document.createElement('div');
    videoLink.classList.add('video-link');
    videoLink.dataset.id = video.video_id;
    videoLink.appendChild(thumbnail);
    videoLink.appendChild(title);
    continueWatchingList.appendChild(videoLink);
}

// YouTube Iframe stuff
var tag = document.createElement('script');
tag.src = 'https://youtube.com/iframe_api';
var firstTagScript = document.getElementsByTagName('script')[0]
firstTagScript.parentNode.insertBefore(tag, firstTagScript);

textButton.addEventListener('click', printUserText);
textEntry.addEventListener('keypress', event => event.key === 'Enter' && printUserText(event));

videoButton.addEventListener('click', loadVideoAndTranscript);
linkEntry.addEventListener('keypress', event => event.key === 'Enter' && loadVideoAndTranscript(event));

continueWatchingList.addEventListener('click', event => {
    linkEntry.value = `https://youtube.com/watch?v=${event.target.dataset.id}` || null;
    videoButton.click();
});

reviewFlashcardsButton.addEventListener('click', showNextCard);

practiceArea.addEventListener('click', handleWordClick);

ratingSelectionArea.addEventListener('click', selectRating);

window.addEventListener('keydown', handleKeyPress);