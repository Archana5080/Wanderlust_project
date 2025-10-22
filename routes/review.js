const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapsync");
const { validateReview, isLoggedIn } = require("../middleware");
const reviewController = require("../controllers/review"); // matches controller file

// CREATE review
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.createReview)
);

// DELETE review
router.delete(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
