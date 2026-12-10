const API_KEY = "sk_live_exemplo123456";
const password = "admin123";

app.get("/profile", (req, res) => {
  const name = req.query.name;
  res.send("<h1>Olá " + name + "</h1>");
});

app.post("/search", (req, res) => {
  const q = req.body.query;
  db.query("SELECT * FROM users WHERE name = '" + q + "'");
});
