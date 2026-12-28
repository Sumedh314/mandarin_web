interface MainWordInfoProps {
  text: string;
  pinyin: string;
  translations: string;
}

function MainWordInfo({ text, pinyin, translations }: MainWordInfoProps) {
  return (
    <div>
      <span>{text}</span>
      <br />
      <span>{pinyin}</span>
      <br />
      <span>{translations}</span>
    </div>
  )
}

export default MainWordInfo;
