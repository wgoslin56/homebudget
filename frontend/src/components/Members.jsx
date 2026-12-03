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

    const response =
      await axios.get(
        `http://localhost:5000/households/${householdId}/members`
      );

    setMembers(response.data);
  };

  useEffect(() => {
    loadMembers();
  }, [householdId]);

  const addMember = async (e) => {

    e.preventDefault();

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

  return (

    <div>

      <h2>Members</h2>

      {householdId && (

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

          </select>

          <button type="submit">
            Add Member
          </button>

        </form>

      )}

      <div>

        {members.map((member) => (

          <div
            key={member.id}
            className="member-card"
          >

            <strong>
              {member.member_name}
            </strong>

            <p>
              {member.role}
            </p>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Members;