

async function test() {
  const googlePayload = { 
    textQuery: "Italian restaurant", 
    languageCode: "en",
    locationBias: { circle: { center: { latitude: 37.7749, longitude: -122.4194 }, radius: 5000 } },
    routingParameters: { origin: { latitude: 37.7749, longitude: -122.4194 } }
  };

  const googleResp = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY || "",
      "X-Goog-FieldMask": "places.displayName,routingSummaries"
    },
    body: JSON.stringify(googlePayload)
  });

  const googleData = await googleResp.json();
  console.log("Google Data:", JSON.stringify(googleData, null, 2));
}

test().catch(console.error);

