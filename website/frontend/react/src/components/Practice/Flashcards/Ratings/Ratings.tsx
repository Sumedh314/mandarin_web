import { formatSeconds } from "../../../../utils/utils";
import styles from "./Ratings.module.css";

const RATINGS = [0, 1, 2, 3] as const;

interface RatingsProps {
  reviewTimes: number[];
}

function Ratings({ reviewTimes }: RatingsProps) {
  return (
    <div>
      {RATINGS.map((rating) => (
        <RatingButton
          key={rating}
          rating={rating}
          time={formatSeconds(reviewTimes[rating])}
        />
      ))}
    </div>
  );
}

interface RankingButtonProps {
  rating: 0 | 1 | 2 | 3;
  time: string;
}

function RatingButton({ rating, time }: RankingButtonProps) {
  const ratingLevels = ["Again", "Hard", "Good", "Easy"];

  return (
    <button className={styles.cardRating}>
      <span>{ratingLevels[rating]}</span>
      <span>{time}</span>
    </button>
  );
}

export default Ratings;
