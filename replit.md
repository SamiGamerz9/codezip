# SG Games

A gaming studio website with admin panel, game store, and individual game detail pages.

## Run & Operate
- **Start**: `python3 -m http.server 5000` (static file server on port 5000)
- No build step required — pure HTML/CSS/JS

## Stack
- HTML5, CSS3, Vanilla JavaScript
- Firebase Firestore + Auth (for users, comments, notifications)
- localStorage for admin game data

## Where things live
- `index.html` — Home page
- `game-store.html/js/css` — Game store listing
- `game-detail.html/js/css` — Individual game page
- `admin.html/js/css` — Admin panel (login protected)
- `firebase-config.js` — Firebase setup
- `navbar-auth.js` — Shared auth navbar logic
- `profile.html/js/css` — User profile page

## Architecture decisions
- Games stored in `localStorage` key `sg_admin_games`, also synced to Firestore `games` collection
- Admin auth uses email + password stored in localStorage (not Firebase Auth)
- Game detail page reads `game.logo` for logo display (separate from `game.cover` which is used as hero background)
- Trailer/images sections only render on game detail page if URLs are provided
- "Published by Studio" divider and badge removed from game store cards

## Wishlist Feature
- Stored in `localStorage` key `sg_wishlist` as array of game objects `{ id, title, cover, price, genre, desc, status }`
- Heart button on game detail hero (toggle add/remove, animates on click, "Wishlisted" label when active)
- Heart overlay button on admin-added game store cards (bottom-right of cover image)
- Wishlist nav icon (pink heart circle) with count badge in navbar on game-store + game-detail + wishlist pages
- Dedicated `wishlist.html` page showing all saved games as cards with remove + view buttons
- "Clear Wishlist" button on wishlist page

## Product
- Admin can add games with: logo URL, title, description, tags, release date, genre, platforms, trailer (YouTube), screenshots, bundles, price, story, events, system requirements (Game Rating field removed)
- Game detail hero shows 3 separate tag rows: Row 1 = Status + Game Tags + Date + Review Rating | Row 2 = Genre tags (labeled) | Row 3 = Platform tags (labeled, purple)
- Admin games section shows card grid (cover image, logo, status badge, genre, price, platform, edit/delete) instead of a table
- Wishlist requires login — unauthenticated clicks show toast and redirect to login.html (applies to both game-detail and game-store)
- Admin users section loads all users from Firestore `users` collection; dashboard user count reflects actual Firestore count
- Game detail page shows all sections in order: hero (logo/title/desc/tags) → trailer → images → bundles → price → story → reviews → events → system requirements → comments
- Users can post comments and reviews (with star ratings) on game pages

## User preferences
- Files in HTML, CSS, JavaScript only — no frameworks
- No "Published by Studio" text on game cards or game pages
- No hardcoded extra text in description or story sections — only what admin types

## Admin Home Games
- "Home Games" section in admin panel (sidebar nav) manages cards shown on index.html "Our Games" section
- Stored in `localStorage` key `sg_home_games` as array of objects `{ id, title, desc, cover, price, badge, link }`
- Admin can add/edit/delete cards via modal form (title, desc, cover URL, price label, badge, link URL)
- Badge options: New, Hot, Free, Soon, Beta
- index.html `script.js` reads `sg_home_games` to render the section dynamically
- Empty state shown when no cards exist

## Store Page Feature
- `sg_store_featured` (localStorage) — hero banner: `{ title, desc, price, badge, buyLink, detailLink, bgImage }`
- `sg_store_cards` (localStorage) — store game cards array: `{ id, title, desc, cover, genre, price, oldPrice, badge, category, link }`
- Admin "Store Page" section controls both; seeded with default 6 games + Shadow Realm featured on first load
- game-store.html hero + games-grid fully dynamic (no hardcoded cards)
- `sg_admin_games` cards still shown separately below store cards (detail-page games)
- Badge options: New, Hot, Free, Sale, Beta, Soon
- Category used for filter tabs: action, rpg, strategy, free (or combos like "action rpg")

## Gotchas
- Logo URL fix: `game.logo` (not `game.cover`) is used for the logo area in hero
- Trailer only shows if YouTube URL provided; images only show if URLs filled
- Story section shows only admin-typed text, no extra filler text
