# Photo credits

All photos here are free stock photos, used as placeholders until the brand has its own shoot.
Unsplash photos are free to use under the [Unsplash License](https://unsplash.com/license) and
Pexels photos under the [Pexels License](https://www.pexels.com/license/).

Folders:

- `products/`: one photo per product.
- `categories/`: the photo of each home-page category tile.
- `menu/`: the small thumbnails shown in the menu (used nowhere else).
- `banners/`: the bridal promo and the newsletter card.
- `instagram/`: the six photos of the home-page Instagram section.
- `hero/`: the home-page slideshow.

**Every photo is used exactly once on the website.** There are no crops, hover copies or
re-used pictures: a category card, banner or Instagram tile never repeats a product photo, and
no product photo is used for a second product. `sources.txt` lists every file with the photo it
came from and the photographer, and each source photo appears only once. To replace a photo,
save the new picture under the same file name (or change the path in `server/seed/data.js`,
`client/src/data/site.js` or the page that uses it).

`sources.txt` format: `<file> <photo id> <photographer>`. Unsplash ids open at
`https://unsplash.com/photos/<id>`; `pexels-<n>` ids open at `https://www.pexels.com/photo/<n>/`.

Photographers (Unsplash): Shireen Lakdawala, Muneeb Malhotra, Naeem Ad, IMANA, Dhruv Vishwakarma,
Muhammad Abdullah, Dollar Gill, SKG Photography, Aydin Sefidi, Gemilang Sinuyudhan,
Apostolos Vamvouras, Zulfugar Karimov, Talha Hadi, iKshana Productions, Naseebo, Bulbul Ahmed,
Ardy Arjun, Soban Ahmed, nikhil uttam, The Artist Studio, faizan khan.

Photographers (Pexels): Muneeb Malhotra, Ilya Komov, MK ., Travel with Lenses, Antonio Friedemann, Edwin Malca Cerna,
Jonhy Avagnina, iddea photo, Galina Yarovaya., Maide Arslan, PSRVSKY PI, Ilyasick Photo,
Alexander Kuzmin, Ines Pavao, Darya Grey_Owl, Jeff Denlea.
