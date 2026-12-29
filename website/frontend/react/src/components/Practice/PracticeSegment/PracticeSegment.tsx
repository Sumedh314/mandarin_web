import type { PracticeData } from "../PracticeArea/PracticeArea";
import Word from "../Word/Word";

type PracticeSegmentData = Omit<PracticeData, "segmentedText"> & {
  segmentedText: string[];
};

interface PracticeSegmentProps {
  practiceData: PracticeSegmentData;
  wordIndex: number;
  locationMarkerIndex: number;
}

function PracticeSegment({
  practiceData: {
    segmentedText,
    filteredText,
    wordIds,
    proficiencyLevels,
    savedWordIds,
  },
  wordIndex,
  locationMarkerIndex
}: PracticeSegmentProps) {
  return (
    <span>
      {segmentedText.map((token, index) => {
        if (filteredText.includes(token)) {
          try {
            const wordId = wordIds[token];

            return (
              <Word
                key={index}
                id={wordId}
                text={token}
                proficiency={proficiencyLevels[wordId]}
                saved={savedWordIds.includes(wordId)}
                index={wordIndex}
                locationMarkerIndex={locationMarkerIndex}
              />
            );
          } finally {
            wordIndex++;
          }
        } else if (token == "\n") {
          return <br key={index} />;
        } else {
          return <span key={index}>{token}</span>;
        }
      })}
    </span>
  );
}

export default PracticeSegment;
