import styles from "./Word.module.css"

interface WordProps {
  id: number;
  text: string;
  proficiency: 0 | 1 | 2 | 3;
  saved: boolean;
  index: number;
}

function Word({ id, text, proficiency, saved, index }: WordProps) {
  return (
    <span
      className={saved ? styles.word + " " + styles.saved : styles.word}
      data-id={id}
      data-proficiency={proficiency}
      data-index={index}
    >
      {text}
    </span>
  );
}

export default Word;