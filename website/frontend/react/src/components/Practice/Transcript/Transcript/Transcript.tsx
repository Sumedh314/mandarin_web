import { Fragment } from "react";
import TranscriptLine from "../TranscriptLine/TranscriptLine";
import type { PracticeData } from "../../PracticeArea/PracticeArea";

type PracticeTranscriptData = Omit<PracticeData, "segmentedText"> & {
  segmentedText: string[][];
};

interface TranscriptProps {
  transcript: Array<{ start: number; text: string; duration: number }>;
  practiceData: PracticeTranscriptData;
  wordIndex: number;
}

function Transcript({ transcript, practiceData, wordIndex }: TranscriptProps) {
  return transcript.map((line, index) => {
    const transcriptLinePracticeData = {
      ...practiceData,
      segmentedText: practiceData.segmentedText[index],
    };
    try {
      return (
        <Fragment key={index}>
          <TranscriptLine
            timestamp={String(line.start)}
            practiceData={transcriptLinePracticeData}
            wordIndex={wordIndex}
          />
          <br />
        </Fragment>
      );
    } finally {
      wordIndex += transcriptLinePracticeData.segmentedText.filter(
        (segment) => transcriptLinePracticeData.wordIds[segment] !== undefined,
      ).length;
    }
  });
}

export default Transcript;
