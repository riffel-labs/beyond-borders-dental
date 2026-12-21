# Standard: photos

Added Dec 21, 2026 (Jason). A good photo builds trust. A bad one slows the
page, looks fake, or breaks a patient's privacy. **Most pages need no photo.**

## Limits (the build fails above these)

| What | Limit |
|---|---|
| Photos per page | 3 (guides, treatments and cities: 1, under the heading) |
| Weight of one photo, biggest version | 150 KB (a phone gets about a third of that) |
| All photos on a page together | 300 KB |
| File kept in the repo | JPG or WebP, 1600 px on the long side, 800 KB |
| Hidden data (GPS location, camera, date) | none |
| Description (alt text) | 15 to 150 characters, says what it shows |

Phones get a smaller version automatically. Photos lower on the page load only
when the visitor gets near them.

## Which photos

**Good:** Terri, the towns and border crossings, clinic rooms with no name or
logo showing, real patients who said yes in writing.

**Never:**
- AI-made or heavily retouched people, teeth, clinics or results
- Before-and-after photos, or close-ups of treatment (they imply a promised
  result). Ask Jason if there is a real case for one
- Pictures from Google, social media, another website or a clinic's site
  without written permission
- A visible clinic name, sign, dentist's name, x-ray, chart or paperwork
- Text inside a picture: flyers, banners, price lists. Type it on the page
- Logos and badges (BBB, Forbes, dental associations) without permission
- Sliders, slideshows, background photos, GIFs, video

## Permission

Before adding a photo, ask Terri: **"Did you take this, or do you have
permission to publish it? Does everyone in it know it will be on the site?"**
For a patient: "Do you have that in writing?" Only a clear yes counts. Never
write the patient's name in the repo.

## How to add one (Claude does this)

1. Look at the photo. Check it against the lists above.
2. Ask the permission question.
3. Run `npm run photo:add -- <path to photo> <short-id>`. It turns, shrinks
   and strips the photo. **Never commit the original.**
4. List it in `src/assets/photos/photos.json`:

   ```json
   "algodones-main-street": {
     "file": "algodones-main-street.jpg",
     "alt": "Pedestrians on the main street of Los Algodones, near the border gate",
     "source": "terri",
     "permission": true,
     "confirmed": "2026-12-21"
   }
   ```

   `source` is `terri`, `patient`, `clinic` or `stock` (paid, licensed).
5. Show it: `photo: algodones-main-street` in the top block of a guide,
   treatment or city, or `<Photo id="algodones-main-street" />` in a page.
6. Look at the page on a phone width before saying it's ready.
