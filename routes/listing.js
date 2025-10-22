const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapsync");
const Listing = require('../models/listing');
const { isLoggedIn, isOwner, validateListing } = require('../middleware');
const listingController = require('../controllers/listings');
const multer = require('multer');
const { storage } = require('../cloudConfig');
const upload = multer({ storage });


// NEW listing form
router.get("/new", isLoggedIn, (req, res) => {
    res.render("listings/new.ejs");
});

// CREATE & INDEX listings
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn,upload.single('listing[image]'), wrapAsync(listingController.createListing));
    
// SHOW, EDIT, UPDATE, DELETE a specific listing
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    //.put(isLoggedIn, isOwner, upload.single('listing[image]'), validateListing, wrapAsync(listingController.updateListing))
       .put(isLoggedIn, isOwner, upload.single('listing[image]'), validateListing, wrapAsync(listingController.updateListing))

    .delete(isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

// EDIT form (separate because it has a different path)
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;
