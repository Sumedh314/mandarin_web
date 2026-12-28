import { useState } from "react";
import NavBar from "./components/NavBar/NavBar";
import PracticePage from "./components/PracticePage/PracticePage/PracticePage";
import AnalyticsPage from "./components/AnalyticsPage/AnalyticsPage";
import DictionaryPage from "./components/DictionaryPage/DictionaryPage";
import "./App.css";

function App() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const pages = ["Practice", "Analytics", "Dictionary", "Logout"];

  function renderPage() {
    switch (activeIndex) {
      case 0:
        return <PracticePage />;

      case 1:
        return <AnalyticsPage />;

      case 2:
        return <DictionaryPage />;

      default:
        break;
    }
  }

  return (
    <>
      <NavBar
        pages={pages}
        activeIndex={activeIndex}
        onPageChange={setActiveIndex}
      />
      {renderPage()}
    </>
  );
}

export default App;
