import React, { useState, useEffect } from "react";
import { Star, MapPin, ExternalLink, MessageSquarePlus, Quote, CheckCircle2 } from "lucide-react";
import { DRIVER_INFO } from "../data/taxiData";

function getInitials(name) {
  if (!name) return "C";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function GoogleReviewsSection() {
  const gm = DRIVER_INFO.googleMaps;

  const [reviewsData, setReviewsData] = useState({
    businessName: gm.businessName,
    address: gm.address,
    rating: gm.defaultRating,
    userRatingCount: gm.defaultReviewCount,
    googleMapsUrl: gm.shortUrl,
    lastUpdated: null,
    reviews: gm.fallbackReviews
  });

  useEffect(() => {
    let isMounted = true;
    fetch("./google-reviews.json", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de charger google-reviews.json");
        return res.json();
      })
      .then((data) => {
        if (isMounted && data && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviewsData({
            businessName: data.businessName || gm.businessName,
            address: data.address || gm.address,
            rating: typeof data.rating === "number" ? data.rating : gm.defaultRating,
            userRatingCount: typeof data.userRatingCount === "number" ? data.userRatingCount : data.reviews.length,
            googleMapsUrl: data.googleMapsUrl || gm.shortUrl,
            lastUpdated: data.lastUpdated || null,
            reviews: data.reviews
          });
        }
      })
      .catch(() => {
        // Conserve les avis de secours définis dans DRIVER_INFO.googleMaps
      });

    return () => {
      isMounted = false;
    };
  }, [gm]);

  const formattedRating = Number(reviewsData.rating || 5).toFixed(1).replace(".", ",");

  return (
    <section className="section google-reviews-section" id="avis-google">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Star size={15} fill="currentColor" /> Avis Google Vérifiés • Orly (94310)
          </span>
          <h2 className="section-title">
            Retrouvez <span className="text-gradient">Hocine Ferhat</span> sur Google Maps & Avis Clients
          </h2>
          <p className="section-desc">
            Consultez notre fiche officielle Google Maps, notre point d'attache à Orly et les retours vérifiés de nos
            passagers (aéroports, gares et trajets conventionnés CPAM).
          </p>
        </div>

        <div className="google-section-grid">
          {/* Colonne gauche : Carte Google Maps intégrée */}
          <div className="google-map-card">
            <div className="google-map-header">
              <div>
                <span className="google-map-category">{gm.category}</span>
                <h3>{reviewsData.businessName}</h3>
                <p>
                  <MapPin size={14} className="icon-gold" /> {reviewsData.address}
                </p>
              </div>
              <a
                href={reviewsData.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-map-external"
              >
                <span>Ouvrir dans Maps</span>
                <ExternalLink size={15} />
              </a>
            </div>

            <div className="google-map-frame-wrap">
              <iframe
                title="Localisation Google Maps Taxi Hocine Ferhat Orly"
                src={gm.embedUrl}
                className="google-map-iframe"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>

          {/* Colonne droite : Note globale & Avis Google */}
          <div className="google-reviews-panel">
            <div className="google-rating-header">
              <div className="google-rating-left">
                <div className="google-badge-g" aria-hidden="true">
                  G
                </div>
                <div>
                  <div className="google-score-row">
                    <span className="google-score-value">{formattedRating} / 5</span>
                    <div className="review-stars" aria-label={`Note moyenne ${formattedRating} sur 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={17} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                  </div>
                  <p className="google-review-count">
                    <CheckCircle2 size={14} className="icon-cpam" />
                    <span>
                      <strong>{reviewsData.userRatingCount} avis</strong> vérifiés sur Google
                      {reviewsData.lastUpdated ? ` • Mis à jour le ${reviewsData.lastUpdated}` : ""}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="google-reviews-list">
              {reviewsData.reviews.map((rev, idx) => (
                <article key={idx} className="google-review-card">
                  <div className="review-card-top">
                    <div className="review-author-group">
                      <div className="review-avatar">{getInitials(rev.author)}</div>
                      <div>
                        <strong className="review-author-name">{rev.author}</strong>
                        <span className="review-date">{rev.date}</span>
                      </div>
                    </div>
                    <div className="review-stars" aria-label={`${rev.rating || 5} étoiles sur 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={14}
                          fill={n <= (rev.rating || 5) ? "#f59e0b" : "none"}
                          color="#f59e0b"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="review-text">
                    <Quote size={14} className="review-quote-icon" />
                    {rev.text}
                  </p>
                </article>
              ))}
            </div>

            <div className="google-reviews-actions">
              <a
                href={reviewsData.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <ExternalLink size={17} />
                <span>Voir tous les avis sur Google</span>
              </a>
              <a
                href={reviewsData.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <MessageSquarePlus size={17} />
                <span>Laisser un avis Google</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
