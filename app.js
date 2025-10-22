if (process.env.NODE_ENV !== "production") {
  console.log("Loading dev environment variables");
  require("dotenv").config();
}

// ================== IMPORTS ==================
const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const path = require("path");
const ejsMate = require("ejs-mate");
const reviewsRouter = require("./routes/review");
const listingRouter = require("./routes/listing");
const userRouter = require("./routes/user");
const ExpressError = require("./utils/ExpressError");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");
const { saveRedirectTo } = require("./middleware");

// ================== APP CONFIG ==================
const app = express();
const port = process.env.PORT || 3000;
const dburl = process.env.atlasdb_URI;

// ================== DB CONNECTION ==================
mongoose.connect(dburl)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Error connecting to MongoDB:", err));

// ================== VIEW ENGINE ==================
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ================== MIDDLEWARE ==================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// ================== SESSION STORE ==================
const store = MongoStore.create({
  mongoUrl: dburl,
  crypto: { secret: process.env.SECRET },
  touchAfter: 24 * 3600
});

store.on("error", e => console.log("SESSION STORE ERROR", e));

app.use(session({
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

app.use(flash());

// ================== PASSPORT CONFIG ==================
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ================== FLASH & RETURN URL ==================
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  next();
});

app.use(saveRedirectTo);

// ================== ROUTES ==================
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/listings", listingRouter);
app.use("/", userRouter);

// ================== ROOT ROUTE ==================
app.get("/", (req, res) => {
  res.redirect("/listings"); // or render a homepage
});

// ================== 404 HANDLER ==================
app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Route not found"));
});

// ================== GLOBAL ERROR HANDLER ==================
app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;
  if (!err.message) err.message = "Something went wrong";
  res.status(statusCode).render("error", { error: err, message: err.message });
});

// ================== SERVER ==================
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
