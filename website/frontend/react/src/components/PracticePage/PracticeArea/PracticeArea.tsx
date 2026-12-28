import { useEffect, useState } from "react";
import styles from "./PracticeArea.module.css";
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

interface PracticeAreaProps {
  text?: string;
  videoId?: string;
}

function PracticeArea({ text, videoId }: PracticeAreaProps) {
  const [segmentedText, setSegmentedText] = useState<
    Array<string> | Array<Array<string>>
  >([]);
  const [filteredText, setFilteredText] = useState<Array<string>>([]);
  const [wordIds, setWordIds] = useState<Record<string, number>>({});
  const [proficiencyLevels, setProficiencyLevels] = useState<
    Record<number, 0 | 1 | 2 | 3>
  >({});
  const [savedWordIds, setSavedWordIds] = useState<Array<number>>([]);
  const [transcript, setTranscript] = useState<
    Array<{ start: number; text: string; duration: number }>
  >([]);

  useEffect(() => {
    if (text) {
      (async () => {
        const newSegmentedText = await segmentText(text);
        setSegmentedText(newSegmentedText);

        const newFilteredText = filterText(newSegmentedText as string[]);
        setFilteredText(newFilteredText);

        await addWords(newFilteredText);

        const newWordIds = await getWordIds(newFilteredText);
        setWordIds(newWordIds);

        const newProficiencyLevels = await getWordProficiencyLevels(
          Object.values(newWordIds),
        );
        setProficiencyLevels(newProficiencyLevels);

        const newSavedwordIds = await getSavedWordIds(
          Object.values(newWordIds),
        );
        setSavedWordIds(newSavedwordIds);
      })();
    } else if (videoId) {
      (async () => {
        const newTranscript = await getTranscript(videoId);
        
        const allText = newTranscript.map((line) => line.text);
        const allSegmentedText = await segmentText(allText);
        setSegmentedText(allSegmentedText);
        
        const allFilteredText = filterText(allSegmentedText.flat());
        setFilteredText(allFilteredText);

        await addWords(allFilteredText);

        const allWords = Array.from(new Set(allFilteredText));
        const newWordIds = await getWordIds(allWords);
        setWordIds(newWordIds);

        const newProficiencyLevels = await getWordProficiencyLevels(
          Object.values(newWordIds),
        );
        setProficiencyLevels(newProficiencyLevels);
        
        const newSavedWordIds = await getSavedWordIds(Object.values(newWordIds));
        setSavedWordIds(newSavedWordIds);
        console.log("askdfj;alskdfjal;sdkfj");
        setTranscript(newTranscript);
      })();
    }
  }, [text, videoId]);

  return (
    <div id={styles.practiceArea}>
      <div id={styles.textArea}>
        {text ? (
          <PracticeSegment
            segmentedText={segmentedText as string[]}
            filteredText={filteredText}
            wordIds={wordIds}
            savedWordIds={savedWordIds}
            proficiencyLevels={proficiencyLevels}
            wordIndex={0}
          />
        ) : (
          <Transcript
            key={0}
            transcript={transcript}
            segmentedText={segmentedText as string[][]}
            filteredText={filteredText}
            wordIds={wordIds}
            savedWordIds={savedWordIds}
            proficiencyLevels={proficiencyLevels}
            wordIndex={0}
          />
        )}
      </div>
    </div>
  );
}

export default PracticeArea;