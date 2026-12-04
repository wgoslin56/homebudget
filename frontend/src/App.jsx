import { useState } from "react";

import Household from "./components/Household";
import Members from "./components/Members";
import Expenses from "./components/Expenses";
import Balances from "./components/Balances";

import "./App.css";

function App() {

  const [
    selectedHousehold,
    setSelectedHousehold
  ] = useState("");

  return (

    <div className="container">

      <h1>HomeBudget</h1>

      <Household
        selectedHousehold={selectedHousehold}
        setSelectedHousehold={setSelectedHousehold}
      />

      {selectedHousehold && (
  <>
    <Members
      householdId={selectedHousehold}
    />

    <Expenses
      householdId={selectedHousehold}
    />

    <Balances
      householdId={selectedHousehold}
    />
  </>
)}


    </div>
  );
}

export default App;