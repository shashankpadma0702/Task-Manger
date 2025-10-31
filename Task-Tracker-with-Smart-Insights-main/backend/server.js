const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/tasks");
const insightRoutes = require("./routes/insights");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/tasks", taskRoutes);
app.use("/insights", insightRoutes);

const PORT = 5000;
const HOST = "10.92.197.174"; // Your network IP

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
