Drop photos here. Name them <Place>_<number>, e.g.:
  Lima_01.jpg, Lima_02.jpg, Cusco_01.jpg, Arequipa_01.jpg, Food_01.jpg, Festival_01.jpg
Optional: add a note in the filename for the subject, e.g. Lima_03_miraflores-cliffs.jpg
Anything here is NOT published; Claude picks the best and processes them into the site.
Note the source (Pinterest pin URL / original photographer) in sources.txt, one line per file.

RESTAURANT PHOTOS (Lima/Restaurants/)
  Name each file after the restaurant, e.g. Maido_01.jpg. Claude crops them to 4:3, grades them and
  publishes them as the card photo and the photo on the restaurant's page (script: scripts/grade-restaurant-photos.py).
  Photos can come from the restaurant's own website or press page. Many restaurants share press images
  for a listing, but ask for written permission first and note the page URL and the contact in sources.txt.
  A photo only shows on the live site once its listing has "imageCleared: true" (and "imageCredit" if the
  restaurant asks for a credit line). Until then it shows in drafts mode only.

CAFÉ PHOTOS (Lima/Cafes/)
  Same rules as restaurants. Name each file after the café, e.g. Monotono_01.jpg. Claude adds a line to
  CAFE_PHOTOS in scripts/grade-restaurant-photos.py and runs it with --cafes; output goes to
  public/images/cafes/<listing-id>.webp. Gated by "imageCleared: true" exactly like restaurants.
