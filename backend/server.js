const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./database.db");

// =========================================
// DATABASE
// =========================================

db.serialize(() => {

  // Households
  db.run(`
    CREATE TABLE IF NOT EXISTS households (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  // Members
  db.run(`
    CREATE TABLE IF NOT EXISTS household_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      household_id INTEGER NOT NULL,
      member_name TEXT NOT NULL,
      role TEXT NOT NULL,
      FOREIGN KEY (household_id)
      REFERENCES households(id)
    )
  `);

  // Expenses
  db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      household_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      paid_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (household_id)
      REFERENCES households(id)
    )
  `);

  // Expense Shares
  db.run(`
    CREATE TABLE IF NOT EXISTS expense_shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      expense_id INTEGER NOT NULL,
      member_name TEXT NOT NULL,
      amount_owed REAL NOT NULL,
      FOREIGN KEY (expense_id)
      REFERENCES expenses(id)
    )
  `);

});

// =========================================
// HEALTH CHECK
// =========================================

app.get("/", (req, res) => {

  res.send("HomeBudget API Running");

});

// =========================================
// HOUSEHOLDS
// =========================================

// Create Household
app.post("/households", (req, res) => {

  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      error: "Household name required"
    });
  }

  db.run(
    `
    INSERT INTO households(name)
    VALUES(?)
    `,
    [name],

    function (err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        name
      });
    }
  );

});

// Get All Households
app.get("/households", (req, res) => {

  db.all(
    `
    SELECT *
    FROM households
    ORDER BY id DESC
    `,
    [],

    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);
    }
  );

});

// Delete Household
app.delete("/households/:id", (req, res) => {

  const householdId = req.params.id;

  // First get all expense IDs for this household
  db.all(
    `
    SELECT id
    FROM expenses
    WHERE household_id = ?
    `,
    [householdId],

    (err, expenses) => {

      if (err) {
        return res.status(500).json(err);
      }

      // Delete expense shares
      expenses.forEach((expense) => {

        db.run(
          `
          DELETE FROM expense_shares
          WHERE expense_id = ?
          `,
          [expense.id]
        );

      });

      // Delete expenses
      db.run(
        `
        DELETE FROM expenses
        WHERE household_id = ?
        `,
        [householdId]
      );

      // Delete members
      db.run(
        `
        DELETE FROM household_members
        WHERE household_id = ?
        `,
        [householdId]
      );

      // Delete household
      db.run(
        `
        DELETE FROM households
        WHERE id = ?
        `,
        [householdId],

        function (err) {

          if (err) {
            return res.status(500).json(err);
          }

          res.json({
            success: true,
            householdDeleted: householdId
          });
        }
      );

    }
  );

});

// =========================================
// MEMBERS
// =========================================

// Add Member
app.post("/members", (req, res) => {

  const {
    household_id,
    member_name,
    role
  } = req.body;

  if (
    !household_id ||
    !member_name ||
    !role
  ) {
    return res.status(400).json({
      error: "Missing required fields"
    });
  }

  db.run(
    `
    INSERT INTO household_members
    (
      household_id,
      member_name,
      role
    )
    VALUES (?, ?, ?)
    `,
    [
      household_id,
      member_name,
      role
    ],

    function (err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        household_id,
        member_name,
        role
      });
    }
  );

});

// Get Members For Household
app.get(
  "/households/:id/members",
  (req, res) => {

    db.all(
      `
      SELECT *
      FROM household_members
      WHERE household_id = ?
      ORDER BY id ASC
      `,
      [req.params.id],

      (err, rows) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json(rows);
      }
    );

  }
);

// =========================================
// EXPENSES
// =========================================

// Create Expense
app.post("/expenses", (req, res) => {

  const {
    household_id,
    description,
    amount,
    category,
    paid_by
  } = req.body;

  if (
    !household_id ||
    !description ||
    !amount ||
    !category
  ) {
    return res.status(400).json({
      error: "Missing required fields"
    });
  }

  db.run(
    `
    INSERT INTO expenses
    (
      household_id,
      description,
      amount,
      category,
      paid_by
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      household_id,
      description,
      amount,
      category,
      paid_by
    ],

    function (err) {

      if (err) {
        return res.status(500).json(err);
      }

      const expenseId = this.lastID;

      db.all(
        `
        SELECT *
        FROM household_members
        WHERE household_id = ?
        `,
        [household_id],

        (err, members) => {

          if (err) {
            return res.status(500).json(err);
          }

          if (members.length === 0) {

            return res.json({
              expenseId,
              message:
                "Expense created but no members found."
            });

          }

          const share =
            Number(amount) /
            members.length;

          members.forEach(member => {

            db.run(
              `
              INSERT INTO expense_shares
              (
                expense_id,
                member_name,
                amount_owed
              )
              VALUES (?, ?, ?)
              `,
              [
                expenseId,
                member.member_name,
                share
              ]
            );

          });

          res.json({
            expenseId,
            description,
            totalAmount: amount,
            paidBy: paid_by,
            splitBetween: members.length,
            amountPerMember:
              share.toFixed(2)
          });

        }
      );

    }
  );

});

// Get All Expenses
app.get("/expenses", (req, res) => {

  db.all(
    `
    SELECT *
    FROM expenses
    ORDER BY id DESC
    `,
    [],

    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);
    }
  );

});

// Get Expenses For Household
app.get(
  "/households/:id/expenses",
  (req, res) => {

    db.all(
      `
      SELECT *
      FROM expenses
      WHERE household_id = ?
      ORDER BY id DESC
      `,
      [req.params.id],

      (err, rows) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json(rows);
      }
    );

  }
);

// Delete Expense
app.delete(
  "/expenses/:id",
  (req, res) => {

    const expenseId = req.params.id;

    db.run(
      `
      DELETE FROM expense_shares
      WHERE expense_id = ?
      `,
      [expenseId],

      function () {

        db.run(
          `
          DELETE FROM expenses
          WHERE id = ?
          `,
          [expenseId],

          function (err) {

            if (err) {
              return res.status(500).json(err);
            }

            res.json({
              success: true,
              deletedRows:
                this.changes
            });
          }
        );

      }
    );

  }
);

// =========================================
// EXPENSE SHARES
// =========================================

// Get Expense Shares
app.get(
  "/expenses/:id/shares",
  (req, res) => {

    db.all(
      `
      SELECT *
      FROM expense_shares
      WHERE expense_id = ?
      `,
      [req.params.id],

      (err, rows) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json(rows);
      }
    );

  }
);

// Household Balances
app.get(
  "/households/:id/balances",
  (req, res) => {

    db.all(
      `
      SELECT
        member_name,
        SUM(amount_owed) AS total_owed
      FROM expense_shares
      WHERE expense_id IN (
        SELECT id
        FROM expenses
        WHERE household_id = ?
      )
      GROUP BY member_name
      `,
      [req.params.id],

      (err, rows) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json(rows);
      }
    );

  }
);

// =========================================
// START SERVER
// =========================================

app.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );

});