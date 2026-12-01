//requiring npm
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash")
const passport = require("passport");
const LocalStrategy = require("passport-local");
if (process.env.NODE_ENV != "production"){
  require('dotenv').config()
}

//adding js files
const User =  require("./model/user.js")
const Listing = require("./model/listing.js");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require("./model/review.js");
const listingRoute = require("./routes/listing.js")
const reviewRoute = require("./routes/review.js")
const userRoute = require("./routes/user.js")

//storing npm in variable
const app = express();

//accessing path
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsmate)
app.use(express.static(path.join(__dirname, "/public")));


//Mongoose
const dbUrl = process.env.ATLAS_DB_URL;

main()
  .then(() => {
    console.log("Connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });
async function main() {
  await mongoose.connect(dbUrl);
}

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600
});

store.on("error", (err)=>{
  console.log("ERROR in MONGO SESSION STORE",err);
})

const sessionOptions = {
  store,
  secret : process.env.SECRET,
  resave : false,
  saveUninitialized : true,
  cookie : {
    expires : Date.now() + 7 * 24 * 60 *  60 * 1000,
    maxAge :  7 * 24 * 60 *  60 * 1000,
    httpOnly : true
  }
};


//Express
app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  res.locals.formatImg = (img, width = null) => {
        const fallback = "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200";
        let url = typeof img === "string" ? img : img?.url;
        if (!url) return fallback;

        if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
        // 1. Change .heic / .heif at the end to .jpg so all browsers can display it
        url = url.replace(/\.(heic|heif)$/i, ".jpg");

        // 2. Compress and resize (use slashes between Cloudinary flags)
        if (!url.includes("/q_auto/")) {
            const transform = width ? `w_${width}/q_auto/f_auto` : "q_auto/f_auto";
            url = url.replace("/upload/", `/upload/${transform}/`);
        }
    }
        return url;
    };
  next();
})

app.get("/demouser", async(req, res) => {
  let fakeUser = new User ({
    email: "zigi@gmail.com",
    username : "delta-student"
  });

  let registeredUser = await User.register(fakeUser, "helloWorld");
  res.send(registeredUser)
})

app.use("/listings",listingRoute);
app.use("/listings/:id/reviews",reviewRoute);
app.use("/", userRoute)
//Error Handing
app.all(/(.*)/,(req, res, next) =>{
  next(new ExpressError(404, "Page is not found."));
});

app.use((err, req, res, next) => {
  // Added = 500 and = "Something went wrong" as safe defaults
  let { statusCode = 500, message = "Something went wrong" } = err;
  res.render("listings/error.ejs",{err});
  // res.status(statusCode).send(message);
});


app.listen(8080, () => {
  console.log("App is listenning to port 8080.");
});
