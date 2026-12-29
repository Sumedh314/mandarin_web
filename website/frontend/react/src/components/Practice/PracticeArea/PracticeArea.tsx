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
  currentIndex: number;
}

function PracticeArea({ text, videoId, currentIndex }: PracticeAreaProps) {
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
    <div id={styles.practiceArea}>
      <div id={styles.textArea}>
        {text ? (
          <PracticeSegment
            practiceData={{
              ...practiceData,
              segmentedText: practiceData.segmentedText as string[],
            }}
            wordIndex={0}
            locationMarkerIndex={currentIndex}
          />
        ) : (
          transcript.length > 0 &&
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
          )
        )}
      </div>
    </div>
  );
}

export default PracticeArea;
