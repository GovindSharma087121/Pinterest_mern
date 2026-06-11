var express = require('express');
var router = express.Router();
const userModel = require("./users");
const postModel = require("./posts");
const passport = require("passport");
const localStrategy = require("passport-local"); // user login by this
const upload = require("./multer");

passport.use(new localStrategy(userModel.authenticate())); // user login by this


/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('register', { title: 'Express' });
});

router.get("/profile", isLoggedIn, async function (req, res, next) {

  const user = await userModel.findOne({ username: req.session.passport.user }).populate("posts");

  console.log(user);

  res.render("profile", { user });
}) // isloggedIn will check is user logined or not if not this page will not open it

router.get("/login", function (req, res, next) {
  res.render("login", { error: req.flash("error") });
})

router.get("/feed", function (req, res, next) {
  res.render("feed");
})

router.post("/register", async function (req, res, next) {
  const { username, fullname, email } = req.body;

  const userData = new userModel({
    username,
    fullname,
    email,
  });

  userModel.register(userData, req.body.password).then(function () {
    passport.authenticate("local")(req, res, function () {
      res.redirect("/login");
    });
  });
});

router.post("/upload", isLoggedIn, upload.single("file"), async function (req, res, next) {

  if (!req.file) {
    return res.status(404).send("No file uploaded");
  }

  const user = await userModel.findOne({ username: req.session.passport.user });

  const post = await postModel.create({
    imageText: req.body.filecaption,
    image: req.file.filename,
    user: user._id,
  });

  user.posts.push(post._id); // To push post id in user's model's post array
  await user.save();

  res.redirect("/profile");
})

router.post("/login", passport.authenticate("local", {
  successRedirect: "/profile",
  failureRedirect: "/login",
  failureFlash: true,
}))

router.get("/logout", function (req, res, next) {
  req.logout(function (err) {
    if (err) { return next(err); }
    res.redirect("/");
  });
});

function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/login");
}

module.exports = router;
