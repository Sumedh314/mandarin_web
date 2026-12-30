import { useEffect, useState } from "react";
import Inputs from "../Inputs/Inputs";
import PracticeArea from "../PracticeArea/PracticeArea";
import { getVideoIdFromLink } from "../../../utils/utils";
import InformationArea from "../Information/InformationArea/InformationArea";
import {
  getTextPinyin,
  getTranslation,
  getWordData,
} from "../../../api/routes/words";
import Video from "../Video/Video";
import ReviewFlashcardsButton from "../Flashcards/ReviewFlashcardsButton/ReviewFlashcardsButton";
import { getDueFlashcards } from "../../../api/routes/flashcards";

export interface WordData {
  text?: string;
  pinyin?: string;
  translations?: string;
  proficiency?: 0 | 1 | 2 | 3;
  timesClicked?: number;
  hskOldLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hskNewLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

function PracticePage() {
  const [text, setText] = useState("");
  const [videoId, setVideoId] = useState("");
  const [textShowing, setTextShowing] = useState(false);
  const [transcriptShowing, setTranscriptShowing] = useState(false);
  const [flashcardsShowing, setFlashcardsShowing] = useState(false);
  const [wordData, setWordData] = useState<WordData>({});
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [numCardsDue, setNumCardsDue] = useState(0);

  function handleTextSubmit(text: string) {
    setText(text);
    setTextShowing(true);
    setTranscriptShowing(false);
    setCurrentIndex(-1);
  }

  function handleLinkSubmit(link: string) {
    const newVideoId = getVideoIdFromLink(link);
    if (newVideoId) {
      setVideoId(newVideoId);
      setTranscriptShowing(true);
      setTextShowing(false);
    } else {
      alert("Invalid link");
    }
    setCurrentIndex(-1);
  }

  function updateTranslations(id: number, index: number) {
    (async () => {
      const newWordData = await getWordData(id);
      const formattedData: WordData = {};

      if (
        newWordData.hsk_old_level !== null ||
        newWordData.hsk_new_level !== null
      ) {
        formattedData.text = newWordData.text;
        formattedData.pinyin = newWordData.forms
          .map((form) => form.pinyin)
          .join("; ");
        formattedData.translations = newWordData.forms
          .map((form) => form.translations)
          .join("; ");
        formattedData.proficiency = newWordData.proficiency;
        formattedData.timesClicked = newWordData.times_clicked;
        formattedData.hskOldLevel = newWordData.hsk_old_level;
        formattedData.hskNewLevel = newWordData.hsk_new_level;
      } else {
        formattedData.text = newWordData.text;
        formattedData.pinyin = await getTextPinyin(newWordData.text);
        formattedData.translations = await getTranslation(newWordData.text);
        formattedData.proficiency = newWordData.proficiency;
        formattedData.timesClicked = newWordData.times_clicked;
      }
      setWordData(formattedData);
    })();

    if (index > currentIndex) {
      setCurrentIndex(index);
    }
  }

  function setFlashcardText()  {
    (async() => {
      setText("kjhgjkhgkjhgkjhgkjhg");
      setTextShowing(true);
    })();
    setFlashcardsShowing(true);
  }

  useEffect(() => {
    (async () => {
      const dueCards = await getDueFlashcards();
      setNumCardsDue(dueCards.length);
    })();
  }, []);

  return (
    <>
      <Inputs
        handleTextSubmit={handleTextSubmit}
        handleLinkSubmit={handleLinkSubmit}
      />
      <ReviewFlashcardsButton
        numCardsDue={numCardsDue}
        handleClick={setFlashcardText}
      />
      {transcriptShowing && <Video videoId={videoId} />}
      {textShowing ? (
        <InformationArea
          text={wordData.text}
          pinyin={wordData.pinyin}
          translations={wordData.translations}
          proficiency={wordData.proficiency}
          timesClicked={wordData.timesClicked}
          hskOldLevel={wordData.hskOldLevel}
          hskNewLevel={wordData.hskNewLevel}
        />
      ) : (
        transcriptShowing && (
          <InformationArea
            text={wordData.text}
            pinyin={wordData.pinyin}
            translations={wordData.translations}
            proficiency={wordData.proficiency}
            timesClicked={wordData.timesClicked}
            hskOldLevel={wordData.hskOldLevel}
            hskNewLevel={wordData.hskNewLevel}
          />
        )
      )}
      {transcriptShowing && videoId ? (
        <PracticeArea
          videoId={videoId}
          currentIndex={currentIndex}
          updateTranslations={updateTranslations}
          flashcardsShowing={flashcardsShowing}
        />
      ) : (
        textShowing &&
        text.trim() !== "" && (
          <PracticeArea
            text={text}
            currentIndex={currentIndex}
            updateTranslations={updateTranslations}
            flashcardsShowing={flashcardsShowing}
          />
        )
      )}
    </>
  );
}

export default PracticePage;
