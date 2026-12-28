import { useState } from "react";
import Inputs from "../Inputs/Inputs";
import PracticeArea from "../PracticeArea/PracticeArea";
import { getVideoIdFromLink } from "../../../utils/utils";
import InformationArea from "../Information/InformationArea/InformationArea";
import { WordLookupContext } from "../WordLookupContext";
import { getWordData } from "../../../api/routes/words";

export interface WordData {
  text?: string;
  pinyin?: string;
  translations?: string;
  proficiency?: 0 | 1 | 2 | 3;
  timesClicked?: number;
  hskOldLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hskNewLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

function PracticePage() {
  const [text, setText] = useState("");
  const [videoId, setVideoId] = useState("");
  const [textShowing, setTextShowing] = useState(false);
  const [transcriptShowing, setTranscriptShowing] = useState(false);
  const [wordData, setWordData] = useState<WordData>({});

  function handleTextSubmit(text: string) {
    setText(text);
    setTextShowing(true);
    setTranscriptShowing(false);
  }

  function handleLinkSubmit(link: string) {
    const newVideoId = getVideoIdFromLink(link);
    if (newVideoId) {
      setVideoId(newVideoId);
      setTranscriptShowing(true);
      setTextShowing(false);
    } else {
      alert("Invalid link");
    }
  }

  function handleWordLookup(id: number) {
    (async () => {
      const newWordData = await getWordData(id);
      const formattedData: WordData = {
        text: newWordData.text,
        pinyin: newWordData.forms.map((form) => form.pinyin).join("; "),
        translations: newWordData.forms
          .map((form) => form.translations)
          .join("; "),
        proficiency: newWordData.proficiency,
        timesClicked: newWordData.times_clicked,
        hskOldLevel: newWordData.hsk_old_level,
        hskNewLevel: newWordData.hsk_new_level,
      };
      console.log(formattedData);
      setWordData(formattedData);
    })();
  }

  return (
    <WordLookupContext value={handleWordLookup}>
      <Inputs
        handleTextSubmit={handleTextSubmit}
        handleLinkSubmit={handleLinkSubmit}
      />
      {textShowing ? (
        <InformationArea
          text={wordData.text}
          pinyin={wordData.pinyin}
          translations={wordData.translations}
          proficiency={wordData.proficiency}
          timesClicked={wordData.timesClicked}
          hskOldLevel={wordData.hskOldLevel}
          hskNewLevel={wordData.hskNewLevel}
        />
      ) : (
        transcriptShowing && (
          <InformationArea
            text={wordData.text}
            pinyin={wordData.pinyin}
            translations={wordData.translations}
            proficiency={wordData.proficiency}
            timesClicked={wordData.timesClicked}
            hskOldLevel={wordData.hskOldLevel}
            hskNewLevel={wordData.hskNewLevel}
          />
        )
      )}
      {transcriptShowing && videoId ? (
        <PracticeArea videoId={videoId} />
      ) : (
        textShowing && text.trim() !== "" && <PracticeArea text={text} />
      )}
    </WordLookupContext>
  );
}

export default PracticePage;
