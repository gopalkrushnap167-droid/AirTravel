const express = require("express");
const router = express.Router();
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding.js");
const maptoken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: maptoken });

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const Listing = require("../model/listing.js");
const Review = require("../model/review.js");
const { isLoggedIn, isOwner } = require("../middleware.js");

const ALLOWED_CATEGORIES = [
  "Home",
  "Dining",
  "Services",
  "Experience",
  "Swimming Pool",
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Listing Validation
const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);

  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

// Index (supports ?q= search and ?category= filter together)
router.get(
  "/",
  wrapAsync(async (req, res) => {
    const rawCategory = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";

    const matchedCategory = ALLOWED_CATEGORIES.find(
      (cat) => cat.toLowerCase() === rawCategory.toLowerCase()
    );

    const conditions = [];

    if (matchedCategory) {
      conditions.push({ category: matchedCategory });
    }

    if (rawQuery) {
      const regex = new RegExp(escapeRegex(rawQuery), "i");
      conditions.push({
        $or: [
          { title: regex },
          { location: regex },
          { country: regex },
          { description: regex },
        ],
      });
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};
    const allListing = await Listing.find(filter);

    res.render("listings/index.ejs", {
      allListing,
      selectedCategory: matchedCategory || "all",
      searchQuery: rawQuery,
    });
  })
);

// Add new details form
router.get(
  "/new",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    res.render("listings/new.ejs");
  })
);

// Create new listing
router.post(
  "/",
  isLoggedIn,
  upload.single("listing[image]"),
  validateListing,
  wrapAsync(async (req, res, next) => {
    let response = await geocodingClient
      .forwardGeocode({
        query: req.body.listing.location,
        limit: 2,
      })
      .send();

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    if (req.file) {
      newListing.image = {
        filename: req.file.filename,
        url: req.file.path.replace(/\.(heic|heif)$/i, ".jpg"),
      };
    }

    if (response.body.features && response.body.features.length > 0) {
      newListing.geometry = response.body.features[0].geometry;
    }

    await newListing.save();
    req.flash("success", "New Listing Created");
    return res.redirect("/listings");
  })
);

// Details of list items
router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
      .populate({
        path: "reviews",
        populate: {
          path: "author",
        },
      })
      .populate("owner");

    if (!listing) {
      req.flash("error", "Listing you requested doesn't exist");
      return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
  })
);

// Edit details form
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing you requested doesn't exist");
      return res.redirect("/listings");
    }

    let originalImageUrl = listing.image && listing.image.url ? listing.image.url : "";
    if (originalImageUrl) {
      originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250");
    }

    res.render("listings/edit.ejs", { listing, originalImageUrl });
  })
);

// Update listing
router.put(
  "/:id",
  isLoggedIn,
  isOwner,
  upload.single("listing[image]"),
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    const updatedData = { ...req.body.listing };

    if (updatedData.location) {
      let response = await geocodingClient
        .forwardGeocode({
          query: updatedData.location,
          limit: 2,
        })
        .send();

      if (response.body.features && response.body.features.length > 0) {
        updatedData.geometry = response.body.features[0].geometry;
      }
    }

    const updatedListing = await Listing.findByIdAndUpdate(id, updatedData, {
      runValidators: true,
      new: true,
    });

    if (!updatedListing) {
      req.flash("error", "Listing you requested doesn't exist");
      return res.redirect("/listings");
    }

    if (req.file) {
      updatedListing.image = {
        filename: req.file.filename,
        url: req.file.path.replace(/\.(heic|heif)$/i, ".jpg"),
      };
      await updatedListing.save();
    }

    req.flash("success", "Listing Updated");
    return res.redirect(`/listings/${id}`);
  })
);

// Delete details
router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted Successfully");
    return res.redirect("/listings");
  })
);

module.exports = router;