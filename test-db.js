const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = "mongodb+srv://blood_admin:YOUR_PASSWORD_HERE@cluster0.vvfcbfz.mongodb.net/blood_donation?retryWrites=true&w=majority";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Successfully connected to MongoDB using blood_admin!");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
  } finally {
    await client.close();
  }
}

run();
