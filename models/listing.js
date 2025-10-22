const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review"); // require model

const imageSchema = new Schema(
  {
    filename: { type: String },
    url: { type: String },
  },
  { _id: false } // Prevent creation of an _id field for the subdocument
);

const listingSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true, min: 0 },
  location: { type: String },
  country: { type: String },
  image: { type: imageSchema, default: () => ({}) },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

// Delete associated reviews when a listing is deleted
listingSchema.post("findOneAndDelete", async function (listing) {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

module.exports = mongoose.model("Listing", listingSchema);
