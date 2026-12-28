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
} from "../../../api/routes/words";
import styles from "./PracticeArea.module.css";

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
}

function PracticeArea({ text, videoId }: PracticeAreaProps) {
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

  useEffect(() => {
    const newPracticeData: PracticeData = {
      segmentedText: [],
      filteredText: [],
      wordIds: {},
      proficiencyLevels: {},
      savedWordIds: [],
    };

    if (text) {
      (async () => {
        const newSegmentedText = await segmentText(text);
        newPracticeData.segmentedText = newSegmentedText;

        const newFilteredText = filterText(newSegmentedText as string[]);
        newPracticeData.filteredText = newFilteredText;

        await addWords(newFilteredText);

        const newWordIds = await getWordIds(newFilteredText);
        newPracticeData.wordIds = newWordIds;

        const newProficiencyLevels = await getWordProficiencyLevels(
          Object.values(newWordIds),
        );
        newPracticeData.proficiencyLevels = newProficiencyLevels;

        const newSavedwordIds = await getSavedWordIds(
          Object.values(newWordIds),
        );
        newPracticeData.savedWordIds = newSavedwordIds;

        setPracticeData(newPracticeData);
      })();
    } else if (videoId) {
      (async () => {
        const newTranscript = await getTranscript(videoId);

        const allText = newTranscript.map((line) => line.text);
        const allSegmentedText = await segmentText(allText);
        newPracticeData.segmentedText = allSegmentedText;

        const allFilteredText = filterText(allSegmentedText.flat());
        newPracticeData.filteredText = allFilteredText;

        await addWords(allFilteredText);

        const allWords = Array.from(new Set(allFilteredText));
        const newWordIds = await getWordIds(allWords);
        newPracticeData.wordIds = newWordIds;

        const newProficiencyLevels = await getWordProficiencyLevels(
          Object.values(newWordIds),
        );
        newPracticeData.proficiencyLevels = newProficiencyLevels;

        const newSavedWordIds = await getSavedWordIds(
          Object.values(newWordIds),
        );
        newPracticeData.savedWordIds = newSavedWordIds;

        setTranscript(newTranscript);

        setPracticeData(newPracticeData);
      })();
    }
  }, [text, videoId]);

  return (
    <div id={styles.practiceArea}>
      <div id={styles.textArea}>
        {text ? (
          <PracticeSegment
            practiceData={{
              ...practiceData,
              segmentedText: practiceData.segmentedText as string[],
            }}
            wordIndex={0}
          />
        ) : (
          <Transcript
            key={0}
            transcript={transcript}
            practiceData={{
              ...practiceData,
              segmentedText: practiceData.segmentedText as string[][],
            }}
            wordIndex={0}
          />
        )}
      </div>
    </div>
  );
}

export default PracticeArea;
