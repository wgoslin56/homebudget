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

      if (!name) return;

      await axios.post(
        "http://localhost:5000/households",
        {
          name
        }
      );

      setName("");

      loadHouseholds();
    };

  const deleteHousehold =
    async () => {

      if (!selectedHousehold) {
        return;
      }

      const confirmed =
        window.confirm(
          "Delete this household and ALL associated members and expenses?"
        );

      if (!confirmed) {
        return;
      }

      await axios.delete(
        `http://localhost:5000/households/${selectedHousehold}`
      );

      setSelectedHousehold("");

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

        <button type="submit">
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

      {selectedHousehold && (

        <button
          onClick={deleteHousehold}
          style={{
            marginLeft: "10px",
            backgroundColor: "#d9534f",
            color: "white",
            border: "none",
            padding: "10px",
            borderRadius: "5px"
          }}
        >
          Delete Household
        </button>

      )}

    </div>

  );
}

export default Household;