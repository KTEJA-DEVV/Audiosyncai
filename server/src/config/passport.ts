import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as SpotifyStrategy } from 'passport-spotify';
import User from '../models/User.model';
import { generateToken } from '../utils/jwt';
import config from './index';

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
if (config.oauth.google.clientId && config.oauth.google.clientSecret) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.oauth.google.clientId,
        clientSecret: config.oauth.google.clientSecret,
        callbackURL: config.oauth.google.callbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user exists with this OAuth ID
          let user = await User.findOne({
            oauthProvider: 'google',
            oauthId: profile.id,
          });

          if (user) {
            // Update last login
            user.lastLoginAt = new Date();
            await user.save();
            return done(null, user);
          }

          // Check if user exists with this email
          const existingUser = await User.findByEmail(profile.emails?.[0]?.value || '');
          if (existingUser) {
            // Link OAuth to existing account
            existingUser.oauthProvider = 'google';
            existingUser.oauthId = profile.id;
            existingUser.lastLoginAt = new Date();
            await existingUser.save();
            return done(null, existingUser);
          }

          // Create new user
          user = new User({
            email: profile.emails?.[0]?.value || '',
            username: profile.displayName || profile.id,
            oauthProvider: 'google',
            oauthId: profile.id,
            avatar: profile.photos?.[0]?.value,
            isVerified: true, // OAuth emails are verified
            lastLoginAt: new Date(),
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

// GitHub OAuth Strategy
if (config.oauth.github.clientId && config.oauth.github.clientSecret) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: config.oauth.github.clientId,
        clientSecret: config.oauth.github.clientSecret,
        callbackURL: config.oauth.github.callbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({
            oauthProvider: 'github',
            oauthId: profile.id.toString(),
          });

          if (user) {
            user.lastLoginAt = new Date();
            await user.save();
            return done(null, user);
          }

          // Check if user exists with this email (GitHub may not provide email)
          const email = profile.emails?.[0]?.value || `${profile.username}@github.local`;
          const existingUser = await User.findByEmail(email);
          if (existingUser) {
            existingUser.oauthProvider = 'github';
            existingUser.oauthId = profile.id.toString();
            existingUser.lastLoginAt = new Date();
            await existingUser.save();
            return done(null, existingUser);
          }

          user = new User({
            email,
            username: profile.username || profile.id.toString(),
            oauthProvider: 'github',
            oauthId: profile.id.toString(),
            avatar: profile.photos?.[0]?.value,
            isVerified: false,
            lastLoginAt: new Date(),
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

// Spotify OAuth Strategy
if (config.oauth.spotify.clientId && config.oauth.spotify.clientSecret) {
  passport.use(
    new SpotifyStrategy(
      {
        clientID: config.oauth.spotify.clientId,
        clientSecret: config.oauth.spotify.clientSecret,
        callbackURL: config.oauth.spotify.callbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({
            oauthProvider: 'spotify',
            oauthId: profile.id,
          });

          if (user) {
            user.lastLoginAt = new Date();
            await user.save();
            return done(null, user);
          }

          // Spotify doesn't provide email, use display name
          const email = profile.emails?.[0]?.value || `${profile.id}@spotify.local`;
          const existingUser = await User.findByEmail(email);
          if (existingUser) {
            existingUser.oauthProvider = 'spotify';
            existingUser.oauthId = profile.id;
            existingUser.lastLoginAt = new Date();
            await existingUser.save();
            return done(null, existingUser);
          }

          user = new User({
            email,
            username: profile.displayName || profile.id,
            oauthProvider: 'spotify',
            oauthId: profile.id,
            avatar: profile.photos?.[0]?.value,
            isVerified: false,
            lastLoginAt: new Date(),
          });

          await user.save();
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

export default passport;

