const express = require("express");
const os = require("os");
const db = require("./db");
const cache = require("./cache");
const { MongoClient } = require("mongodb");

const app = express();
const hostname = os.hostname();
let mongo;

(async () => {
  mongo = new MongoClient("mongodb://mongo:27017");
  await mongo.connect();
})();

app.get("/", async (_, res) => {
  const cached = await cache.get("hits");
  if (cached) {
    return res.json({ servedBy: hostname, hits: cached, source: "cache" });
  }

  db.query("SELECT COUNT(*) AS count FROM users", async (_, r) => {
    await cache.set("hits", r[0].count, { EX: 30 });
    await mongo.db("logs").collection("requests")
      .insertOne({ servedBy: hostname, time: new Date() });

    res.json({ servedBy: hostname, hits: r[0].count, source: "db" });
  });
});

app.get("/health", (_, res) => res.status(200).send("OK"));

app.listen(3000);
