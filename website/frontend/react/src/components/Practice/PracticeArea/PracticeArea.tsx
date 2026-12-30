import { useEffect, useState } from "react";
import { filterText } from "../../../utils/utils";
import { getTranscript } from "../../../api/routes/videos";
import PracticeSegment from "../PracticeSegment/PracticeSegment";
import Transcript from "../Transcript/Transcript/Transcript";
import {
  addWords,
  getSavedWordIds,
  getWordIds,
  getWordProficiencyLevels,
  segmentText,
  updateWordProficiencyLevels,
} from "../../../api/routes/words";
import styles from "./PracticeArea.module.css";
import { WordLookupContext } from "../WordLookupContext";
import Ratings from "../Flashcards/Ratings/Ratings";

export interface PracticeData {
  segmentedText: string[] | string[][];
  filteredText: string[];
  wordIds: Record<string, number>;
  proficiencyLevels: Record<number, 0 | 1 | 2 | 3>;
  savedWordIds: number[];
}

interface PracticeAreaProps {
  text?: string;
  videoId?: string;
  currentIndex: number;
  updateTranslations: (id: number, index: number) => void;
  flashcardsShowing: boolean;
}

function PracticeArea({
  text,
  videoId,
  currentIndex,
  updateTranslations,
  flashcardsShowing,
}: PracticeAreaProps) {
  const [practiceData, setPracticeData] = useState<PracticeData>({
    segmentedText: [],
    filteredText: [],
    wordIds: {},
    proficiencyLevels: {},
    savedWordIds: [],
  });
  const [transcript, setTranscript] = useState<
    Array<{ start: number; text: string; duration: number }>
  >([]);

  async function handleWordSelect(id: number, index: number) {
    const previousWordIds =
      index > currentIndex
        ? practiceData.filteredText
            .slice(currentIndex + 1, index)
            .map((word) => practiceData.wordIds[word])
        : [];

    const newProficiencyLevels = await updateWordProficiencyLevels(
      previousWordIds,
      id,
    );

    const newPracticeData = { ...practiceData };
    for (const id of Object.keys(newProficiencyLevels)) {
      const wordId = Number(id);
      newPracticeData.proficiencyLevels[wordId] = newProficiencyLevels[wordId];
    }
    console.log(newPracticeData);

    setPracticeData(newPracticeData);
    updateTranslations(id, index);
  }

  useEffect(() => {
    const newPracticeData: PracticeData = {
      segmentedText: [],
      filteredText: [],
      wordIds: {},
      proficiencyLevels: {},
      savedWordIds: [],
    };

    (async () => {
      if (text) {
        newPracticeData.segmentedText = await segmentText(text);

        newPracticeData.filteredText = filterText(
          newPracticeData.segmentedText as string[],
        );
      } else if (videoId) {
        const newTranscript = await getTranscript(videoId);

        const allText = newTranscript.map((line) => line.text);
        newPracticeData.segmentedText = await segmentText(allText);

        newPracticeData.filteredText = filterText(
          newPracticeData.segmentedText.flat(),
        );
        setTranscript(newTranscript);
      }

      await addWords(newPracticeData.filteredText);

      newPracticeData.wordIds = await getWordIds(newPracticeData.filteredText);

      newPracticeData.proficiencyLevels = await getWordProficiencyLevels(
        Object.values(newPracticeData.wordIds),
      );

      newPracticeData.savedWordIds = await getSavedWordIds(
        Object.values(newPracticeData.wordIds),
      );

      setPracticeData(newPracticeData);
    })();
  }, [text, videoId]);

  return (
    <WordLookupContext value={handleWordSelect}>
      <div id={styles.practiceArea}>
        <div id={styles.textArea}>
          {text && !flashcardsShowing ? (
            <PracticeSegment
              practiceData={{
                ...practiceData,
                segmentedText: practiceData.segmentedText as string[],
              }}
              wordIndex={0}
              locationMarkerIndex={currentIndex}
            />
          ) : (
            transcript.length > 0 ?
            Array.isArray(practiceData.segmentedText) &&
            practiceData.segmentedText.length === transcript.length && (
              <Transcript
                key={0}
                transcript={transcript}
                practiceData={{
                  ...practiceData,
                  segmentedText: practiceData.segmentedText as string[][],
                }}
                wordIndex={0}
                locationMarkerIndex={currentIndex}
              />
            ) : flashcardsShowing && (
              <>
                <PracticeSegment
                  practiceData={{
                    ...practiceData,
                    segmentedText: practiceData.segmentedText as string[],
                  }}
                  wordIndex={0}
                  locationMarkerIndex={currentIndex}
                />
                <Ratings reviewTimes={[1, 2, 3, 4]}/>
              </>
            )
          )}
        </div>
      </div>
    </WordLookupContext>
  );
}

export default PracticeArea;
