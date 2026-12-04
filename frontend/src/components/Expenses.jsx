import { useEffect, useState } from "react";
import axios from "axios";

function Expenses({ householdId }) {

  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);

  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: "",
    paid_by: ""
  });

  const loadExpenses = async () => {

    if (!householdId) return;

    const response = await axios.get(
      `http://localhost:5000/households/${householdId}/expenses`
    );

    setExpenses(response.data);
  };

  const loadMembers = async () => {

    if (!householdId) return;

    const response = await axios.get(
      `http://localhost:5000/households/${householdId}/members`
    );

    setMembers(response.data);
  };

  useEffect(() => {

    loadExpenses();
    loadMembers();

  }, [householdId]);

  const addExpense = async (e) => {

    e.preventDefault();

    if (
      !form.description ||
      !form.amount ||
      !form.category ||
      !form.paid_by
    ) {
      alert("Please complete all fields.");
      return;
    }

    await axios.post(
      "http://localhost:5000/expenses",
      {
        household_id: householdId,
        description: form.description,
        amount: Number(form.amount),
        category: form.category,
        paid_by: form.paid_by
      }
    );

    setForm({
      description: "",
      amount: "",
      category: "",
      paid_by: ""
    });

    loadExpenses();
  };

  const deleteExpense = async (id) => {

    const confirmed = window.confirm(
      "Delete this bill?"
    );

    if (!confirmed) return;

    await axios.delete(
      `http://localhost:5000/expenses/${id}`
    );

    loadExpenses();
  };

  const total = expenses.reduce(
    (sum, expense) =>
      sum + Number(expense.amount),
    0
  );

  const averageExpense =
    expenses.length > 0
      ? total / expenses.length
      : 0;

  return (

    <div>

      <h2>Expenses</h2>

      <div className="dashboard-row">

        <div className="stat-card">
          <h3>Total Spending</h3>
          <p>${total.toFixed(2)}</p>
        </div>

        <div className="stat-card">
          <h3>Members</h3>
          <p>{members.length}</p>
        </div>

        <div className="stat-card">
          <h3>Total Bills</h3>
          <p>{expenses.length}</p>
        </div>

        <div className="stat-card">
          <h3>Average Bill</h3>
          <p>${averageExpense.toFixed(2)}</p>
        </div>

      </div>

      <form onSubmit={addExpense}>

        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({
              ...form,
              description: e.target.value
            })
          }
        />

        <input
          type="number"
          step="0.01"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) =>
            setForm({
              ...form,
              amount: e.target.value
            })
          }
        />

        <select
          value={form.category}
          onChange={(e) =>
            setForm({
              ...form,
              category: e.target.value
            })
          }
        >

          <option value="">
            Category
          </option>

          <option value="Rent">
            Rent
          </option>

          <option value="Utilities">
            Utilities
          </option>

          <option value="Groceries">
            Groceries
          </option>

          <option value="Transportation">
            Transportation
          </option>

          <option value="Entertainment">
            Entertainment
          </option>

          <option value="Insurance">
            Insurance
          </option>

          <option value="Other">
            Other
          </option>

        </select>

        <select
          value={form.paid_by}
          onChange={(e) =>
            setForm({
              ...form,
              paid_by: e.target.value
            })
          }
        >

          <option value="">
            Paid By
          </option>

          {members.map((member) => (

            <option
              key={member.id}
              value={member.member_name}
            >
              {member.member_name}
            </option>

          ))}

        </select>

        <button type="submit">
          Add Expense
        </button>

      </form>

      <div>

        {expenses.map((expense) => (

          <div
            key={expense.id}
            className="expense-card"
          >

            <h4>
              {expense.description}
            </h4>

            <p>
              Amount: $
              {Number(
                expense.amount
              ).toFixed(2)}
            </p>

            <p>
              Category:
              {" "}
              {expense.category}
            </p>

            <p>
              Paid By:
              {" "}
              {expense.paid_by}
            </p>

            <button
              onClick={() =>
                deleteExpense(expense.id)
              }
              style={{
                backgroundColor: "#d9534f",
                color: "white",
                border: "none",
                padding: "8px",
                borderRadius: "5px"
              }}
            >
              Delete Bill
            </button>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Expenses;