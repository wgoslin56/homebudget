import { useEffect, useState } from "react";
import axios from "axios";

function Members({ householdId }) {

  const [members, setMembers] = useState([]);

  const [form, setForm] = useState({
    member_name: "",
    role: ""
  });

  const loadMembers = async () => {

    if (!householdId) return;

    const response = await axios.get(
      `http://localhost:5000/households/${householdId}/members`
    );

    setMembers(response.data);
  };

  useEffect(() => {
    loadMembers();
  }, [householdId]);

  const addMember = async (e) => {

    e.preventDefault();

    if (!form.member_name || !form.role) {
      return;
    }

    await axios.post(
      "http://localhost:5000/members",
      {
        household_id: householdId,
        member_name: form.member_name,
        role: form.role
      }
    );

    setForm({
      member_name: "",
      role: ""
    });

    loadMembers();
  };

  const deleteMember = async (id) => {

    const confirmed = window.confirm(
      "Delete this member?"
    );

    if (!confirmed) return;

    await axios.delete(
      `http://localhost:5000/members/${id}`
    );

    loadMembers();
  };

  return (
    <div>

      <h2>Household Members</h2>

      <form onSubmit={addMember}>

        <input
          placeholder="Member Name"
          value={form.member_name}
          onChange={(e) =>
            setForm({
              ...form,
              member_name: e.target.value
            })
          }
        />

        <select
          value={form.role}
          onChange={(e) =>
            setForm({
              ...form,
              role: e.target.value
            })
          }
        >

          <option value="">
            Select Role
          </option>

          <option value="Owner">
            Owner
          </option>

          <option value="Spouse">
            Spouse
          </option>

          <option value="Roommate">
            Roommate
          </option>

          <option value="Child">
            Child
          </option>

        </select>

        <button type="submit">
          Add Member
        </button>

      </form>

      {members.map((member) => (

        <div
          key={member.id}
          className="member-card"
        >

          <h4>
            {member.member_name}
          </h4>

          <p>
            Role: {member.role}
          </p>

          <button
            onClick={() =>
              deleteMember(member.id)
            }
            style={{
              backgroundColor: "#d9534f",
              color: "white",
              border: "none",
              padding: "8px",
              borderRadius: "5px"
            }}
          >
            Delete Member
          </button>

        </div>

      ))}

    </div>
  );
}

export default Members;