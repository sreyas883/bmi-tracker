require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require("mongodb");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// --- middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static("public"));

const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let bmiCollection;

// start the server + connect to Mongo
async function startServer() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas");

    const db = client.db("bmi-tracker");
    bmiCollection = db.collection("entries");

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Error connecting to MongoDB:", err);
  }
}

// API route to save BMI
app.post("/api/bmi", async (req, res) => {
  try {
    if (!bmiCollection) {
      return res.status(500).json({ error: "Database not ready" });
    }

    const doc = {
      ...req.body,
      createdAt: new Date(),
    };

    await bmiCollection.insertOne(doc);
    console.log("📥 Saved BMI entry:", doc);

    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("Error saving BMI:", err);
    res.status(500).json({ error: "Failed to save BMI" });
  }
});

startServer();
