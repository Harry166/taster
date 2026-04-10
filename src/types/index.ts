export interface Restaurant {
  id: string;
  name: string;
  distance: string;
  priceLevel: string;
  rating: number;
  reviewCount: number;
  keyDishes: string[];
  photoUrl: string;
  aiExplanation: string;
  cuisine: string;
}

export interface ConciergeState {
  step: "IDLE" | "LOCATING" | "ANALYZING" | "SEARCHING" | "CURATING" | "RESULTS";
  intentText: string;
  location: { lat: number; lng: number } | null;
  results: Restaurant[];
  error: string | null;
}
