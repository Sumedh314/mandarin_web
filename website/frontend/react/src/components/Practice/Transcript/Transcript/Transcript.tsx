import { Fragment } from "react";
import TranscriptLine from "../TranscriptLine/TranscriptLine";

interface TranscriptProps {
  transcript: Array<{ start: number; text: string; duration: number }>;
  segmentedText: string[][];
  filteredText: string[];
  wordIds: Record<string, number>;
  proficiencyLevels: Record<number, 0 | 1 | 2 | 3>;
  savedWordIds: number[];
  wordIndex: number;
}

function Transcript({
  transcript,
  segmentedText,
  filteredText,
  wordIds,
  proficiencyLevels,
  savedWordIds,
  wordIndex,
}: TranscriptProps) {
  return transcript.map((line, index) => {
    try {
      return (
        <Fragment key={index}>
          <TranscriptLine
            timestamp={String(line.start)}
            segmentedText={segmentedText[index]}
            filteredText={filteredText}
            wordIds={wordIds}
            proficiencyLevels={proficiencyLevels}
            savedWordIds={savedWordIds}
            wordIndex={wordIndex}
          />
          <br />
        </Fragment>
      );
    } finally {
      wordIndex += segmentedText[index].filter(
        (segment) => wordIds[segment] !== undefined,
      ).length;
    }
  });
}

export default Transcript;
