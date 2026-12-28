import MainWordInfo from "../MainWordInfo/MainWordInfo";
import SupplementalWordInfo from "../SupplementalWordInfo/SupplementalWordInfo";

interface InformationAreaProps {
  videoTitle?: string;
  text?: string;
  pinyin?: string;
  translations?: string;
  proficiency?: 0 | 1 | 2 | 3;
  timesClicked?: number;
  hskOldLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hskNewLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

function InformationArea({
  videoTitle,
  text,
  pinyin,
  translations,
  proficiency,
  timesClicked,
  hskOldLevel,
  hskNewLevel,
}: InformationAreaProps) {
  console.log(text, pinyin, translations, proficiency, timesClicked, hskOldLevel, hskNewLevel);
  return (
    <div>
      {videoTitle && <p>{videoTitle}</p>}
      <div>
        {text && pinyin && translations && (
          <>
            <MainWordInfo 
              text={text}
              pinyin={pinyin}
              translations={translations}
            />
            <SupplementalWordInfo
              proficiency={proficiency}
              timesClicked={timesClicked}
              hskOldLevel={hskOldLevel}
              hskNewLevel={hskNewLevel}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default InformationArea;
