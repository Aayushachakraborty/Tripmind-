import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Import API handlers directly
import planHandler from "./api/plan.js";
import replanHandler from "./api/replan.js";
import contextHandler from "./api/context.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Register routes exactly mapping Serverless URLs
app.post("/api/plan", planHandler);
app.post("/api/replan", replanHandler);
app.put("/api/context", contextHandler);

// Live server health status endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "TripMind Travel Engine" });
});

// Setup Vite dev middleware or serve production client bundle
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TripMind Server listening on http://0.0.0.0:${PORT}`);
  });
}

initializeServer();
