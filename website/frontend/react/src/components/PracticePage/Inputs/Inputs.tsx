interface InputProps {
  handleTextSubmit: (text: string) => void;
  handleLinkSubmit: (link: string) => void;
}

function Inputs({ handleTextSubmit, handleLinkSubmit }: InputProps) {
  return (
    <>
      <TextInput handleTextSubmit={handleTextSubmit} />
      <LinkInput handleLinkSubmit={handleLinkSubmit} />
    </>
  );
}

interface TextInputProps {
  handleTextSubmit: (text: string) => void;
}

function TextInput({ handleTextSubmit }: TextInputProps) {
  return (
    <input
      name="text-input"
      id="text-input"
      onChange={(event) => {
        handleTextSubmit(event.target.value);
      }}
    />
  );
}

interface LinkInputProps {
  handleLinkSubmit: (link: string) => void;
}

function LinkInput({ handleLinkSubmit }: LinkInputProps) {
  return (
    <input
      name="link-input"
      type="text"
      onChange={(event) => {
        handleLinkSubmit(event.target.value);
      }}
    />
  );
}

export default Inputs;
