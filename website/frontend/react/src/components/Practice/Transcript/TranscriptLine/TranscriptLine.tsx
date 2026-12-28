import { formatTimestamp } from "../../../../utils/utils";
import PracticeSegment from "../../PracticeSegment/PracticeSegment";
import styles from "./TranscriptLine.module.css";

interface TranscriptLineProps {
  timestamp: string;
  segmentedText: string[];
  filteredText: string[];
  wordIds: Record<string, number>;
  proficiencyLevels: Record<number, 0 | 1 | 2 | 3>;
  savedWordIds: number[];
  wordIndex: number;
}

function TranscriptLine({
  timestamp,
  segmentedText,
  filteredText,
  wordIds,
  proficiencyLevels,
  savedWordIds,
  wordIndex,
}: TranscriptLineProps) {
  return (
    <span className={styles.transcriptLine}>
      <Timestamp timestamp={timestamp} />
      <span> </span>
      <PracticeSegment
        segmentedText={segmentedText}
        filteredText={filteredText}
        wordIds={wordIds}
        proficiencyLevels={proficiencyLevels}
        savedWordIds={savedWordIds}
        wordIndex={wordIndex}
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
