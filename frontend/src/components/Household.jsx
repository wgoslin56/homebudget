import { useEffect, useState } from "react";
import axios from "axios";

function Household({
  selectedHousehold,
  setSelectedHousehold
}) {

  const [households, setHouseholds] =
    useState([]);

  const [name, setName] =
    useState("");

  const loadHouseholds =
    async () => {

      const response =
        await axios.get(
          "http://localhost:5000/households"
        );

      setHouseholds(response.data);
    };

  useEffect(() => {
    loadHouseholds();
  }, []);

  const createHousehold =
    async (e) => {

      e.preventDefault();

      await axios.post(
        "http://localhost:5000/households",
        { name }
      );

      setName("");

      loadHouseholds();
    };

  return (

    <div>

      <h2>
        Household Management
      </h2>

      <form onSubmit={createHousehold}>

        <input
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          placeholder="Household Name"
        />

        <button>
          Create Household
        </button>

      </form>

      <h3>
        Select Household
      </h3>

      <select
        value={selectedHousehold}
        onChange={(e) =>
          setSelectedHousehold(
            e.target.value
          )
        }
      >

        <option value="">
          Select Household
        </option>

        {households.map(
          (household) => (

            <option
              key={household.id}
              value={household.id}
            >

              {household.name}

            </option>

          )
        )}

      </select>

    </div>
  );
}

export default Household;