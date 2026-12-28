import { useState } from "react";
import Inputs from "../Inputs/Inputs";
import PracticeArea from "../PracticeArea/PracticeArea";
import { getVideoIdFromLink } from "../../../utils/utils";
import InformationArea from "../Information/InformationArea/InformationArea";

function PracticePage() {
  const [text, setText] = useState("");
  const [videoId, setVideoId] = useState("");
  const [textShowing, setTextShowing] = useState(false);
  const [transcriptShowing, setTranscriptShowing] = useState(false);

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

  return (
    <>
      <Inputs
        handleTextSubmit={handleTextSubmit}
        handleLinkSubmit={handleLinkSubmit}
      />
      {(textShowing || transcriptShowing) && <InformationArea />}
      {transcriptShowing && videoId ? (
        <PracticeArea videoId={videoId} />
      ) : (
        textShowing && text.trim() !== "" && <PracticeArea text={text} />
      )}
    </>
  );
}

export default PracticePage;
