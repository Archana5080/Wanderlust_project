const mongoose = require("mongoose");
const { sampleListings } = require("./data.js"); // Your sample listings
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to MongoDB");

    // Use an existing user ID as owner
    const ownerId = new mongoose.Types.ObjectId("68ed3ae74dd324877f937612");

    // Optional: Ensure user exists
    const user = await User.findById(ownerId);
    if (!user) {
      console.log("Owner user not found. Creating a new user...");
      await User.create({
        _id: ownerId,
        email: "owner@example.com",
        username: "owner123",
        password: "password123",
      });
    }

    // Clear existing listings
    await Listing.deleteMany({});
    console.log("Cleared existing listings");

    // Forcefully add owner to all listings
    const listingsWithOwner = sampleListings.map(obj => {
      return {
        title: obj.title,
        description: obj.description,
        image: obj.image || {}, // fallback
        price: obj.price,
        location: obj.location,
        country: obj.country,
        reviews: obj.reviews || [],
        owner: ownerId // <- THIS ENSURES owner is set
      };
    });

    await Listing.insertMany(listingsWithOwner);
    console.log("Database initialized with listings and owner");

    await mongoose.connection.close();
    console.log("MongoDB connection closed");
    process.exit(0);

  } catch (err) {
    console.error("Error initializing database:", err);
    process.exit(1);
  }
}

main();
