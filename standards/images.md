# Standard: photos

Added Dec 21, 2026 (Jason). Large images are the most common way a site gets
slow, and slow pages rank worse. A good photo still builds trust, so use few
and make them count.

## Limits (the checks flag anything above these)

| What | Limit |
|---|---|
| Photos per page | 6 (guides, treatments and cities: 1, under the heading) |
| Weight of one photo, biggest version | 150 KB (a phone gets about a third of that) |
| All photos on a page together | 300 KB |
| File kept in the repo | JPG or WebP, 1600 px on the long side, 800 KB |
| Hidden data (GPS location, camera, date) | none |
| Description (alt text) | 15 to 150 characters, says what it shows |

Phones get a smaller version automatically. Photos lower on the page load only
when the visitor gets near them.

## Which photos

Terri chooses. Help her choose well: real photos of her, the towns and the
border crossings build more trust than stock or AI-made ones. If she offers
ten, suggest the best two or three and say why (each one slows the page).

- No text inside a picture (flyers, price lists): Google and screen readers
  can't read it. Type it on the page.
- No sliders, background photos, GIFs or video: they are the slowest things a
  page can have, and few people use them.
- Ask once: "Did you take this, or do you have permission to use it? If there's
  a patient in it, did they agree?" Don't use photos taken from other websites.

## How to add one (Claude does this)

1. Look at the photo. Check it against the lists above.
2. Ask the permission question above.
3. Run `npm run photo:add -- <path to photo> <short-id>`. It turns, shrinks
   and strips the photo. **Never commit the original.**
4. List it in `src/assets/photos/photos.json`:

   ```json
   "algodones-main-street": {
     "file": "algodones-main-street.jpg",
     "alt": "Pedestrians on the main street of Los Algodones, near the border gate"
   }
   ```

5. Show it: `photo: algodones-main-street` in the top block of a guide,
   treatment or city, or `<Photo id="algodones-main-street" />` in a page.
6. Look at the page on a phone width before saying it's ready.
