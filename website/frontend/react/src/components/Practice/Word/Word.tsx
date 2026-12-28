import { useContext } from "react";
import styles from "./Word.module.css"
import { WordLookupContext } from "../WordLookupContext";

interface WordProps {
  id: number;
  text: string;
  proficiency: 0 | 1 | 2 | 3;
  saved: boolean;
  index: number;
}

function Word({ id, text, proficiency, saved, index }: WordProps) {
  const onSelect = useContext(WordLookupContext);

  return (
    <span
      className={saved ? styles.word + " " + styles.saved : styles.word}
      data-id={id}
      data-proficiency={proficiency}
      data-index={index}
      onClick={() => onSelect?.(id)}
    >
      {text}
    </span>
  );
}

export default Word;