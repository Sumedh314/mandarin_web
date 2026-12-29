import { useContext } from "react";
import styles from "./Word.module.css";
import { WordLookupContext } from "../WordLookupContext";
import LocationMarker from "../LocationMarker/LocactionMarker";

interface WordProps {
  id: number;
  text: string;
  proficiency: 0 | 1 | 2 | 3;
  saved: boolean;
  index: number;
  locationMarkerIndex: number;
}

function Word({
  id,
  text,
  proficiency,
  saved,
  index,
  locationMarkerIndex,
}: WordProps) {
  const onSelect = useContext(WordLookupContext);

  return (
    <>
      {locationMarkerIndex == -1 && index == 0 && <LocationMarker />}
      <span
        className={saved ? styles.word + " " + styles.saved : styles.word}
        data-id={id}
        data-proficiency={proficiency}
        data-index={index}
        onClick={() => onSelect?.(id, index)}
      >
        {text}
      </span>
      {locationMarkerIndex == index && <LocationMarker />}
    </>
  );
}

export default Word;
