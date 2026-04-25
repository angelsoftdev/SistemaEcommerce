const express = require("express");
const ordenRoutes = require("./routes/ordenes");

const app = express();

app.use(express.json());
app.use("/api", ordenRoutes);

app.listen(3000, () => {
  console.log("🔥 API PRO corriendo en http://localhost:3000");
});