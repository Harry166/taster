import { Restaurant } from "../types";

export const mockRestaurants: Restaurant[] = [
  {
    id: "r1",
    name: "Osteria della Pace",
    distance: "8 min away",
    priceLevel: "$$$",
    rating: 4.8,
    reviewCount: 421,
    cuisine: "Italian",
    keyDishes: ["Truffle Pappardelle", "Burrata", "Barolo Wine"],
    photoUrl: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=2070&auto=format&fit=crop",
    aiExplanation: "Chosen because it matches your desire for a quiet, intimate Italian dinner. The warm lighting and standout truffle pasta align perfectly with your date night vibe."
  },
  {
    id: "r2",
    name: "Soko Izakaya",
    distance: "12 min away",
    priceLevel: "$$",
    rating: 4.6,
    reviewCount: 312,
    cuisine: "Japanese",
    keyDishes: ["Yakitori", "Spicy Tuna Crispy Rice", "Matcha Mille Crepe"],
    photoUrl: "https://images.unsplash.com/photo-1542314831-c6a4d14293f0?q=80&w=2212&auto=format&fit=crop",
    aiExplanation: "A lively but focused environment with excellent small plates. We prioritized this since you mentioned a desire for distinct flavors without feeling overly formal."
  },
  {
    id: "r3",
    name: "The Gilded Fork",
    distance: "15 min away",
    priceLevel: "$$$$",
    rating: 4.9,
    reviewCount: 856,
    cuisine: "New American",
    keyDishes: ["Dry Aged Ribeye", "Smoked Oysters", "Duck Fat Potatoes"],
    photoUrl: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop",
    aiExplanation: "An extraordinary culinary experience that ranks at the top for local special occasions. Its impeccable service validates the higher price point for your anniversary."
  }
];
