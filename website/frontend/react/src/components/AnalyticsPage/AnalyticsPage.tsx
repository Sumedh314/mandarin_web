import { useEffect, useState } from "react";
import { getHskLevels } from "../../api/routes/words";
import "./AnalyticsPage.module.css";

function AnalyticsPage() {
  type percentagesType = Record<string, Record<number, Record<string, number>>>;
  const [percentages, setPercentages] = useState<percentagesType>({});
  const levels = [1, 2, 3, 4, 5, 6];

  useEffect(() => {
    (async () => {
      setPercentages(await getHskLevels());
    })();
  }, []);

  return (
    <table style={{ marginTop: "5px" }}>
      <thead>
        <tr>
          <th rowSpan={2}>HSK Level</th>
          <th colSpan={3}>Old Levels %</th>
          <th colSpan={3}>New Levels %</th>
        </tr>
        <tr>
          <td>Learning</td>
          <td>Mastered</td>
          <td>Total</td>
          <td>Learning</td>
          <td>Mastered</td>
          <td>Total</td>
        </tr>
      </thead>
      <tbody>
        {Object.keys(percentages).length > 0 &&
          levels.map((level) => {
            const oldLevel = percentages.old[level];
            const newLevel = percentages.new[level];
            const formatPercentage = (value: number) =>
              `${Math.round(value * 100) / 100}%`;

            return (
              <tr key={level}>
                <td>HSK {level}</td>
                <td>{formatPercentage(oldLevel.learning)}</td>
                <td>{formatPercentage(oldLevel.mastered)}</td>
                <td>{formatPercentage(oldLevel.total)}</td>
                <td>{formatPercentage(newLevel.learning)}</td>
                <td>{formatPercentage(newLevel.mastered)}</td>
                <td>{formatPercentage(newLevel.total)}</td>
              </tr>
            );
          })}
        {Object.keys(percentages).length > 0 &&
          (() => {
            const newLevel = percentages.new[7];
            const formatPercentage = (value: number) =>
              `${Math.round(value * 100) / 100}%`;

            return (
              <tr>
                <td>HSK 7-9</td>
                <td colSpan={3}>N/A</td>
                <td>{formatPercentage(newLevel.learning)}</td>
                <td>{formatPercentage(newLevel.mastered)}</td>
                <td>{formatPercentage(newLevel.total)}</td>
              </tr>
            );
          })()}
      </tbody>
    </table>
  );
}

export default AnalyticsPage;
