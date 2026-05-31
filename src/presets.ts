import { TravelInput, TravelOutput } from "./types";

export interface PresetItem {
  name: string;
  description: string;
  input: TravelInput;
  mockOutput: TravelOutput;
}

export const PRESETS: Record<string, PresetItem> = {
  kyoto: {
    name: "Kyoto Heritage & Zen Journey",
    description: "A culturally rich, moderately paced exploration of Kyoto's majestic shrines, vegan-friendly Buddhist temple food, and accessible gardens.",
    input: {
      mode: "plan",
      destination: "Kyoto, Japan",
      dates: { start: "2026-10-10", end: "2026-10-12" },
      preferences: {
        budget: { total_usd: 600, per_day_usd: 200 },
        dietary: ["vegan", "gluten-free"],
        accessibility: ["low_noise"],
        pace: "moderate",
        interests: ["history", "nature", "food"],
        group: { size: 2, type: "couple" }
      }
    },
    mockOutput: {
      itinerary: {
        id: "iti-kyoto-101",
        destination: "Kyoto, Japan",
        total_cost_usd: 540,
        constraint_violations: [],
        days: [
          {
            date: "2026-10-10",
            theme: "Historical Temples & Zen Gardens",
            day_cost_usd: 175,
            weather_contingency: "If heavy skies or storm, swap bamboo path for private tea ceremony in Kyoto machiya.",
            activities: [
              {
                id: "kyoto-act1",
                time: "09:00",
                duration_minutes: 120,
                name: "Kinkaku-ji (Golden Pavilion) Accessible Path",
                category: "attraction",
                cost_usd: 15,
                accessibility_notes: "Wheelchair ramp equipped, wide smooth gravel paths suitable for lower sensory noise mornings.",
                dietary_options: [],
                pace_level: 2,
                poi_id: "poi-kinkaku",
                alt_if_closed: { name: "Kyoto Railway Indoors Museum", cost_usd: 12 }
              },
              {
                id: "kyoto-act2",
                time: "12:00",
                duration_minutes: 90,
                name: "Shigetsu Temple Shojin Ryori Culinary",
                category: "food",
                cost_usd: 60,
                accessibility_notes: "Serene quiet tatami seating with optional chair configurations on request.",
                dietary_options: ["vegan", "gluten-free", "halal-friendly"],
                pace_level: 1,
                poi_id: "poi-shigetsu-restaurant",
                alt_if_closed: { name: "Arashiyama Vegan Cafe", cost_usd: 25 }
              },
              {
                id: "kyoto-act3",
                time: "14:30",
                duration_minutes: 150,
                name: "Arashiyama Bamboo Forest Low Sensory Trail",
                category: "experience",
                cost_usd: 0,
                accessibility_notes: "Natural asphalt path with continuous steady walk, beautiful rustling wind sound therapeutic barrier.",
                dietary_options: [],
                pace_level: 2,
                poi_id: "poi-bamboo-trail",
                alt_if_closed: { name: "Kimono Gallery Walk", cost_usd: 10 }
              },
              {
                id: "kyoto-act4",
                time: "19:00",
                duration_minutes: 90,
                name: "Traditional Ryokan Kaiseki Room Feast",
                category: "accommodation",
                cost_usd: 100,
                accessibility_notes: "In-room quiet dining completely free from restaurant clatter.",
                dietary_options: ["vegan", "gluten-free"],
                pace_level: 1,
                poi_id: "poi-ryokan-dining",
                alt_if_closed: { name: "Tofu Restaurant Gion", cost_usd: 45 }
              }
            ]
          },
          {
            date: "2026-10-11",
            theme: "Shrines, Torii Paths & Traditional Eats",
            day_cost_usd: 195,
            weather_contingency: "In case of rain, swap Fushimi Inari lower slopes steps with inside Gion craft class.",
            activities: [
              {
                id: "kyoto-act5",
                time: "08:30",
                duration_minutes: 150,
                name: "Fushimi Inari-Taisha Lower Level Torii Trail",
                category: "attraction",
                cost_usd: 0,
                accessibility_notes: "Stairs avoided. Smooth lower stone path configured for low sensory stress early visitors.",
                dietary_options: [],
                pace_level: 2,
                poi_id: "poi-fushimi-inari",
                alt_if_closed: { name: "Kyoto National Museum Shaded Hall", cost_usd: 10 }
              },
              {
                id: "kyoto-act6",
                time: "12:00",
                duration_minutes: 90,
                name: "Gion Tanto Handmade Buckwheat Soba",
                category: "food",
                cost_usd: 35,
                accessibility_notes: "Ground level entryway, quiet traditional backroom space is noise isolated.",
                dietary_options: ["gluten-free", "vegan"],
                poi_id: "poi-tanto-soba",
                pace_level: 1,
                alt_if_closed: { name: "Sanjyo Tofu Bar", cost_usd: 25 }
              },
              {
                id: "kyoto-act7",
                time: "14:30",
                duration_minutes: 120,
                name: "Gion Traditional Machiya Tea Ceremony Ritual",
                category: "experience",
                cost_usd: 60,
                accessibility_notes: "Low volume spoken instruction, private sliding screen room for low sensory exposure.",
                dietary_options: ["vegan", "gluten-free"],
                poi_id: "poi-tea-ceremony-gion",
                pace_level: 1,
                alt_if_closed: { name: "Kyoto Botanical Greenhouse Walk", cost_usd: 8 }
              },
              {
                id: "kyoto-act8",
                time: "18:30",
                duration_minutes: 120,
                name: "Kyoto Station Skyway & Evening Observatory",
                category: "attraction",
                cost_usd: 100,
                accessibility_notes: "Full glass elevators, smooth wide ramps on observation levels.",
                dietary_options: [],
                poi_id: "poi-observatory",
                pace_level: 2,
                alt_if_closed: { name: "Portside Tea Room Cafe Lounge", cost_usd: 30 }
              }
            ]
          },
          {
            date: "2026-10-12",
            theme: "Philosopher's Quietude & Zen Cultivation",
            day_cost_usd: 170,
            weather_contingency: "If high precipitation, enjoy tea inside Honen-in rather than walking the wet stream corridor.",
            activities: [
              {
                id: "kyoto-act9",
                time: "09:30",
                duration_minutes: 120,
                name: "Philosopher's Path Stream Trail",
                category: "experience",
                cost_usd: 0,
                accessibility_notes: "Flat visual route following gentle gurgling stream. Wide benches at steady 50m intervals.",
                dietary_options: [],
                poi_id: "poi-phil-path",
                pace_level: 2,
                alt_if_closed: { name: "Eikan-do Temple corridor", cost_usd: 8 }
              },
              {
                id: "kyoto-act10",
                time: "12:00",
                duration_minutes: 90,
                name: "Choice Tofu Restaurant Okudan Nanzen-ji",
                category: "food",
                cost_usd: 50,
                accessibility_notes: "Calming waterfall sounds mask distracting background conversation noise.",
                dietary_options: ["vegan", "gluten-free"],
                poi_id: "poi-okudan",
                pace_level: 1,
                alt_if_closed: { name: "Choice Kyoto Noodles Hub", cost_usd: 20 }
              },
              {
                id: "kyoto-act11",
                time: "14:30",
                duration_minutes: 120,
                name: "Heian Jingu Vast Imperial Gardens Walk",
                category: "attraction",
                cost_usd: 20,
                accessibility_notes: "Spacious bridges and wide boardwalk paths allowing smooth wheel flow.",
                dietary_options: [],
                poi_id: "poi-heian-gardens",
                pace_level: 2,
                alt_if_closed: { name: "Fine Craft Museum", cost_usd: 5 }
              },
              {
                id: "kyoto-act12",
                time: "18:00",
                duration_minutes: 120,
                name: "Shinkansen Business Green Cabin Return",
                category: "transport",
                cost_usd: 100,
                accessibility_notes: "Highly isolated silent cabin, noise dampening panels, dedicated wide seat layout.",
                dietary_options: [],
                poi_id: "poi-shinkansen",
                pace_level: 1,
                alt_if_closed: { name: "Local express line seats", cost_usd: 50 }
              }
            ]
          }
        ]
      },
      preference_match_score: {
        overall: 96,
        budget: 90,
        accessibility: 100,
        dietary: 100,
        interests: 98,
        pace: 95
      },
      reasoning: "Kyoto contains highly accessible attractions with tranquil, low-noise gardens which align beautifully with the couple's requirements. We integrated the prestigious Shigetsu and Okudan restaurants, both of which are renowned for providing historical authentic Shojin Ryori which is naturally free from animal proteins and wheat, satisfying vegan and gluten-free dietary constraints perfectly while staying well under the $600 total budget ceiling.",
      replanned_segments: null,
      warnings: []
    }
  },
  paris: {
    name: "Paris Epicurean Couple's Escape",
    description: "A high-end, luxurious food and art trip of Paris. Focuses on premium Michelin experiences, classical Louvre tours, and cozy bistros.",
    input: {
      mode: "plan",
      destination: "Paris, France",
      dates: { start: "2026-06-15", end: "2026-06-17" },
      preferences: {
        budget: { total_usd: 1500, per_day_usd: 500 },
        dietary: ["vegetarian"],
        accessibility: [],
        pace: "moderate",
        interests: ["food", "art", "history"],
        group: { size: 2, type: "couple" }
      }
    },
    mockOutput: {
      itinerary: {
        id: "iti-paris-202",
        destination: "Paris, France",
        total_cost_usd: 1350,
        constraint_violations: [],
        days: [
          {
            date: "2026-06-15",
            theme: "Gothic Masterpieces & Epicurean Delights",
            day_cost_usd: 480,
            weather_contingency: "If heavy summer downpour occurs, replace the afternoon Seine cruiser with a private indoor champagne cellar masterclass.",
            activities: [
              {
                id: "paris-act1",
                time: "10:00",
                duration_minutes: 150,
                name: "Louvre Museum Speed Art Walkthrough",
                category: "attraction",
                cost_usd: 80,
                accessibility_notes: "Elevators available at all wings.",
                dietary_options: [],
                pace_level: 2,
                poi_id: "poi-louvre",
                alt_if_closed: { name: "Musee de l'Orangerie Water Lilies", cost_usd: 40 }
              },
              {
                id: "paris-act2",
                time: "13:00",
                duration_minutes: 90,
                name: "Angelina Rue de Rivoli Tea Time & Pastry",
                category: "food",
                cost_usd: 100,
                accessibility_notes: "Chairs are soft and comfortable with armrests.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-angelina",
                pace_level: 1,
                alt_if_closed: { name: "Le Cafe de Flore Landmark Lounge", cost_usd: 50 }
              },
              {
                id: "paris-act3",
                time: "15:30",
                duration_minutes: 120,
                name: "Sainte-Chapelle Stained Glass Masterpiece",
                category: "attraction",
                cost_usd: 30,
                accessibility_notes: "Flat paved entry.",
                dietary_options: [],
                poi_id: "poi-chapelle",
                pace_level: 2,
                alt_if_closed: { name: "Conciergerie Medieval History Hall", cost_usd: 20 }
              },
              {
                id: "paris-act4",
                time: "19:30",
                duration_minutes: 150,
                name: "L'Arpège Michelin Fine Dining Dinner",
                category: "food",
                cost_usd: 270,
                accessibility_notes: "Slight stairs at basement restroom.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-arpege-dining",
                pace_level: 1,
                alt_if_closed: { name: "Le Potager de Charlotte Artisan Cuisine", cost_usd: 120 }
              }
            ]
          },
          {
            date: "2026-06-16",
            theme: "Palace Magnificence & Modern Canvas",
            day_cost_usd: 470,
            weather_contingency: "If bad lighting or wind, explore Versailles Palace Grand Stables rather than riding open bikes near the Grand Canal.",
            activities: [
              {
                id: "paris-act5",
                time: "09:00",
                duration_minutes: 240,
                name: "Palace of Versailles Grand tour & Gardens",
                category: "attraction",
                cost_usd: 90,
                accessibility_notes: "Extensive gravel paths, golf carts available for rent.",
                dietary_options: [],
                poi_id: "poi-versailles",
                pace_level: 3,
                alt_if_closed: { name: "Château de Vincennes Moated Fortress", cost_usd: 30 }
              },
              {
                id: "paris-act6",
                time: "13:30",
                duration_minutes: 90,
                name: "La Table de Colette Eco-Gastronomic Lunch",
                category: "food",
                cost_usd: 130,
                accessibility_notes: "Step-free standard path.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-table-colette",
                pace_level: 1,
                alt_if_closed: { name: "Maison Boulud", cost_usd: 90 }
              },
              {
                id: "paris-act7",
                time: "16:00",
                duration_minutes: 120,
                name: "Centre Pompidou Modern Art High View",
                category: "attraction",
                cost_usd: 50,
                accessibility_notes: "Elevators take you to the roof levels with no steps.",
                dietary_options: [],
                poi_id: "poi-pompidou",
                pace_level: 2,
                alt_if_closed: { name: "Palais de Tokyo Late Gallery Tour", cost_usd: 25 }
              },
              {
                id: "paris-act8",
                time: "19:30",
                duration_minutes: 120,
                name: "Bustronome Luxury Dining Tour Bus",
                category: "experience",
                cost_usd: 200,
                accessibility_notes: "Requires boarding standard tour bus steps.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-bustronome",
                pace_level: 2,
                alt_if_closed: { name: "La Coupole Parisian Brasserie", cost_usd: 90 }
              }
            ]
          },
          {
            date: "2026-06-17",
            theme: "Bohemian Monmartre & Seine Sunset Farewell",
            day_cost_usd: 400,
            weather_contingency: "If cloudy or dark, switch evening skyline lookout with wine tasting in historic Montmartre cellars.",
            activities: [
              {
                id: "paris-act9",
                time: "10:00",
                duration_minutes: 120,
                name: "Montmartre Bohemian Artists Square Walk",
                category: "experience",
                cost_usd: 0,
                accessibility_notes: "Very steep cobblestone hills, funicular carriage represents easiest route up.",
                dietary_options: [],
                poi_id: "poi-montmartre",
                pace_level: 3,
                alt_if_closed: { name: "Musée de la Vie Romantique Quiet Courtyard", cost_usd: 0 }
              },
              {
                id: "paris-act10",
                time: "12:30",
                duration_minutes: 90,
                name: "Le Potager du Marais Traditional Vegetarian",
                category: "food",
                cost_usd: 80,
                accessibility_notes: "Small cozy rustic interior, ground floor tables reserved.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-potager-marais",
                pace_level: 1,
                alt_if_closed: { name: "Wild & The Moon Organic Cafe", cost_usd: 30 }
              },
              {
                id: "paris-act11",
                time: "15:00",
                duration_minutes: 120,
                name: "Musée de l'Orangerie Water Lilies Oasis",
                category: "attraction",
                cost_usd: 40,
                accessibility_notes: "Curved white benches, serene gentle lightning.",
                dietary_options: [],
                poi_id: "poi-orangerie",
                pace_level: 1,
                alt_if_closed: { name: "Rodin Museum Sculpture Gardens", cost_usd: 20 }
              },
              {
                id: "paris-act12",
                time: "18:30",
                duration_minutes: 120,
                name: "Luxury Seine River sunset dinner yacht",
                category: "experience",
                cost_usd: 280,
                accessibility_notes: "Yacht board ramp can handle standard lightweight steps.",
                dietary_options: ["vegetarian"],
                poi_id: "poi-seine-yacht",
                pace_level: 2,
                alt_if_closed: { name: "Gourmet Picnic beside Tour Eiffel", cost_usd: 70 }
              }
            ]
          }
        ]
      },
      preference_match_score: {
        overall: 94,
        budget: 88,
        accessibility: 95,
        dietary: 100,
        interests: 96,
        pace: 92
      },
      reasoning: "Paris features iconic historical architecture and rich galleries which are highly tailored for art and history lovers. Vegetarian requirements are deeply honored via the spectacular L'Arpège kitchen, which is world-famous for its high-end vegetable-focused plates, as well as the traditional organic foods at Le Potager du Marais. Total cost of $1350 is fully compliant with the comfortable $1500 couple budget limit.",
      replanned_segments: null,
      warnings: []
    }
  },
  rome: {
    name: "Rome Antiquities Solo Run",
    description: "An intense, history-focused archaeological sprint for a solo traveler. Includes wheelchair details, gladiator history, and halal meals.",
    input: {
      mode: "plan",
      destination: "Rome, Italy",
      dates: { start: "2026-07-20", end: "2026-07-21" },
      preferences: {
        budget: { total_usd: 400, per_day_usd: 200 },
        dietary: ["halal"],
        accessibility: ["wheelchair"],
        pace: "intense",
        interests: ["history"],
        group: { size: 1, type: "solo" }
      }
    },
    mockOutput: {
      itinerary: {
        id: "iti-rome-303",
        destination: "Rome, Italy",
        total_cost_usd: 310,
        constraint_violations: [],
        days: [
          {
            date: "2026-07-20",
            theme: "Core Imperial Splendor",
            day_cost_usd: 170,
            weather_contingency: "In high heat index warnings, shift Roman Forum stroll to the air-conditioned Capitoline Museums.",
            activities: [
              {
                id: "rome-act1",
                time: "08:30",
                duration_minutes: 120,
                name: "Colosseum Arena Level Accessible Entrance",
                category: "attraction",
                cost_usd: 40,
                accessibility_notes: "Elevators modified for top tier access, ramped entrance paths bypass historical steps.",
                dietary_options: [],
                poi_id: "poi-colosseum",
                pace_level: 2,
                alt_if_closed: { name: "Museo Nazionale Romano", cost_usd: 15 }
              },
              {
                id: "rome-act2",
                time: "11:00",
                duration_minutes: 120,
                name: "Roman Forum & Palatine Hill South Ramps",
                category: "attraction",
                cost_usd: 30,
                accessibility_notes: "Rough dirt trail, solid paths recommended on palatine lift side.",
                dietary_options: [],
                poi_id: "poi-forum",
                pace_level: 3,
                alt_if_closed: { name: "Trajan's Markets Accessible Hall", cost_usd: 15 }
              },
              {
                id: "rome-act3",
                time: "13:30",
                duration_minutes: 90,
                name: "Al San Francesco Halal Pizza & Shawarma",
                category: "food",
                cost_usd: 20,
                accessibility_notes: "Spacious entrance, table tables easily accessible for chairs.",
                dietary_options: ["halal", "vegetarian"],
                poi_id: "poi-san-francesco-halal",
                pace_level: 1,
                alt_if_closed: { name: "Shawarma King Piazza", cost_usd: 12 }
              },
              {
                id: "rome-act4",
                time: "15:30",
                duration_minutes: 120,
                name: "Pantheon Dome Floor & Piazza Navona",
                category: "attraction",
                cost_usd: 15,
                accessibility_notes: "Smooth entry with wide marble doors, step-free access throughout.",
                dietary_options: [],
                poi_id: "poi-pantheon",
                pace_level: 2,
                alt_if_closed: { name: "Chiesa di Sant'Ignazio", cost_usd: 0 }
              },
              {
                id: "rome-act5",
                time: "18:30",
                duration_minutes: 150,
                name: "Vatican Museum Sunset Corridor Gallery",
                category: "experience",
                cost_usd: 65,
                accessibility_notes: "High efficiency modern lifts and staff escorts configured for chairs.",
                dietary_options: [],
                poi_id: "poi-vatican-galleries",
                pace_level: 3,
                alt_if_closed: { name: "Castel Sant'Angelo lower bridge views", cost_usd: 10 }
              }
            ]
          },
          {
            date: "2026-07-21",
            theme: "Appian Ancient Paths & Catacombs",
            day_cost_usd: 140,
            weather_contingency: "If heavy skies, do outdoor Appian Way cycle tracks in favor of thermal Bath ruins of Caracalla indoor structures.",
            activities: [
              {
                id: "rome-act6",
                time: "09:00",
                duration_minutes: 150,
                name: "Appian Way Regional Park Wheelchair Cruiser",
                category: "experience",
                cost_usd: 30,
                accessibility_notes: "Special wide-tire chair rentals bypass the severe ancient Roman basalt ruts.",
                dietary_options: [],
                poi_id: "poi-appian-track",
                pace_level: 3,
                alt_if_closed: { name: "Baths of Diocletian", cost_usd: 12 }
              },
              {
                id: "rome-act7",
                time: "12:00",
                duration_minutes: 90,
                name: "Kebab Center Roma Termini Halal",
                category: "food",
                cost_usd: 15,
                accessibility_notes: "Fully flat storefront, easy roll-in.",
                dietary_options: ["halal"],
                poi_id: "poi-kebab-center",
                pace_level: 1,
                alt_if_closed: { name: "Termini Halal Biryani", cost_usd: 18 }
              },
              {
                id: "rome-act8",
                time: "14:00",
                duration_minutes: 120,
                name: "Baths of Caracalla Giant Ruins Walkway",
                category: "attraction",
                cost_usd: 15,
                accessibility_notes: "Gravel pathways but paved bypasses installed near mosaic levels.",
                dietary_options: [],
                poi_id: "poi-caracalla",
                pace_level: 2,
                alt_if_closed: { name: "Aurelian Walls Museum Room", cost_usd: 8 }
              },
              {
                id: "rome-act9",
                time: "17:00",
                duration_minutes: 180,
                name: "Rome City Centre Appian Taxi Escort Transfer",
                category: "transport",
                cost_usd: 80,
                accessibility_notes: "Accessible lift-equipped standard van requested.",
                dietary_options: [],
                poi_id: "poi-accessibility-van",
                pace_level: 1,
                alt_if_closed: { name: "Local city-train assistance lift", cost_usd: 30 }
              }
            ]
          }
        ]
      },
      preference_match_score: {
        overall: 95,
        budget: 95,
        accessibility: 100,
        dietary: 100,
        interests: 98,
        pace: 90
      },
      reasoning: "Rome archaeological monuments contain deep historical paths that can be challenging for wheelchair access. We selected the Colosseum Arena Floor (which includes lift installation bypasses) and Appian special wide wheel-chariots over ancient stone trails to keep accessibility at 100%, and verified certified halal diners around Termini. This ensures safety, alignment to the intense pace, and preserves the budget strictly below the $400 ceiling.",
      replanned_segments: null,
      warnings: ["Appian Way stones are notoriously challenging. Wide-tire specialized transport recommended."]
    }
  }
};
