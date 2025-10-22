const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const { listingSchema } = require("../schema.js");
const mongoose = require("mongoose");
const { reviewSchema } = require("../schema.js");
// INDEX
module.exports.index = async (req, res) => {
  const listings = await Listing.find({});
  res.render("listings/index", { listings });
}
// NEW form
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};
// CREATE
/*
module.exports.createListing = async (req, res) => {

    console.log("Incoming body:", req.body); // debug
    const listingData = {
        ...req.body.listing,
        owner: req.user._id // set owner here!
    };
    const listing = new Listing(listingData);
    await listing.save();
    req.flash("success", "Listing created successfully!");
    res.redirect("/listings");
}*/
module.exports.createListing = async (req, res) => {
    console.log("Incoming body:", req.body); // debug

    // Build listing object
    const listingData = {
        ...req.body.listing,
        owner: req.user._id
    };

    // If image was uploaded, attach it
    if (req.file) {
        listingData.image = {
            url: req.file.path,       // Cloudinary URL
            filename: req.file.filename
        };
    }

    const listing = new Listing(listingData);
    await listing.save();

    req.flash("success", "Listing created successfully!");
    res.redirect("/listings");
};


// EDIT form
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ExpressError(400, "Invalid listing ID");
    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found.");
    res.render("listings/edit", { listing });
};

// SHOW
module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ExpressError(400, "Invalid listing ID");

    const listing = await Listing.findById(id).populate({ path: 'reviews', populate: { path: 'author' } }).populate('owner');
    if (!listing) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }
    console.log(listing); // Debug log
    res.render("listings/show", { listing });
}
// UPDATE
/*
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ExpressError(400, "Invalid listing ID");
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true, runValidators: true });

    // If a new image was uploaded, update it
    if (req.file) {
        let url = req.file ? req.file.path : listing.image.url;
        let filename = req.file ? req.file.filename : listing.image.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${listing._id}`);
}
    */

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  const listingData = { ...req.body.listing }; // your nested fields

  // Add new image if uploaded
  if (req.file) {
    listingData.image = {
      url: req.file.path,
      filename: req.file.filename
    };
  }

  const listing = await Listing.findByIdAndUpdate(id, listingData, { new: true, runValidators: true });

  req.flash("success", "Listing updated successfully!");
  res.redirect(`/listings/${listing._id}`);
};


// DELETE
module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ExpressError(400, "Invalid listing ID");
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted successfully!");
    res.redirect("/listings");
}
