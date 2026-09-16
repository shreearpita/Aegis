import express from "express";
import cors from "cors";
import agentRouter from "./routes/agent.js";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api", agentRouter);

app.listen(PORT, () => {
  console.log(`Aegis server running on http://localhost:${PORT}`);
});