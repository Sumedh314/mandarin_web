interface SupplementalWordInfoProps {
  proficiency?: 0 | 1 | 2 | 3;
  timesClicked?: number;
  hskOldLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hskNewLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

function SupplementalWordInfo({
  proficiency,
  timesClicked,
  hskOldLevel,
  hskNewLevel,
}: SupplementalWordInfoProps) {
  return (
    <div>
      <span>Proficiency: {proficiency ? proficiency : 0}</span>
      <br />
      <span>Times clicked: {timesClicked ? timesClicked : 0}</span>
      <br />
      {hskOldLevel || hskNewLevel ? (
        <>
          <span>HSK 2.0 level: {hskOldLevel ?? "None"}</span>
          <br />
          <span>HSK 3.0 level: {hskNewLevel ?? "None"}</span>
        </>
      ) : (
        <span>Word not in HSK standard</span>
      )}
    </div>
  );
}

export default SupplementalWordInfo;
