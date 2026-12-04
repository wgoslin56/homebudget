import { useEffect, useState } from "react";
import axios from "axios";

function Household({
  selectedHousehold,
  setSelectedHousehold
}) {

  const [households, setHouseholds] = useState([]);
  const [name, setName] = useState("");

  const loadHouseholds = async () => {

    const response = await axios.get(
      "http://localhost:5000/households"
    );

    setHouseholds(response.data);
  };

  useEffect(() => {
    loadHouseholds();
  }, []);

  const createHousehold = async (e) => {

    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter a household name.");
      return;
    }

    try {

      await axios.post(
        "http://localhost:5000/households",
        {
          name
        }
      );

      setName("");

      await loadHouseholds();

    } catch (error) {

      console.error(error);

      alert(
        "Unable to create household."
      );

    }
  };

  const deleteHousehold = async () => {

    if (!selectedHousehold) {
      alert(
        "Please select a household first."
      );
      return;
    }

    const confirmed = window.confirm(
      "Delete this household and ALL associated members, bills, balances, and expense shares?"
    );

    if (!confirmed) {
      return;
    }

    try {

      await axios.delete(
        `http://localhost:5000/households/${selectedHousehold}`
      );

      setSelectedHousehold("");

      await loadHouseholds();

      alert(
        "Household deleted successfully."
      );

    } catch (error) {

      console.error(error);

      alert(
        "Failed to delete household."
      );

    }

  };

  return (

    <div>

      <h2>
        Household Management
      </h2>

      <form onSubmit={createHousehold}>

        <input
          type="text"
          placeholder="New Household Name"
          value={name}
          onChange={(e) =>
            setName(
              e.target.value
            )
          }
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
            padding: "10px 15px",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          Delete Household
        </button>

      )}

      <div
        style={{
          marginTop: "20px"
        }}
      >

        <h3>
          Existing Households
        </h3>

        {households.length === 0 ? (

          <p>
            No households created.
          </p>

        ) : (

          households.map(
            (household) => (

              <div
                key={household.id}
                className="household-card"
              >

                <strong>
                  {household.name}
                </strong>

              </div>

            )
          )

        )}

      </div>

    </div>

  );
}

export default Household;