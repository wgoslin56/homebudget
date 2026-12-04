import { useEffect, useState } from "react";
import axios from "axios";

function Balances({ householdId }) {

  const [balances, setBalances] = useState([]);

  const loadBalances = async () => {

    if (!householdId) return;

    const response = await axios.get(
      `http://localhost:5000/households/${householdId}/balances`
    );

    setBalances(response.data);
  };

  useEffect(() => {
    loadBalances();
  }, [householdId]);

  return (
    <div>

      <h2>Member Balances</h2>

      {balances.length === 0 ? (
        <p>No balances available.</p>
      ) : (
        balances.map((member) => (

          <div
            key={member.member_name}
            className="balance-card"
          >

            <h4>
              {member.member_name}
            </h4>

            <p>
              Owes: $
              {Number(
                member.total_owed
              ).toFixed(2)}
            </p>

          </div>

        ))
      )}

    </div>
  );
}

export default Balances;