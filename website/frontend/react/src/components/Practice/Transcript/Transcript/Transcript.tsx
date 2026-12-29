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
  locationMarkerIndex: number;
}

function Transcript({
  transcript,
  practiceData,
  wordIndex,
  locationMarkerIndex,
}: TranscriptProps) {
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
            locationMarkerIndex={locationMarkerIndex}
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
