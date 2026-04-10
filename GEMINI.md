Premium AI Location-Aware Restaurant Concierge (Next.js)

Design and develop a premium AI-powered, location-aware restaurant concierge web application using Next.js, delivering a world-class, editorial-grade UI/UX experience with a deeply intentional, non-generic design system.

This is not a search tool.

This is a:

high-end culinary decision engine that translates human desire into real-world dining choices near the user.

🧠 CORE SYSTEM ARCHITECTURE (MANDATORY)

The system must integrate three APIs as a unified intelligence layer:

🔵 1. Yelp Fusion API (Truth Layer)

Used for:

Ratings
Review count
Price level
Cuisine categories
Trust validation

Purpose:

“Is this place actually good?”

🟡 2. Google Places API (Experience Layer)

Used for:

Restaurant photos (critical for UX)
Location + coordinates
Ambience inference via visuals
Place metadata

Purpose:

“What does this place feel like?”

🧠 3. Kimi K2 API (Intent + Reasoning Engine)

Used for:

Parsing natural language queries
Extracting structured constraints:
cuisine
budget
vibe
dietary restrictions
occasion
Ranking logic refinement
Generating human-like explanations (“why this place fits you”)

Purpose:

“What does the user actually mean?”

📍 LOCATION-FIRST DESIGN RULE (ABSOLUTE)

All recommendations MUST:

Use user geolocation (browser GPS preferred)
Fallback to manual location input if denied
Always prioritize nearby restaurants first

Distance logic:

Default radius: 5–15 miles
Expand dynamically if results are sparse
Show travel time cues (walk / drive estimate)
🎨 DESIGN PHILOSOPHY (NO GENERIC UI ALLOWED)

This must feel like:

A hybrid of a Michelin guide, a modern editorial magazine, and a luxury concierge assistant.

NOT:

Yelp clone
Google Maps interface
Grid-based SaaS dashboard
🖋 Typography System
Primary: editorial serif (Canela / Editorial New / Tiempos-style)
Secondary: restrained sans-serif only for metadata
No system fonts allowed

Typography must feel:

tactile, intentional, and editorial—not digital

🎨 Color System

CSS variables required.

Direction:

espresso browns
bone / parchment whites
oxidized gold accents
muted olive or wine tones

Avoid:

tech blues
neon gradients
default gray SaaS palettes
🧱 Visual Language
Layered textures (paper grain, soft noise)
Subtle depth shadows (not harsh UI shadows)
Editorial spacing (large breathing room)
No flat white backgrounds
🎞 Motion System
Slow, cinematic transitions
Staggered content reveal for results
Hover states feel “physical” (lift, reveal, fade)

Avoid:

bouncy micro-interactions
playful SaaS animation styles
🧩 CORE USER FLOW
1. Intent Input (Primary Interface)

User writes natural language:

“I want a cozy Italian place with amazing pasta for a date night, not too expensive, within 10 minutes.”

Kimi K2 converts this into structured intent.

2. AI Processing Pipeline
Step 1 — Kimi K2

Extract:

cuisine
dish preference
budget
vibe
occasion
constraints
Step 2 — Google Places Query
Use lat/lng
Fetch nearby restaurants
Get photos + metadata
Step 3 — Yelp Enrichment
Match Google results to Yelp businesses
Pull:
ratings
reviews
price tier
category validation
Step 4 — AI Ranking Layer (Kimi K2)

Rank results using:

intent match score
rating + review quality
distance weighting
vibe inference from photos + reviews
3. Output (Curated Results)

Return:

3–7 restaurants max
NOT a list — a curated set

Each result includes:

Name
Distance (“8 min away”)
Price level
Key dishes
Yelp rating
Google photo preview

AI explanation:

“Chosen because it matches your desire for a quiet, intimate Italian dinner with standout pasta and warm lighting.”

🧱 COMPONENT ARCHITECTURE
Core Components
IntentComposer (hero input, editorial style)
LocationGate (permission + fallback UX)
RecommendationEngine
RestaurantCard (editorial spread style)
RestaurantDetailModal
RadiusControl
SavedLists

Each component must:

Avoid standard UI patterns
Feel like a designed editorial object
🧠 KIMI K2 ROLE (IMPORTANT)

Kimi K2 is NOT just chat.

It must function as:

Intent parser
Ranking assistant
Explanation generator
Edge-case resolver
⚠️ EDGE CASE HANDLING

No results:

“Nothing quite matches nearby. Expand your radius?”

Conflicting constraints:
Kimi explains tradeoffs clearly
Sparse areas:
Auto-expand radius intelligently
🖼 IMAGE + DATA FUSION RULE

Each restaurant card should merge:

Google photo (visual emotion)
Yelp rating (trust signal)
AI explanation (meaning layer)
🚫 ABSOLUTE DESIGN DON’TS
No map-first UI
No SaaS dashboard layout
No infinite scroll grid
No generic “search results page”
No Inter/Roboto system typography
No startup blue UI
🎯 FINAL PRODUCT POSITIONING

This product is:

“A real-time AI concierge that understands what you want to eat, and shows you exactly where to go near you — with taste, not just data.”

🧠 OUTPUT REQUIREMENTS

Before writing any code, you must:

Explain all aesthetic decisions in depth
Define visual system (type, color, motion, layout philosophy)
Map API responsibilities (Kimi vs Yelp vs Google)
Design full UX flow
Define component architecture
THEN implement Next.js code (modular, commented)
🔥 SYSTEM GOAL

Create something that feels like:

a Michelin-level concierge experience, powered by AI, grounded in real-world proximity, and visually indistinguishable from a high-end editorial publication.