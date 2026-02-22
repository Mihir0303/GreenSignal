/**
 * MongoDB setup script — creates collections with schema validation
 * and indexes for history, watchlist, and alerts.
 *
 * Run once:  node scripts/setup-mongodb.mjs
 */

import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error("MONGODB_URI is not set")
  process.exit(1)
}

const client = new MongoClient(uri)

async function run() {
  try {
    await client.connect()
    const db = client.db()
    console.log(`Connected to database: ${db.databaseName}`)

    /* ------------------------------------------------------------ */
    /*  1. history collection                                        */
    /* ------------------------------------------------------------ */
    const existingCollections = (await db.listCollections().toArray()).map((c) => c.name)

    if (!existingCollections.includes("history")) {
      await db.createCollection("history", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["brandName", "url", "score", "timestamp", "report"],
            properties: {
              brandName: { bsonType: "string", description: "Brand display name" },
              url: { bsonType: "string", description: "Analysed URL" },
              score: { bsonType: "int", minimum: 0, maximum: 100, description: "Sustainability score" },
              timestamp: { bsonType: "long", description: "Unix ms timestamp" },
              report: { bsonType: "object", description: "Full Report object" },
            },
          },
        },
        validationLevel: "moderate",
      })
      console.log("Created collection: history")
    } else {
      console.log("Collection history already exists")
    }

    await db.collection("history").createIndex({ timestamp: -1 })
    await db.collection("history").createIndex({ url: 1 })
    console.log("Indexes on history: timestamp_-1, url_1")

    /* ------------------------------------------------------------ */
    /*  2. watchlist collection                                      */
    /* ------------------------------------------------------------ */
    if (!existingCollections.includes("watchlist")) {
      await db.createCollection("watchlist", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["brandName", "url", "score", "timestamp", "report"],
            properties: {
              brandName: { bsonType: "string" },
              url: { bsonType: "string" },
              score: { bsonType: "int", minimum: 0, maximum: 100 },
              previousScore: { bsonType: ["int", "null"], description: "Score before last check" },
              timestamp: { bsonType: "long" },
              lastChecked: { bsonType: ["long", "null"], description: "Last cron check timestamp" },
              report: { bsonType: "object" },
            },
          },
        },
        validationLevel: "moderate",
      })
      console.log("Created collection: watchlist")
    } else {
      console.log("Collection watchlist already exists")
    }

    await db.collection("watchlist").createIndex({ url: 1 }, { unique: true })
    await db.collection("watchlist").createIndex({ score: 1 })
    console.log("Indexes on watchlist: url_1 (unique), score_1")

    /* ------------------------------------------------------------ */
    /*  3. alerts collection                                         */
    /* ------------------------------------------------------------ */
    if (!existingCollections.includes("alerts")) {
      await db.createCollection("alerts", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["brandName", "url", "previousScore", "newScore", "timestamp", "read"],
            properties: {
              brandName: { bsonType: "string" },
              url: { bsonType: "string" },
              previousScore: { bsonType: "int" },
              newScore: { bsonType: "int" },
              timestamp: { bsonType: "long" },
              read: { bsonType: "bool" },
            },
          },
        },
        validationLevel: "moderate",
      })
      console.log("Created collection: alerts")
    } else {
      console.log("Collection alerts already exists")
    }

    await db.collection("alerts").createIndex({ timestamp: -1 })
    await db.collection("alerts").createIndex({ read: 1 })
    await db.collection("alerts").createIndex({ url: 1 })
    console.log("Indexes on alerts: timestamp_-1, read_1, url_1")

    /* ------------------------------------------------------------ */
    console.log("\nMongoDB setup complete.")
  } finally {
    await client.close()
  }
}

run().catch(console.error)
