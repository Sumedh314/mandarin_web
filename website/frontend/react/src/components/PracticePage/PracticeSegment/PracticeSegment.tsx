import Word from "../Word/Word";

interface PracticeSegmentProps {
  segmentedText: string[];
  filteredText: string[];
  wordIds: Record<string, number>;
  proficiencyLevels: Record<number, 0 | 1 | 2 | 3>;
  savedWordIds: number[];
  wordIndex: number;
}

function PracticeSegment({
  segmentedText,
  filteredText,
  wordIds,
  proficiencyLevels,
  savedWordIds,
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
          return <br key={index}/>;
        } else {
          return <span key={index}>{token}</span>;
        }
      })}
    </span>
  );
}

export default PracticeSegment;
