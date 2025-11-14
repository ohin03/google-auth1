const express = require('express');
const cors = require('cors');
const ejs = require('ejs');
const app = express();
const User = require('./modules/user.model.js');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const passport = require('passport');
const session = require('express-session');
const MongoStore = require('connect-mongo');
require('./config/database.js');
require('./config/passport');
require('dotenv').config();


app.set('trust proxy', 1) // trust first proxy
app.use(session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true,
   store: MongoStore.create({
    mongoUrl: process.env.MONGOURL,
    collectionName: "sessions"
   }),
  // cookie: { secure: true }
}))


app.set("view engine", "ejs");
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(passport.initialize());
app.use(passport.session());

app.get('/', (req, res) => {
    res.render("index");
});

const checkLogedIn = (req, res, next) => {
    if(req.isAuthenticated()){
        return res.redirect("/profile")
    }
    next();
}

app.get('/login', checkLogedIn , (req, res) => {
    if(req.isAuthenticated()){
        res.render("profile");
    }
    res.render("login");
});

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile'] }));

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login', successRedirect: '/profile' }),
  function(req, res) {
    // Successful authentication, redirect home.
    res.redirect('/');
  });


const checkAuthenticated = (req, res, next) => {
    if(req.isAuthenticated()){
       return next();
    }
    res.redirect("/login")
}

app.get('/profile',checkAuthenticated, (req, res) => {
    res.render("profile", {username: req.user.username});
});

app.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).send('Error logging out');
        }
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).send('Error destroying session');
            }
            res.redirect('/');
        });
    });
});

module.exports = app;