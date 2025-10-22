const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapsync");
const { saveRedirectTo } = require("../middleware");
const userController = require("../controllers/user");


router.route("/signup")
     .get(userController.renderRegister)
      .post(wrapAsync(userController.register)  
     )

router.route("/login")
      .get(userController.renderLogin)
        .post(saveRedirectTo, passport.authenticate("local", {  
            failureFlash: true,
            failureRedirect: "/login"
        }), userController.login);




// LOGOUT ROUTE
router.get("/logout", userController.logout);

module.exports = router;
