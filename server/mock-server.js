import express from "express";

const app = express();
app.use(express.json());

app.post("/api/events/playback", (req, res) => {
  const payload = {
    ...req.body,
    received_at: new Date().toISOString(),
  };
  console.log("Mock playback event received:", payload);
  res.status(201).json({ ok: true, event: payload });
});

app.listen(3000, () => {
  console.log("Server listening on http://localhost:3000");
});