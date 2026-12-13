# Social Media App

A small social network front end built with **HTML, CSS and vanilla JavaScript**. It started as a course project in Front End Development and grew into a working, responsive app. There is no backend: everything you do is saved in your browser (`localStorage`), so it survives a page refresh.

**Live demo:** https://valhok99.github.io/Social-media-App/

![Feed on desktop](docs/screenshots/desktop-feed.jpg)

<p>
  <img src="docs/screenshots/mobile-login.jpg" alt="Login on mobile" width="240" />
  <img src="docs/screenshots/mobile-feed.jpg" alt="Feed on mobile" width="240" />
  <img src="docs/screenshots/mobile-profile.jpg" alt="Profile on mobile" width="240" />
</p>

## Features

**Feed**
- Create a post with a title, text and an image (resized in the browser before it is saved)
- Like / unlike posts, or double-click a photo to like it
- Add comments (Enter or the send button), like, reply to and delete your own comments
- Search posts by author, title or text
- Share a post (native share sheet on phones, copy link elsewhere) and open it from the link
- Post menu: copy link and delete your own posts
- "Read more" for long posts, notification badge, toast messages

**Login**
- Field validation with inline error messages
- Show / hide password, "Create an account" mode with stronger password rules
- "Remember me" keeps you signed in; the password itself is never stored

**Landing page**
- "Book now" forms with validation and a remembered booking

**Profile**
- Follow / unfollow (updates the follower count)
- Working tabs and a photo lightbox (arrow keys and Esc supported)

**Responsive design**
- Desktop: three columns with sticky sidebars
- Tablet: the right column is hidden
- Phone: one column, with the main navigation moved to a bottom bar
- Tested at 360, 390, 768, 1000 and 1440 px wide with no horizontal scrolling

## Tech

- Semantic HTML5, `<template>` elements for posts and comments
- CSS: Flexbox, Grid, custom properties, media queries, keyframe animations, `prefers-reduced-motion`
- JavaScript (ES2017+, no frameworks): event delegation, `localStorage` / `sessionStorage`, `FileReader` and `<canvas>` for image resizing, Clipboard and Web Share APIs
- User text is inserted with `textContent`, so typed HTML is shown as text and never runs
- [Bootstrap Icons](https://icons.getbootstrap.com/) and the [Poppins](https://fonts.google.com/specimen/Poppins) font

## Project structure

```
index.html              redirects to the login page (used by GitHub Pages)
session11-13/
  login.html            login / create account
  feed.html             main feed
  profile.html          user profile
  landingPage.html      event landing page with booking form
  recap.html            HTML/CSS recap from the course
  css/                  styles for each page
  profile.css           profile page styles
  js/
    common.js           storage helpers, current user, toast messages
    feed.js             feed logic
    login.js            login and sign-up validation
    landing.js          booking forms
    profile.js          follow, tabs, lightbox
  assets/, img/         images
docs/screenshots/       images used in this README
```

## Run it locally

No build step is needed. Either open `session11-13/login.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

To start over with the demo data, clear the site data for the page in your browser (or run `localStorage.clear()` in the console).

## Author

Valentin Bogdan Rusu
