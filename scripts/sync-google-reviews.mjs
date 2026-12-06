import fs from "node:fs";
import path from "node:path";

const OUTPUT_PATH = path.resolve("public", "google-reviews.json");
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

if (!API_KEY || !API_KEY.trim()) {
  console.log(
    "[sync-google-reviews] Aucune clé GOOGLE_PLACES_API_KEY détectée. Le fichier public/google-reviews.json existant est conservé tel quel."
  );
  process.exit(0);
}

async function syncReviews() {
  const endpoint = "https://places.googleapis.com/v1/places:searchText";
  const body = {
    textQuery: "FERHAT HOCINE 07 Allée Eugène Labiche 94310 Orly",
    languageCode: "fr"
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY.trim(),
      "X-Goog-FieldMask":
        "places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.reviews"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erreur Google Places API (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const place = data?.places?.[0];

  if (!place) {
    console.warn("[sync-google-reviews] Aucune fiche Google trouvée pour la requête. Aucun changement appliqué.");
    return;
  }

  let existing = {};
  if (fs.existsSync(OUTPUT_PATH)) {
    existing = JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf-8"));
  }

  const formattedReviews = Array.isArray(place.reviews)
    ? place.reviews.slice(0, 5).map((rev) => ({
        author: rev.authorAttribution?.displayName || "Client Google",
        rating: typeof rev.rating === "number" ? rev.rating : 5,
        date: rev.relativePublishTimeDescription || "Récent",
        text: rev.text?.text || rev.originalText?.text || ""
      }))
    : existing.reviews || [];

  const updated = {
    businessName: place.displayName?.text || existing.businessName || "FERHAT HOCINE",
    address: place.formattedAddress || existing.address || "07 All. Eugène Labiche, 94310 Orly",
    rating: typeof place.rating === "number" ? place.rating : existing.rating || 5.0,
    userRatingCount:
      typeof place.userRatingCount === "number"
        ? place.userRatingCount
        : existing.userRatingCount || formattedReviews.length,
    googleMapsUrl: existing.googleMapsUrl || "https://maps.app.goo.gl/WnBchRtWibUntRxD6?g_st=ic",
    lastUpdated: new Date().toISOString().split("T")[0],
    reviews: formattedReviews
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(updated, null, 2) + "\n", "utf-8");
  console.log(
    `[sync-google-reviews] Mise à jour réussie : ${updated.rating}/5 (${updated.userRatingCount} avis).`
  );
}

syncReviews().catch((err) => {
  console.error("[sync-google-reviews] Échec :", err.message);
  process.exit(1);
});
