const express = require('express');
const passport = require('passport');
const YandexStrategy = require('passport-yandex').Strategy;
const path = require('path');
require('dotenv').config();

function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/');
}

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((obj, done) => {
    done(null, obj);
});

passport.use(new YandexStrategy({
        clientID: process.env.YANDEX_CLIENT_ID,
        clientSecret: process.env.YANDEX_CLIENT_SECRET,
        callbackURL: "https://gronik4.github.io/api-yandex-id-iab/auth/yandex/callback"
    },
    (accessToken, refreshToken, profile, done) => {
        console.log('new YandexStrategy');
        process.nextTick(() => {
            return done(null, profile);
        });
    }
));



const app = express();
app.use(require('cookie-parser')());
app.use(require('express-session')({
    secret: process.env.COOKIE_SECRET || "COOKIE_SECRET",
}));

app.use(passport.initialize());
app.use(passport.session());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/profile',
    isAuthenticated,
    (req, res) => {
        console.log('/profile');
        res.json({user: req.user}); 
    },
);

app.get('/auth/yandex',
    ()=> console.log('/auth/yandex'),
    passport.authenticate('yandex'),
);

app.get('/auth/yandex/callback',
    passport.authenticate('yandex', {failureRedirect: '/'}),
    (req, res) => {
        console.log('/auth/yandex/callback');
        res.sendFile(path.join(__dirname, 'index.html'));
    }
);

app.get('/logout', (req, res)=> {
    req.session.destroy(()=> {
        res.clearCookie('connect.sid');
        res.redirect('/')
    })
})


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`server start http://localhost:${PORT}`)
});