const express = require("express");
const cors = require("cors");

const app = express();

let transactions = [];

let categories = [
  { id: 1, name: "Food" },
  { id: 2, name: "Transport" },
  { id: 3, name: "Shopping" },
  { id: 4, name: "Bills" }
];

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running!");
});

app.post("/add-expense", (req, res) => {
  const { user_id, category_id, amount, date } = req.body;

  console.log(req.body);
  
  if (!user_id || !category_id || !amount || !date) {
    return res.status(400).send("Missing fields");
  }

  const newTransaction = {
    id: transactions.length + 1,
    user_id: Number(user_id),
    category_id: Number(category_id),
    amount: Number(amount),
    date
  };

  transactions.push(newTransaction);

  res.send({
    message: "Expense added successfully",
    data: newTransaction
  });
});

app.get("/add-test", (req, res) => {
  const newTransaction = {
    id: transactions.length + 1,
    user_id: 1,
    category_id: 1,
    amount: 6000,
    date: "2026-04-27"
  };

  transactions.push(newTransaction);

  res.send({
    message: "Test expense added",
    data: newTransaction
  });
});

app.get("/monthly-report/:user_id", (req, res) => {
  const userId = Number(req.params.user_id);

  let report = {};

  transactions
    .filter(t => t.user_id === userId)
    .forEach(t => {
      const month = t.date.slice(0, 7); // YYYY-MM
      report[month] = (report[month] || 0) + t.amount;
    });

  res.json(report);
});

app.get("/category-report/:user_id", (req, res) => {
  const userId = Number(req.params.user_id);

  let report = {};

  transactions
    .filter(t => t.user_id === userId)
    .forEach(t => {
      const categoryObj = categories.find(c => c.id === t.category_id);
      const categoryName = categoryObj ? categoryObj.name : "Unknown";

      report[categoryName] =
        (report[categoryName] || 0) + t.amount;
    });

  res.json(report);
});

app.get("/alerts/:user_id", (req, res) => {
  const userId = Number(req.params.user_id);

  let totals = {};

  transactions
    .filter(t => t.user_id === userId)
    .forEach(t => {
      const categoryObj = categories.find(c => c.id === t.category_id);
      const categoryName = categoryObj ? categoryObj.name : "Unknown";

      totals[categoryName] =
        (totals[categoryName] || 0) + t.amount;
    });

  let alerts = [];

  for (let category in totals) {
    if (totals[category] > 5000) {
      alerts.push({
        category,
        total: totals[category]
      });
    }
  }

  res.json({
    message: "Overspending analysis",
    alerts
  });
});


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});