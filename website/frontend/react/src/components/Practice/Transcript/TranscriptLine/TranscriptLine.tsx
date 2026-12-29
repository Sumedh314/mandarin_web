import { formatTimestamp } from "../../../../utils/utils";
import type { PracticeData } from "../../PracticeArea/PracticeArea";
import PracticeSegment from "../../PracticeSegment/PracticeSegment";
import styles from "./TranscriptLine.module.css";

type PracticeTranscriptLineData = Omit<PracticeData, "segmentedText"> & {
  segmentedText: string[];
};

interface TranscriptLineProps {
  timestamp: string;
  practiceData: PracticeTranscriptLineData;
  wordIndex: number;
  locationMarkerIndex: number;
}

function TranscriptLine({
  timestamp,
  practiceData,
  wordIndex,
  locationMarkerIndex
}: TranscriptLineProps) {
  return (
    <span className={styles.transcriptLine}>
      <Timestamp timestamp={timestamp} />
      <span> </span>
      <PracticeSegment
        practiceData={practiceData}
        wordIndex={wordIndex}
        locationMarkerIndex={locationMarkerIndex}
      />
    </span>
  );
}

interface TimeStampProps {
  timestamp: string;
}

function Timestamp({ timestamp }: TimeStampProps) {
  return <span className={styles.timestamp}>{formatTimestamp(timestamp)}</span>;
}

export default TranscriptLine;
