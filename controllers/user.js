const User  = require("../models/user");
const wrapAsync = require("../utils/wrapsync");
const ExpressError = require("../utils/ExpressError");
const mongoose = require("mongoose");

module.exports.renderRegister = (req, res) => {
    res.render("users/signup.ejs");
}
module.exports.register = wrapAsync(async (req, res, next) => {
    const { email, username, password } = req.body;
    const newUser = new User({ email, username }); // ✅ Uppercase
    try {
        const registeredUser = await User.register(newUser, password);

        // Make req.login a promise so errors can be caught in try/catch
        await new Promise((resolve, reject) => {
            req.login(registeredUser, err => {
                if (err) return reject(err);
                resolve();
            });
        });

        req.flash("success", "Welcome to Majorp!");
        res.redirect("/listings");

    } catch (e) {
        req.flash("error", e.message);
        return res.redirect("/signup"); // Only one redirect
    }
});



module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
}

module.exports.login = (req, res) => {
    req.flash("success", "Welcome back!");
    const redirectUrl = res.locals.returnTo || "/listings";
    delete req.session.returnTo;    
    res.redirect(redirectUrl); 
};


module.exports.logout = (req, res, next) => {
    req.logout(function(err) {
        if (err) { return next(err); }
        req.flash("success", "Goodbye!");
        res.redirect("/listings");
    }
    );
}


