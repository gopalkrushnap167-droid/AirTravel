const mongoose = require("mongoose");
const schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    filename: String,
    url: String,
  },
  price: Number,
  location: String,
  country: String,
  category: {
    type: String,
    enum: ["Home", "Dining", "Services", "Experience", "Swimming Pool"],
    required: true,
  },
  reviews: [
    {
      type: schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner : {
    type : schema.Types.ObjectId,
    ref : "User"
  },
  geometry: {
    type: {
      type: String, // 'type' is nested inside 'geometry'
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // 'coordinates' is also nested inside 'geometry'
      required: true
    }
  }
});

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
