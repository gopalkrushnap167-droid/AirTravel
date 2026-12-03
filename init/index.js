const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../model/listing.js");

const dbUrl = process.env.ATLAS_DB_URL;
const OWNER_ID = "6b0eea79a1ffedffca3c0f9a";

async function initDB() {
  if (!dbUrl) {
    console.error("Error: ATLAS_DB_URL is missing in ../.env");
    process.exit(1);
  }

  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(dbUrl, {
      serverSelectionTimeoutMS: 10000,
      family: 4, // Forces IPv4 to avoid Windows/Node IPv6 connection failures
    });
    console.log("Connected to DB");

    const listings = Array.isArray(initData) ? initData : initData?.data;
    if (!Array.isArray(listings)) {
      throw new Error("Invalid data format in ./data.js");
    }

    const deleteResult = await Listing.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} existing listings.`);

    const formattedListings = listings.map((item) => ({
      ...item,
      owner: OWNER_ID,
    }));

    const insertedListings = await Listing.insertMany(formattedListings);
    console.log(`Successfully initialized ${insertedListings.length} listings.`);
  } catch (err) {
    console.error("Error Message:", err.message);
    console.error("Full Reason:", err.reason || err);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

initDB();