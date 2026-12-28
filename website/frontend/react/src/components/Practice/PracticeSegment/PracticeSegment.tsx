import type { PracticeData } from "../PracticeArea/PracticeArea";
import Word from "../Word/Word";

type PracticeSegmentData = Omit<PracticeData, "segmentedText"> & {
  segmentedText: string[];
};

interface PracticeSegmentProps {
  practiceData: PracticeSegmentData;
  wordIndex: number;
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
}: PracticeSegmentProps) {
  return (
    <span>
      {segmentedText.map((token, index) => {
        if (filteredText.includes(token)) {
          wordIndex++;
          const wordId = wordIds[token];

          return (
            <Word
              key={index}
              id={wordId}
              text={token}
              proficiency={proficiencyLevels[wordId]}
              saved={savedWordIds.includes(wordId)}
              index={wordIndex}
            />
          );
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
