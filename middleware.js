const Listing = require("./model/listing");

module.exports.isLoggedIn = (req, res, next) => {
  if(!req.isAuthenticated()){
    req.session.redirectUrl = req.originalUrl;
    
    req.flash("error", "You must be logged in to create listing!");
    return res.redirect("/login");
  }
  next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
}

// CORRECT
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    
    // Check using req.user instead of currUser
    if (!listing.owner.equals(req.user._id)) {
        req.flash("error", "You don't have permission to edit or delete this listing.");
        return res.redirect(`/listings/${id}`);
    }
    
    next();
};

// Make sure to require the Review model at the top of middleware.js
const Review = require("./model/review.js"); 

module.exports.isRiviewOwner = async (req, res, next) => {
    let { id, reviewId } = req.params;
    
    // 1. Find the specific review by reviewId, not the listing
    let review = await Review.findById(reviewId);
    
    // 2. Use req.user (not currUser) and review.author (not review.owner)
    if (!review.author.equals(req.user._id)) {
      req.flash("error", "You are not permitted to delete the review");
      return res.redirect(`/listings/${id}`);
    }
    
    // 3. Call next() so it moves to your delete route
    next();
};