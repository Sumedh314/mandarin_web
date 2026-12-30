interface ReviewFlashcardsButtonProps {
  numCardsDue: number;
  handleClick: () => void;
}

function ReviewFlashcardsButton({ numCardsDue, handleClick }: ReviewFlashcardsButtonProps) {
  return (
    <button onClick={handleClick}>
      <span>Review flashcards</span>
      <span>You have {numCardsDue} cards left to review</span>
    </button>
  );
}

export default ReviewFlashcardsButton;
