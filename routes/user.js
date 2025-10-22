const express = require("express");
const router = express.Router();
const passport = require("passport");
const userController = require("../controllers/user");
const { saveRedirectTo } = require("../middleware");

// SIGNUP
router.route("/signup")
      .get(userController.renderRegister)
      .post(userController.register); // wrapAsync already inside controller

// LOGIN
router.route("/login")
      .get(userController.renderLogin)
      .post(saveRedirectTo, 
            passport.authenticate("local", { 
              failureFlash: true, 
              failureRedirect: "/login" 
            }),
            userController.login
      );

// LOGOUT
router.get("/logout", userController.logout);

module.exports = router;
