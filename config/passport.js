const User = require('../modules/user.model.js');
const passport = require('passport');
const bcrypt = require('bcrypt');
require('dotenv').config();

const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;

// Local strategy for username/password
passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await User.findOne({ username: username });
    if (!user) return done(null, false, { message: 'Incorrect username.' });
    if (!user.password) return done(null, false, { message: 'No local password set for this account.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return done(null, false, { message: 'Incorrect password.' });

    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

// Google OAuth strategy
const callbackUrl = process.env.GOOGLE_CALLBACK_URL || `${process.env.BASE_URL || 'http://localhost:' + (process.env.PORT || 4222)}/auth/google/callback`;

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: callbackUrl
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Try to find existing user by googleID
    let user = await User.findOne({ googleID: profile.id });
    if (user) return done(null, user);

    // Create a username fallback from profile
    const username = profile.displayName || (profile.emails && profile.emails[0] && profile.emails[0].value.split('@')[0]) || `google_${profile.id}`;

    // Create new user
    user = new User({
      username: username,
      googleID: profile.id
    });
    await user.save();
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-password');
    done(null, user || false);
  } catch (err) {
    done(err);
  }
});