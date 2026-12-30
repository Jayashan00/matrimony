# Photographs

Every decorative photograph on the site is a free stock photograph of a Sri Lankan wedding from
[Pexels](https://www.pexels.com). They are listed in `src/photos.ts` and are loaded from Pexels'
own image address, cropped to the size each place needs.

Pexels photographs are free to use; credit is not required but is given here with thanks.

## Rules for these photographs

- They are **decoration only**. The people in them are not members of this site.
- Never use one as an ad's profile picture.
- Never show one as a couple who married through the site.
- A locked profile picture shows a blur made from a stock portrait fetched at 24 x 30 pixels,
  far too small to recognise anyone. It is never made from the member's own photo.

## Where each one is used

| Place | Pexels photo | By (Pexels name) |
|---|---|---|
| Home, first screen (left) | https://www.pexels.com/photo/barefooted-bride-and-groom-9132610/ | sithija |
| Home, first screen (middle) | https://www.pexels.com/photo/sri-lankan-traditional-wedding-couple-photoshoot-capturing-the-beauty-of-a-timeless-tradition-18151834/ | wdjanuradha |
| Home, first screen (right) | photo 16426612 | Kushan Perera |
| Home, "our promise" | https://www.pexels.com/photo/sinhalese-woman-helping-daughter-before-traditional-wedding-ceremony-6490259/ | x-l |
| Photo wall | https://www.pexels.com/photo/photo-of-the-newlyweds-11207445/ | Kushan Perera |
| Photo wall | https://www.pexels.com/photo/a-couple-wearing-a-traditional-clothing-12204880/ | geeth |
| Photo wall | https://www.pexels.com/photo/married-couple-looking-at-each-other-near-a-tree-14058916/ | Kushan Perera |
| Photo wall | photos 9143227, 9143228 | sanjaya |
| Photo wall | photos 16426619, 16426613, 16426617 | Kushan Perera |
| Photo wall | photo 9511858 | sithija |
| Photo wall | photo 19984917 | kanishkamg |
| Photo wall | https://www.pexels.com/photo/musical-ritual-with-drum-and-dance-during-sinhalese-traditional-wedding-6490258/ | x-l |
| Photo wall, About banner | https://www.pexels.com/photo/group-of-people-standing-on-green-grass-field-9812641/ | wdjanuradha |
| Wedding card cover (hands) | https://www.pexels.com/photo/people-doing-a-wedding-tradition-5175687/ | sanka-sumedha |
| Wedding card cover (flowers) | https://www.pexels.com/photo/flower-bouquet-held-by-a-person-13400840/ | himal |
| Wedding card cover (bride from behind) | photo 18151839 | wdjanuradha |
| Search banner | photo 9143229 | sanjaya |
| Blur stand-ins (24 x 30 px) | photos 17312932, 11563688, 9455629, 14001192, 18151835, 18151829, 9333028, 17216589 | bride-collection, sithija, Kushan Perera, wdjanuradha, ranabahu94, ra-binara-pradeep |

A photo given by number opens at `https://www.pexels.com/photo/NUMBER/`.

## Using your own photographs

1. Put the files in `public/photos` (tall photos, about 4:5, suit most places).
2. In `src/photos.ts`, replace a line with the path, for example `'/photos/hero-1.jpg'`.
3. The first-screen photo and the "our promise" photo can also be uploaded in Admin > Settings.

Keeping your own copies also means the site does not depend on Pexels being reachable.
