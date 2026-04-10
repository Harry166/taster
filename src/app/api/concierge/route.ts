import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const KimiOpenAI = new OpenAI({
  apiKey: process.env.KIMI_API_KEY,
  baseURL: 'https://api.moonshot.ai/v1',
});

function getDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180; 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export async function POST(req: Request) {
  try {
    const { intentText, lat, lng } = await req.json();

    // ----------------------------------------------------
    // PHASE 1: EXACT INTENT EXTRACTION VIA KIMI (MOONSHOT)
    // ----------------------------------------------------
    const extractionPrompt = `
      You are an expert culinary concierge.
      Parse the following user request and extract their dining preferences as a JSON object.
      User request: "${intentText}"
      Location context: ${lat && lng ? `User is at Lat: ${lat}, Lng: ${lng}.` : 'No exact GPS provided, rely on text if it contains a city/area.'}

      Return exactly this JSON format and nothing else:
      {
        "cuisine": "The primary cuisine they want (e.g. 'Italian', 'Sushi', 'Any')",
        "budget": "Price level ('PRICE_LEVEL_INEXPENSIVE', 'PRICE_LEVEL_MODERATE', 'PRICE_LEVEL_EXPENSIVE', 'PRICE_LEVEL_VERY_EXPENSIVE' or '')",
        "vibe": "Ambiance or vibe they seek",
        "occasion": "Special occasion (e.g., date night, anniversary, casual)",
        "dietary": "Any restrictions",
        "searchQuery": "A concise 3-4 word phrase to feed into Google Places API text search (e.g., 'cozy Italian dinner')"
      }`;

    const completion = await KimiOpenAI.chat.completions.create({
      model: "moonshot-v1-8k",
      messages: [{ role: "user", content: extractionPrompt }],
      temperature: 0.2,
    });

    let intent;
    try {
      const respText = completion.choices[0].message.content || "{}";
      const cleanText = respText.replace(/```json/g, "").replace(/```/g, "").trim();
      intent = JSON.parse(cleanText);
    } catch(e) {
      intent = { searchQuery: "dinner restaurant" };
    }

    // ----------------------------------------------------
    // PHASE 2: GOOGLE PLACES TEXT SEARCH (Sourcing & Photos)
    // ----------------------------------------------------
    const googleQuery = `${intent.searchQuery || intent.cuisine || 'restaurant'}`;
    const googlePayload: any = {
      textQuery: googleQuery,
      languageCode: "en"
    };

    if (lat && lng) {
      googlePayload.locationBias = {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: 10000 // meters -> ~6.2 miles
        }
      };
      googlePayload.routingParameters = {
        origin: { latitude: lat, longitude: lng }
      };
    }

    const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY;
    const googleResp = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_API_KEY!,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.priceLevel,places.rating,places.userRatingCount,places.photos,places.location,routingSummaries"
      },
      body: JSON.stringify(googlePayload)
    });

    const googleData = await googleResp.json();
    let rawPlaces = googleData.places || [];
    
    // Fallback if no results text search, try nearby search?
    // Let's just limit to Top 8 immediately to reduce Yelp calls
    rawPlaces = rawPlaces.slice(0, 8);

    if (rawPlaces.length === 0) {
      return NextResponse.json({ error: "No matches found nearby matching the description." }, { status: 404 });
    }

    // ----------------------------------------------------
    // PHASE 3: YELP FUSION API (The "Truth" Layer)
    // ----------------------------------------------------
    const YELP_API_KEY = process.env.YELP_API_KEY;
    const enrichedPlaces: any[] = [];

    // Process sequentially (or Promise.all) -> sequential to avoid rate limit spikes on Yelp
    for (let i = 0; i < rawPlaces.length; i++) {
      const place = rawPlaces[i];
      const name = place.displayName?.text || "";
      const pLat = place.location?.latitude;
      const pLng = place.location?.longitude;
      const routing = googleData.routingSummaries?.[i];

      if (!pLat || !pLng || !name) continue;

      try {
        const yelpUrl = new URL("https://api.yelp.com/v3/businesses/search");
        yelpUrl.searchParams.append("term", name);
        yelpUrl.searchParams.append("latitude", pLat.toString());
        yelpUrl.searchParams.append("longitude", pLng.toString());
        yelpUrl.searchParams.append("limit", "1");

        const yelpResp = await fetch(yelpUrl.toString(), {
          headers: {
             "Authorization": `Bearer ${YELP_API_KEY}`,
             "accept": "application/json"
          }
        });
        
        let dbRating = place.rating;
        let dbReviews = place.userRatingCount;
        let dbPrice = place.priceLevel === 'PRICE_LEVEL_INEXPENSIVE' ? '$' : (place.priceLevel === 'PRICE_LEVEL_MODERATE' ? '$$' : '$$$');
        let dbDistance = "Nearby";
        
        if (routing?.legs?.[0]?.distanceMeters) {
           const distMiles = (routing.legs[0].distanceMeters / 1609.34).toFixed(1);
           // Convert duration in seconds (e.g. "599s" -> 599) to minutes
           const durationSecs = parseInt(routing.legs[0].duration || "0");
           const durationMins = Math.round(durationSecs / 60);
           dbDistance = `${distMiles} miles • ${durationMins} min drive`;
        } else if (lat && lng && pLat && pLng) {
           dbDistance = `${getDistanceMiles(lat, lng, pLat, pLng).toFixed(1)} miles away`;
        }
        
        let dbCuisine = intent.cuisine || "Restaurant";

        if (yelpResp.ok) {
           const yelpData = await yelpResp.json();
           const business = yelpData.businesses?.[0];
           
           if (business) {
             dbRating = business.rating || place.rating;
             dbReviews = business.review_count || place.userRatingCount;
             dbPrice = business.price || dbPrice;
             dbCuisine = business.categories?.map((c: any) => c.title).join(", ") || dbCuisine;
           }
        }

        enrichedPlaces.push({
           id: place.id,
           name: name,
           rating: dbRating,
           reviewCount: dbReviews,
           priceLevel: dbPrice,
           distance: dbDistance,
           cuisine: dbCuisine,
           photoName: place.photos?.[0]?.name // Keep Google Photo reference
        });

      } catch (err) {
        // Just skip enrichment logic if yelp fetch fails
        enrichedPlaces.push({
           id: place.id,
           name: name,
           rating: place.rating,
           reviewCount: place.userRatingCount,
           priceLevel: '$$',
           distance: "Local",
           cuisine: intent.cuisine || "Specialty",
           photoName: place.photos?.[0]?.name // Keep Google Photo reference
        });
      }
    }

    // Sort by fame (review count) before sending to AI for ranking
    enrichedPlaces.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));

    // ----------------------------------------------------
    // PHASE 4: KIMI K2 RANKING & EDITORIAL REASONING
    // ----------------------------------------------------
    const rankPrompt = `
      You are Taster, an elite Michelin-level culinary concierge. 
      The user originally requested: "${intentText}".
      
      Here is a list of potential restaurant matches nearby. 
      IMPORTANT: Prioritize "famous and established" restaurants—those with high review counts and long-standing reputations—while still ensuring they match the user's specific vibe and cuisine request.
      
      Matches (Sorted by popularity/review count):
      ${JSON.stringify(enrichedPlaces, null, 2)}

      Step 1: Filter and Select the absolutely best 3 to 5 restaurants from this list. Favor local legends and established favorites that match the vibe, budget, and occasion. 
      Step 2: Generate appealing signature "key dishes" for them based on their cuisine.
      Step 3: Write a 1-2 sentence personalized explanation for EACH, explaining WHY this specific place uniquely fits their request, highlighting its "established" status where applicable. 
      Output in a highly editorial, magazine-like, warm, authoritative, tactile tone.

      Return EXACTLY A JSON ARRAY. The schema for EACH object MUST be:
      {
        "id": "Matching the 'id' from the provided list",
        "keyDishes": ["dish1", "dish2", "dish3"],
        "aiExplanation": "Your editorial explanation."
      }
      ONLY output the JSON array, with no other formatting or text.
    `;

    const rankCompletion = await KimiOpenAI.chat.completions.create({
      model: "moonshot-v1-8k",
      messages: [{ role: "user", content: rankPrompt }],
      temperature: 0.4
    });

    let selectedRefs = [];
    try {
      const respText = rankCompletion.choices[0].message.content || "[]";
      const cleanText = respText.replace(/```json/g, "").replace(/```/g, "").trim();
      selectedRefs = JSON.parse(cleanText);
    } catch(e) {
      console.error("Failed to parse Kimi ranking", e);
      selectedRefs = enrichedPlaces.slice(0, 3).map((p: any) => ({
        id: p.id,
        keyDishes: ["Chef's Selection", "Seasonal Specialties"],
        aiExplanation: "Chosen for its exceptional local reputation and alignment with your taste preferences."
      }));
    }

    // Combine everything
    const finalResults = selectedRefs.map((ref: any, idx: number) => {
      const basePlace = enrichedPlaces.find(p => p.id === ref.id) || enrichedPlaces[idx];
      
      let photoUrl = "";
      if (basePlace?.photoName) {
         photoUrl = `https://places.googleapis.com/v1/${basePlace.photoName}/media?maxHeightPx=1000&maxWidthPx=1000&key=${GOOGLE_API_KEY}`;
      } else {
         photoUrl = "https://images.unsplash.com/photo-1414235077428-338988a2e8c0?q=80&w=2070&auto=format&fit=crop";
      }

      return {
        id: basePlace?.id || `fallback-${idx}`,
        name: basePlace?.name || "Premium Restaurant",
        distance: basePlace?.distance || "Nearby",
        priceLevel: basePlace?.priceLevel || "$$",
        rating: basePlace?.rating || 4.5,
        reviewCount: basePlace?.reviewCount || 150,
        keyDishes: ref.keyDishes,
        photoUrl: photoUrl,
        aiExplanation: ref.aiExplanation,
        cuisine: basePlace?.cuisine || "Cuisine"
      };
    });

    return NextResponse.json({ results: finalResults });

  } catch (error: any) {
    console.error("Concierge Error:", error);
    return NextResponse.json({ error: error.message || "An error occurred fetching recommendations." }, { status: 500 });
  }
}
