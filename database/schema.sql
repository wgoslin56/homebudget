CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Households (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    owner_id INTEGER REFERENCES Users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE HouseholdMembers (
    id SERIAL PRIMARY KEY,
    household_id INTEGER REFERENCES Households(id),
    user_id INTEGER REFERENCES Users(id),
    role VARCHAR(50) NOT NULL
);

CREATE TABLE Expenses (
    id SERIAL PRIMARY KEY,
    household_id INTEGER REFERENCES Households(id),
    paid_by INTEGER REFERENCES Users(id),
    description VARCHAR(255),
    amount DECIMAL(10,2),
    category VARCHAR(50),
    expense_date DATE
);

CREATE TABLE ExpenseShares (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER REFERENCES Expenses(id),
    user_id INTEGER REFERENCES Users(id),
    amount_owed DECIMAL(10,2)
);

CREATE TABLE Budgets (
    id SERIAL PRIMARY KEY,
    household_id INTEGER REFERENCES Households(id),
    category VARCHAR(50),
    monthly_limit DECIMAL(10,2)
);

CREATE TABLE SavingsGoals (
    id SERIAL PRIMARY KEY,
    household_id INTEGER REFERENCES Households(id),
    goal_name VARCHAR(100),
    target_amount DECIMAL(10,2),
    current_amount DECIMAL(10,2)
);

