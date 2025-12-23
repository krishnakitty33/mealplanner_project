// server/index.js
// Clarifai workflow-based detection + recipe generator (3 choices)
// Install dependencies (in server folder):
//   npm init -y
//   npm install express multer cors axios body-parser
//
// Usage (PowerShell):
//   $env:CLARIFAI_API_KEY="YOUR_CLARIFAI_KEY"
//   $env:CLARIFAI_MODEL="General"         # optional, default Workflow ID (e.g., "General")
//   $env:OPENAI_API_KEY="sk-..."         # optional, for real LLM recipes
//   node index.js

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

app.use(cors());
app.use(bodyParser.json({ limit: "1mb" }));

// -------- CONFIG --------
const CLARIFAI_API_KEY = process.env.CLARIFAI_API_KEY || "";
// CLARIFAI_MODEL can be a workflow ID (preferred) or a model id to try
const CLARIFAI_MODEL = process.env.CLARIFAI_MODEL || "General";

// public fallback model id (general)
const CLARIFAI_FALLBACK_MODEL = "aaa03c23b3724a16a56b629203edc62c";

// -------- LABEL MAPPING --------
// Normalize Clarifai returned concept names into simple ingredient keys.
// Extend this as you test and see rawLabels.
// Replace the existing LABEL_TO_INGREDIENT with this block
const LABEL_TO_INGREDIENT = {
  // Vegetables
  tomato: "tomato",
  tomatoes: "tomato",
  cherry_tomato: "tomato",
  onion: "onion",
  red_onion: "onion",
  white_onion: "onion",
  garlic: "garlic",
  ginger: "ginger",
  carrot: "carrot",
  beet: "beetroot",
  beetroot: "beetroot",
  potato: "potato",
  sweet_potato: "sweet potato",
  cucumber: "cucumber",
  zucchini: "zucchini",
  courgette: "zucchini",
  cabbage: "cabbage",
  lettuce: "lettuce",
  kale: "kale",
  spinach: "spinach",
  broccoli: "broccoli",
  cauliflower: "cauliflower",
  capsicum: "capsicum",
  bell_pepper: "capsicum",
  red_pepper: "capsicum",
  green_pepper: "capsicum",
  yellow_pepper: "capsicum",
  chilli: "chilly",
  chili: "chilly",
  green_chili: "chilly",
  eggplant: "brinjal",
  brinjal: "brinjal",
  mushroom: "mushroom",
  peas: "peas",
  corn: "corn",
  celery: "celery",

  // Fruits
  apple: "apple",
  banana: "banana",
  orange: "orange",
  grapes: "grapes",
  pineapple: "pineapple",
  mango: "mango",
  strawberry: "strawberry",
  blueberry: "blueberry",
  watermelon: "watermelon",
  papaya: "papaya",
  pomegranate: "pomegranate",
  lemon: "lemon",
  lime: "lemon",

  // Dairy
  milk: "milk",
  cheese: "cheese",
  mozzarella: "cheese",
  paneer: "paneer",
  butter: "butter",
  yogurt: "yogurt",
  curd: "yogurt",
  cream: "cream",

  // Meat / protein
  chicken: "chicken",
  cooked_chicken: "chicken",
  raw_chicken: "chicken",
  fish: "fish",
  salmon: "fish",
  tuna: "fish",
  egg: "egg",
  eggs: "eggs",
  sausage: "sausage",
  beef: "beef",
  mutton: "mutton",

  // Grains & staples
  rice: "rice",
  cooked_rice: "rice",
  flour: "flour",
  wheat_flour: "flour",
  noodles: "noodles",
  pasta: "pasta",
  spaghetti: "pasta",
  bread: "bread",
  tortilla: "tortilla",
  chapati: "chapati",

  // Sauces / condiments
  ketchup: "ketchup",
  tomato_sauce: "ketchup",
  mustard: "mustard",
  mayo: "mayonnaise",
  mayonnaise: "mayonnaise",
  soy_sauce: "soy sauce",
  hot_sauce: "hot sauce",
  vinegar: "vinegar",
  oil: "oil",
  olive_oil: "olive oil",

  // Drinks
  juice: "juice",
  milkshake: "milkshake",
  soda: "soda",
  coke: "soda",
  water_bottle: "water",

  // Snacks
  chips: "chips",
  biscuits: "biscuits",
  chocolate: "chocolate",
  cookies: "cookies",

  // Others
  herbs: "herbs",
  coriander: "coriander",
  cilantro: "coriander",
  mint: "mint",
  basil: "basil",
  parsley: "parsley",
  egg_noodles: "noodles",
  cheese_slice: "cheese",
  hummus: "hummus",
  butter_cream: "butter",
  jam: "jam",
  peanut_butter: "peanut butter",
  bottle: "bottle"
};


function mapConceptToIngredient(name, value = 0, threshold = 0.30) {
  if (!name) return null;
  const n = String(name).toLowerCase().trim();
  if (value < threshold) return null;
  if (LABEL_TO_INGREDIENT[n]) return LABEL_TO_INGREDIENT[n];
  for (const k of Object.keys(LABEL_TO_INGREDIENT)) {
    if (n.includes(k)) return LABEL_TO_INGREDIENT[k];
  }
  return null;
}

// -------- DETECT ENDPOINT (WORKFLOW -> MODEL fallback) --------
app.post("/api/detect-items", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });
    if (!CLARIFAI_API_KEY) return res.status(500).json({ error: "Clarifai API key not configured. Set CLARIFAI_API_KEY env var." });

    const b64 = req.file.buffer.toString("base64");
    const body = { inputs: [{ data: { image: { base64: b64 } } }] };

    // Try sequence:
    // 1) Workflow: /v2/workflows/{id}/results
    // 2) Model: /v2/models/{id}/outputs
    // 3) Fallback public general model: /v2/models/{fallback}/outputs
    const workflowUrl = `https://api.clarifai.com/v2/workflows/${CLARIFAI_MODEL}/results`;
    const modelUrl = `https://api.clarifai.com/v2/models/${CLARIFAI_MODEL}/outputs`;
    const fallbackUrl = `https://api.clarifai.com/v2/models/${CLARIFAI_FALLBACK_MODEL}/outputs`;

    const tryUrls = [workflowUrl, modelUrl, fallbackUrl];

    let concepts = [];
    let lastError = null;
    for (const url of tryUrls) {
      try {
        const resp = await axios.post(url, body, {
          headers: {
            Authorization: `Key ${CLARIFAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          timeout: 25000
        });

        const data = resp.data || {};
        // Workflow returns data.results[0].outputs; models return data.outputs
        const outputs = data.results?.[0]?.outputs || data.outputs || [];
        if (!outputs.length) {
          lastError = data;
          continue;
        }

        // Normalize: find first output that contains concepts
        let found = [];
        for (const out of outputs) {
          if (out.data?.concepts) { found = out.data.concepts; break; }
          if (out.concepts) { found = out.concepts; break; }
          // some workflows nest differently (e.g., out.data.modules[*].outputs) - not handled here
        }
        if (!found.length && outputs[0]?.data?.concepts) found = outputs[0].data.concepts;

        if (!found.length) { lastError = data; continue; }

        concepts = found;
        lastError = null;
        break;
      } catch (err) {
        lastError = err.response?.data || err.message || err;
        const code = err.response?.data?.status?.code;
        // If model/workflow not found, try next; else stop and return error
        if (code === 21200) {
          continue;
        } else {
          break;
        }
      }
    }

    if (!concepts || concepts.length === 0) {
      return res.status(500).json({ error: "Detection failure", detail: lastError || "No concepts returned" });
    }

    // Map concepts -> normalized ingredients
    const detectedSet = new Set();
    concepts.forEach(c => {
      // Clarifai concept structure differs: {name, value} or {id, name, value}
      const name = c.name || c.concept?.name || c.id;
      const value = c.value ?? c.score ?? c.concept?.value ?? 0;
      const mapped = mapConceptToIngredient(name, value, 0.30);
      if (mapped) detectedSet.add(mapped);
    });

    // If mapping returned nothing, expose top concept names so UI can let user pick
    if (detectedSet.size === 0) {
      concepts.slice(0, 8).forEach(c => {
        const name = c.name || c.concept?.name || c.id;
        if (name) detectedSet.add(String(name).toLowerCase());
      });
    }

    const items = Array.from(detectedSet);
    const rawLabels = concepts.map(c => ({
      name: c.name || c.concept?.name || c.id,
      value: c.value ?? c.score ?? c.concept?.value ?? 0
    }));

    return res.json({ items, rawLabels });
  } catch (err) {
    console.error("detect error (final):", err.response?.data || err.message || err);
    return res.status(500).json({ error: "Detection failure", detail: err.response?.data || err.message || String(err) });
  }
});

// -------- GENERATE RECIPE (3 choices) --------
app.post("/api/generate-recipe", async (req, res) => {
  try {
    const { items = [], maxTimeMins = 20 } = req.body;
    // Validate
    if (!Array.isArray(items)) return res.status(400).json({ error: "items must be an array" });

    // Normalize helper
    const normalize = s => ("" + s).toLowerCase().trim();

    const selected = Array.from(new Set(items.map(normalize).filter(Boolean)));

    // Temporary safe mock set (works immediately). We'll expand later.
    const mock = [







      {
        title: "Broccoli & Cabbage Warm Salad with Zucchini",
        time: "18 mins",
        category: "Salad / Light Meal",
        ingredients: [
          "1 small head broccoli (cut into florets)",
          "1 cup shredded cabbage",
          "1 small courgette / zucchini (sliced)",
          "2 stalks celery (thinly sliced)",
          "2 cups lettuce (roughly chopped)",
          "1 clove garlic (minced)",
          "1 tbsp olive oil",
          "1 tsp soy sauce or tamari",
          "1 tsp lemon juice or vinegar",
          "Salt and black pepper to taste",
          "Optional: pinch of red chili flakes or toasted seeds (pumpkin/sesame)"
        ],
        steps: [
          "Bring a small pot of water to a boil; blanch broccoli florets for 1–2 minutes until bright green, then drain and plunge into cold water to stop cooking.",
          "While broccoli is cooling, heat olive oil in a large pan over medium heat. Add minced garlic and sliced zucchini; sauté 2–3 minutes until zucchini softens.",
          "Add sliced celery and shredded cabbage to the pan; stir-fry 2–3 minutes until cabbage is slightly softened but still crisp.",
          "Stir in the blanched broccoli, soy sauce, and lemon juice. Cook 1 minute to heat through; season with salt, black pepper, and chili flakes (optional).",
          "Turn off heat and fold in chopped lettuce (lettuce wilts slightly from the residual heat — keeps freshness).",
          "Transfer to a serving bowl, sprinkle toasted seeds if using, and serve warm or at room temperature."
        ],
        notes: "Quick, healthy, uses only detected items. Serve with steamed rice or a slice of toast for a fuller meal."
      },









      {
        title: "Simple Broccoli Stir-Fry",
        time: `${Math.min(maxTimeMins, 12)} mins`,
        ingredients: ["1 cup broccoli", "garlic", "oil", "salt"],
        steps: [
          "Heat oil in pan",
          "Add garlic and sauté",
          "Add chopped broccoli and cook 5–7 mins",
          "Season and serve"
        ]
      },
      {
        title: "Quick Cabbage Sauté",
        time: `${Math.min(maxTimeMins, 10)} mins`,
        ingredients: ["1 cup shredded cabbage", "green chili", "salt", "oil"],
        steps: [
          "Heat oil in pan",
          "Add chili and cabbage",
          "Cook until soft",
          "Season and serve"
        ]
      },
      {
        title: "Fresh Lettuce Salad",
        time: `${Math.min(maxTimeMins, 5)} mins`,
        ingredients: ["lettuce", "olive oil", "pepper", "salt"],
        steps: [
          "Wash and chop lettuce",
          "Mix with oil, pepper and salt",
          "Serve fresh"
        ]
      },
      {
        title: "Instant Fruit Juice Cooler",
        time: `${Math.min(maxTimeMins, 3)} mins`,
        ingredients: ["juice", "ice cubes", "lemon"],
        steps: [
          "Pour juice into glass",
          "Add ice and lemon",
          "Stir and serve chilled"
        ]
      },
      {
        title: "Quick Celery Stir-Fry",
        time: `${Math.min(maxTimeMins, 8)} mins`,
        ingredients: ["1 cup chopped celery", "garlic", "oil"],
        steps: [
          "Heat oil",
          "Add garlic, sauté 1 min",
          "Add celery and cook 4–5 mins",
          "Serve"
        ]
      },
      {
        title: "Easy Zucchini Fry",
        time: `${Math.min(maxTimeMins, 12)} mins`,
        ingredients: ["1 zucchini", "salt", "pepper", "oil"],
        steps: [
          "Slice zucchini",
          "Pan-fry with oil",
          "Add salt and pepper",
          "Cook until tender"
        ]
      },


      { title: "Quick Tomato & Egg Scramble", time: `${Math.min(maxTimeMins, 15)} mins`, ingredients: ["2 eggs", "1 tomato", "salt", "oil"], steps: ["Heat oil, cook tomato 2-3m", "Add beaten eggs, scramble", "Serve"] },
      { title: "Veggie Stir Fry", time: `${Math.min(maxTimeMins, 25)} mins`, ingredients: ["rice or leftover rice", "capsicum", "carrot", "onion", "soy sauce"], steps: ["Cook rice", "Stir fry veggies", "Mix and serve"] },
      { title: "Cucumber Tomato Salad", time: `${Math.min(maxTimeMins, 10)} mins`, ingredients: ["cucumber", "tomato", "olive oil", "salt", "pepper"], steps: ["Chop vegetables", "Toss with oil and seasoning", "Serve chilled"] },
      { title: "Broccoli Stir Fry", time: "12 mins", category: "Veg Quick", ingredients: ["broccoli", "garlic", "oil"], steps: ["Cut broccoli", "Stir fry", "Serve"] },
      { title: "Cabbage Fry", time: "10 mins", category: "Veg Quick", ingredients: ["cabbage", "chili", "salt"], steps: ["Shred cabbage", "Fry", "Serve"] },
      { title: "Aloo Fry", time: "12 mins", category: "Veg Quick", ingredients: ["potato", "turmeric", "oil"], steps: ["Slice potato", "Fry", "Serve"] },
      { title: "Paneer Fry", time: "10 mins", category: "Veg Quick", ingredients: ["paneer", "pepper", "oil"], steps: ["Cube paneer", "Pan fry", "Serve"] },
      { title: "Carrot Stir Fry", time: "10 mins", category: "Veg Quick", ingredients: ["carrot", "garlic", "oil"], steps: ["Chop carrot", "Stir fry", "Serve"] },
      { title: "Zucchini Fry", time: "10 mins", category: "Veg Quick", ingredients: ["zucchini", "garlic"], steps: ["Slice", "Fry", "Serve"] },
      { title: "Capsicum Onion Fry", time: "9 mins", category: "Veg Quick", ingredients: ["capsicum", "onion"], steps: ["Cut vegetables", "Cook", "Serve"] },
      { title: "Mushroom Fry", time: "10 mins", category: "Veg Quick", ingredients: ["mushroom", "garlic"], steps: ["Slice", "Cook", "Serve"] },
      { title: "Corn Masala", time: "8 mins", category: "Veg Quick", ingredients: ["corn", "butter"], steps: ["Heat corn", "Mix butter", "Serve"] },
      { title: "Mixed Veg Stir Fry", time: "12 mins", category: "Veg Quick", ingredients: ["carrot", "beans", "peas"], steps: ["Chop veg", "Cook", "Serve"] },
      { title: "Spinach Garlic Stir", time: "7 mins", category: "Veg Quick", ingredients: ["spinach", "garlic"], steps: ["Chop", "Cook", "Serve"] },
      { title: "Paneer Chilly Quick", time: "14 mins", category: "Veg Quick", ingredients: ["paneer", "capsicum"], steps: ["Fry paneer", "Add sauce", "Serve"] },
      { title: "Eggplant Fry", time: "12 mins", category: "Veg Quick", ingredients: ["brinjal", "oil"], steps: ["Slice brinjal", "Fry", "Serve"] },
      { title: "Peas Masala", time: "10 mins", category: "Veg Quick", ingredients: ["peas", "masala"], steps: ["Cook peas", "Add masala", "Serve"] },
      { title: "Tomato Fry", time: "8 mins", category: "Veg Quick", ingredients: ["tomato", "garlic"], steps: ["Slice", "Cook", "Serve"] },


      { title: "Greek Salad", time: "10 mins", category: "Salad", ingredients: ["cucumber", "tomato", "cheese"], steps: ["Chop veg", "Mix", "Serve"] },
      { title: "Fruit Bowl", time: "5 mins", category: "Salad", ingredients: ["banana", "apple", "grapes"], steps: ["Cut fruits", "Mix"] },
      { title: "Detox Salad", time: "8 mins", category: "Salad", ingredients: ["lettuce", "carrot", "lemon"], steps: ["Chop", "Mix"] },
      { title: "Cabbage Crunch Salad", time: "7 mins", category: "Salad", ingredients: ["cabbage", "carrot"], steps: ["Mix raw veggies"] },
      { title: "Broccoli Cold Salad", time: "8 mins", category: "Salad", ingredients: ["broccoli", "lemon"], steps: ["Chop", "Drizzle lemon"] },
      { title: "Paneer Protein Salad", time: "10 mins", category: "Salad", ingredients: ["paneer", "lettuce"], steps: ["Cube paneer", "Mix"] },
      { title: "Apple Lettuce Salad", time: "7 mins", category: "Salad", ingredients: ["lettuce", "apple"], steps: ["Cut", "Mix"] },
      { title: "Tomato Cucumber Salad", time: "6 mins", category: "Salad", ingredients: ["tomato", "cucumber"], steps: ["Chop", "Mix"] },
      { title: "Carrot Peanut Salad", time: "10 mins", category: "Salad", ingredients: ["carrot", "peanut"], steps: ["Grate carrot", "Mix peanuts"] },
      { title: "Sprouts Salad", time: "12 mins", category: "Salad", ingredients: ["sprouts", "lemon"], steps: ["Wash sprouts", "Mix"] },
      { title: "Spinach Corn Salad", time: "10 mins", category: "Salad", ingredients: ["spinach", "corn"], steps: ["Mix", "Serve"] },
      { title: "Orange Mint Salad", time: "8 mins", category: "Salad", ingredients: ["orange", "mint"], steps: ["Cut", "Mix"] },
      { title: "Broccoli Feta Salad", time: "12 mins", category: "Salad", ingredients: ["broccoli", "cheese"], steps: ["Mix raw"] },
      { title: "Lemon Herb Salad", time: "7 mins", category: "Salad", ingredients: ["mixed herbs", "lemon"], steps: ["Combine", "Serve"] },
      { title: "Zucchini Raw Salad", time: "9 mins", category: "Salad", ingredients: ["zucchini", "lemon"], steps: ["Slice thin", "Mix"] },



      { title: "Masala Omelette", time: "7 mins", category: "Egg", ingredients: ["egg", "onion", "chili"], steps: ["Beat", "Cook"] },
      { title: "Egg Bhurji", time: "12 mins", category: "Egg", ingredients: ["egg", "onion"], steps: ["Cook onions", "Add eggs"] },
      { title: "Egg Wrap", time: "10 mins", category: "Egg", ingredients: ["egg", "lettuce"], steps: ["Make egg base", "Wrap"] },
      { title: "Egg Fried Rice", time: "15 mins", category: "Egg", ingredients: ["egg", "rice"], steps: ["Cook egg", "Mix rice"] },
      { title: "Boiled Egg Chaat", time: "6 mins", category: "Egg", ingredients: ["egg", "lemon"], steps: ["Boil egg", "Season"] },
      { title: "Cheese Omelette", time: "5 mins", category: "Egg", ingredients: ["egg", "cheese"], steps: ["Beat eggs", "Cook"] },
      { title: "Egg Soup", time: "8 mins", category: "Egg", ingredients: ["egg", "pepper"], steps: ["Boil water", "Add egg"] },
      { title: "Garlic Egg Toast", time: "7 mins", category: "Egg", ingredients: ["egg", "bread"], steps: ["Toast bread", "Place cooked egg"] },
      { title: "Egg Curry Quick", time: "14 mins", category: "Egg", ingredients: ["egg", "tomato"], steps: ["Make gravy", "Add egg"] },
      { title: "Chili Egg", time: "12 mins", category: "Egg", ingredients: ["egg", "capsicum"], steps: ["Fry eggs", "Add sauce"] },
      { title: "Bread Omelette", time: "8 mins", category: "Egg", ingredients: ["egg", "bread"], steps: ["Make omelette", "Fold bread"] },
      { title: "Egg Mayo Sandwich", time: "10 mins", category: "Egg", ingredients: ["egg", "mayonnaise"], steps: ["Mix filling", "Serve"] },
      { title: "Egg Poha", time: "12 mins", category: "Egg", ingredients: ["egg", "rice"], steps: ["Cook egg", "Mix"] },
      { title: "Egg Stir Fry", time: "10 mins", category: "Egg", ingredients: ["egg", "garlic"], steps: ["Stir fry", "Serve"] },
      { title: "Healthy Egg Bowl", time: "10 mins", category: "Egg", ingredients: ["egg", "lettuce"], steps: ["Boil egg", "Serve on greens"] },



      { title: "Chicken Mayo Sandwich", time: "10 mins", category: "Non-Veg", ingredients: ["chicken", "mayonnaise"], steps: ["Mix chicken", "Serve"] },
      { title: "Chicken Stir Fry", time: "15 mins", category: "Non-Veg", ingredients: ["chicken", "capsicum"], steps: ["Cook chicken", "Mix veggies"] },
      { title: "Garlic Butter Chicken", time: "12 mins", category: "Non-Veg", ingredients: ["chicken", "butter"], steps: ["Cook", "Serve"] },
      { title: "Honey Chicken", time: "20 mins", category: "Non-Veg", ingredients: ["chicken", "honey"], steps: ["Cook", "Glaze"] },
      { title: "Chicken Rice Bowl", time: "15 mins", category: "Non-Veg", ingredients: ["chicken", "rice"], steps: ["Mix", "Serve"] },
      { title: "Chicken Wrap", time: "12 mins", category: "Non-Veg", ingredients: ["chicken", "tortilla"], steps: ["Fill wrap", "Serve"] },
      { title: "Chicken Soup", time: "15 mins", category: "Non-Veg", ingredients: ["chicken", "garlic"], steps: ["Boil", "Serve"] },
      { title: "Pepper Chicken", time: "18 mins", category: "Non-Veg", ingredients: ["chicken", "pepper"], steps: ["Cook chicken", "Season"] },
      { title: "Chicken Masala Fry", time: "20 mins", category: "Non-Veg", ingredients: ["chicken", "masala"], steps: ["Marinate", "Cook"] },
      { title: "Egg Chicken Scramble", time: "12 mins", category: "Non-Veg", ingredients: ["egg", "chicken"], steps: ["Scramble egg", "Add chicken"] },
      { title: "Spicy Chicken Bites", time: "14 mins", category: "Non-Veg", ingredients: ["chicken", "chili"], steps: ["Fry chicken", "Serve"] },
      { title: "Chicken Lettuce Cups", time: "12 mins", category: "Non-Veg", ingredients: ["chicken", "lettuce"], steps: ["Fill cups", "Serve"] },
      { title: "Chicken Pepper Rice", time: "17 mins", category: "Non-Veg", ingredients: ["chicken", "rice"], steps: ["Cook", "Mix"] },
      { title: "Chicken Pasta", time: "18 mins", category: "Non-Veg", ingredients: ["chicken", "pasta"], steps: ["Boil pasta", "Add chicken"] },
      { title: "Chicken Garlic Toast", time: "10 mins", category: "Non-Veg", ingredients: ["chicken", "bread"], steps: ["Toast bread", "Top with chicken"] },


      { title: "Tomato Basil Pasta", time: "15 mins", category: "Pasta", ingredients: ["pasta", "tomato"], steps: ["Boil pasta", "Make sauce"] },
      { title: "White Sauce Pasta", time: "20 mins", category: "Pasta", ingredients: ["pasta", "milk"], steps: ["Make sauce", "Mix"] },
      { title: "Broccoli Pasta", time: "17 mins", category: "Pasta", ingredients: ["pasta", "broccoli"], steps: ["Boil pasta", "Mix"] },
      { title: "Paneer Pasta", time: "18 mins", category: "Pasta", ingredients: ["paneer", "pasta"], steps: ["Cook paneer", "Mix pasta"] },
      { title: "Garlic Pasta", time: "12 mins", category: "Pasta", ingredients: ["pasta", "garlic"], steps: ["Sauté garlic", "Add pasta"] },
      { title: "Veggie Pasta", time: "20 mins", category: "Pasta", ingredients: ["capsicum", "onion", "pasta"], steps: ["Mix"] },
      { title: "Zucchini Pasta", time: "15 mins", category: "Pasta", ingredients: ["zucchini", "pasta"], steps: ["Cook", "Serve"] },
      { title: "Lemon Butter Pasta", time: "13 mins", category: "Pasta", ingredients: ["lemon", "pasta"], steps: ["Mix butter & pasta"] },
      { title: "Creamy Cheese Pasta", time: "18 mins", category: "Pasta", ingredients: ["cheese", "pasta"], steps: ["Melt cheese", "Mix"] },
      { title: "Mushroom Pasta", time: "20 mins", category: "Pasta", ingredients: ["mushroom", "pasta"], steps: ["Cook mushroom", "Mix"] },
      { title: "Capsicum Pasta", time: "17 mins", category: "Pasta", ingredients: ["capsicum", "pasta"], steps: ["Stir fry capsicum", "Mix"] },
      { title: "Tomato Garlic Pasta", time: "15 mins", category: "Pasta", ingredients: ["tomato", "garlic"], steps: ["Make sauce", "Mix pasta"] },
      { title: "Spinach Alfredo", time: "18 mins", category: "Pasta", ingredients: ["spinach", "milk", "pasta"], steps: ["Make sauce", "Mix"] },
      { title: "Pepper Pasta", time: "14 mins", category: "Pasta", ingredients: ["pepper", "pasta"], steps: ["Toss", "Serve"] },
      { title: "Protein Pasta", time: "16 mins", category: "Pasta", ingredients: ["paneer", "pasta"], steps: ["Mix", "Serve"] },



      { title: "Veg Fried Rice", time: "15 mins", category: "Rice", ingredients: ["rice", "carrot"], steps: ["Stir fry", "Mix"] },
      { title: "Garlic Rice", time: "12 mins", category: "Rice", ingredients: ["rice", "garlic"], steps: ["Mix garlic", "Serve"] },
      { title: "Thai Basil Rice", time: "18 mins", category: "Rice", ingredients: ["basil", "rice"], steps: ["Cook", "Serve"] },
      { title: "Egg Rice", time: "14 mins", category: "Rice", ingredients: ["egg", "rice"], steps: ["Mix"] },
      { title: "Tomato Rice", time: "15 mins", category: "Rice", ingredients: ["tomato", "rice"], steps: ["Make gravy", "Mix"] },
      { title: "Paneer Rice", time: "15 mins", category: "Rice", ingredients: ["paneer", "rice"], steps: ["Cook paneer", "Mix"] },
      { title: "Butter Rice", time: "10 mins", category: "Rice", ingredients: ["butter", "rice"], steps: ["Mix butter", "Serve"] },
      { title: "Veg Pulav", time: "18 mins", category: "Rice", ingredients: ["carrot", "peas"], steps: ["Cook rice", "Mix veggies"] },
      { title: "Curd Rice", time: "8 mins", category: "Rice", ingredients: ["rice", "yogurt"], steps: ["Mix yogurt"] },
      { title: "Spinach Rice", time: "14 mins", category: "Rice", ingredients: ["spinach", "rice"], steps: ["Cook spinach", "Mix"] },
      { title: "Garlic Lemon Rice", time: "12 mins", category: "Rice", ingredients: ["garlic", "lemon"], steps: ["Mix with rice"] },
      { title: "Sweet Corn Rice", time: "10 mins", category: "Rice", ingredients: ["corn", "rice"], steps: ["Mix & serve"] },
      { title: "Capsicum Rice", time: "15 mins", category: "Rice", ingredients: ["capsicum", "rice"], steps: ["Fry capsicum", "Mix"] },
      { title: "Mushroom Rice", time: "16 mins", category: "Rice", ingredients: ["mushroom", "rice"], steps: ["Cook", "Mix"] },
      { title: "Healthy Brown Rice Bowl", time: "20 mins", category: "Rice", ingredients: ["rice", "veg mix"], steps: ["Cook & serve"] },



      { title: "Poha", time: "10 mins", category: "Indian Breakfast", ingredients: ["rice flakes", "onion"], steps: ["Cook onion", "Mix flakes"] },
      { title: "Upma", time: "15 mins", category: "Indian Breakfast", ingredients: ["flour", "veggies"], steps: ["Roast flour", "Cook"] },
      { title: "Besan Chilla", time: "10 mins", category: "Indian Breakfast", ingredients: ["besan", "onion"], steps: ["Make batter", "Cook"] },
      { title: "Aloo Paratha Quick", time: "20 mins", category: "Indian Breakfast", ingredients: ["flour", "potato"], steps: ["Stuff & cook"] },
      { title: "Paneer Paratha", time: "18 mins", category: "Indian Breakfast", ingredients: ["paneer", "flour"], steps: ["Stuff", "Cook"] },
      { title: "Veg Sandwich", time: "8 mins", category: "Indian Breakfast", ingredients: ["bread", "veg"], steps: ["Assemble"] },
      { title: "Bread Upma", time: "12 mins", category: "Indian Breakfast", ingredients: ["bread", "onion"], steps: ["Cook"] },
      { title: "Omelette Pav", time: "10 mins", category: "Indian Breakfast", ingredients: ["egg", "bread"], steps: ["Make omelette", "Serve"] },
      { title: "Idli Upma", time: "8 mins", category: "Indian Breakfast", ingredients: ["idli", "onion"], steps: ["Mix & cook"] },
      { title: "Seviyan Upma", time: "12 mins", category: "Indian Breakfast", ingredients: ["vermicelli", "vegetables"], steps: ["Cook"] },
      { title: "Tomato Poha", time: "12 mins", category: "Indian Breakfast", ingredients: ["rice flakes", "tomato"], steps: ["Mix"] },
      { title: "Masala Toast", time: "7 mins", category: "Indian Breakfast", ingredients: ["bread", "masala"], steps: ["Toast bread", "Serve"] },
      { title: "Lemon Vermicelli", time: "14 mins", category: "Indian Breakfast", ingredients: ["vermicelli", "lemon"], steps: ["Cook"] },
      { title: "Moong Chilla", time: "15 mins", category: "Indian Breakfast", ingredients: ["moong", "spices"], steps: ["Make batter", "Cook"] },
      { title: "Veg Omelette (Besan)", time: "10 mins", category: "Indian Breakfast", ingredients: ["besan", "veggies"], steps: ["Cook"] },



      { title: "Tomato Soup", time: "15 mins", category: "Soup", ingredients: ["tomato"], steps: ["Boil", "Blend"] },
      { title: "Veg Clear Soup", time: "12 mins", category: "Soup", ingredients: ["veggies"], steps: ["Boil", "Serve"] },
      { title: "Chicken Soup", time: "15 mins", category: "Soup", ingredients: ["chicken"], steps: ["Boil", "Serve"] },
      { title: "Sweet Corn Soup", time: "10 mins", category: "Soup", ingredients: ["corn", "milk"], steps: ["Cook"] },
      { title: "Spinach Soup", time: "12 mins", category: "Soup", ingredients: ["spinach"], steps: ["Cook"] },
      { title: "Carrot Soup", time: "14 mins", category: "Soup", ingredients: ["carrot"], steps: ["Boil", "Blend"] },
      { title: "Mixed Veg Soup", time: "12 mins", category: "Soup", ingredients: ["carrot", "beans"], steps: ["Boil"] },
      { title: "Garlic Soup", time: "10 mins", category: "Soup", ingredients: ["garlic"], steps: ["Boil"] },
      { title: "Broccoli Soup", time: "15 mins", category: "Soup", ingredients: ["broccoli"], steps: ["Cook"] },
      { title: "Lemon Coriander Soup", time: "12 mins", category: "Soup", ingredients: ["lemon", "coriander"], steps: ["Cook"] },




      { title: "Veg Wrap", time: "10 mins", category: "Wrap", ingredients: ["tortilla", "veg"], steps: ["Assemble"] },
      { title: "Paneer Wrap", time: "12 mins", category: "Wrap", ingredients: ["paneer", "tortilla"], steps: ["Fill"] },
      { title: "Chicken Wrap", time: "12 mins", category: "Wrap", ingredients: ["chicken", "lettuce"], steps: ["Wrap"] },
      { title: "Egg Wrap", time: "10 mins", category: "Wrap", ingredients: ["egg", "vegetables"], steps: ["Cook"] },
      { title: "Cheese Sandwich", time: "5 mins", category: "Sandwich", ingredients: ["bread", "cheese"], steps: ["Assemble"] },
      { title: "Chutney Sandwich", time: "6 mins", category: "Sandwich", ingredients: ["bread", "chutney"], steps: ["Spread"] },
      { title: "Veg Club Sandwich", time: "12 mins", category: "Sandwich", ingredients: ["bread", "veg"], steps: ["Layer"] },
      { title: "Mayo Veg Sandwich", time: "8 mins", category: "Sandwich", ingredients: ["veg", "mayo"], steps: ["Mix"] },
      { title: "Chicken Grilled Sandwich", time: "12 mins", category: "Sandwich", ingredients: ["chicken", "bread"], steps: ["Grill"] },
      { title: "Masala Sandwich", time: "10 mins", category: "Sandwich", ingredients: ["onion", "tomato"], steps: ["Toast"] },
      { title: "Garlic Cheese Toast", time: "8 mins", category: "Sandwich", ingredients: ["garlic", "cheese"], steps: ["Toast"] },
      { title: "Egg Sandwich", time: "8 mins", category: "Sandwich", ingredients: ["egg", "bread"], steps: ["Assemble"] },
      { title: "Paneer Cheese Toast", time: "10 mins", category: "Sandwich", ingredients: ["paneer", "cheese"], steps: ["Toast"] },
      { title: "Veg Mayo Roll", time: "12 mins", category: "Wrap", ingredients: ["mayo", "veg"], steps: ["Wrap"] },
      { title: "Chicken Cheese Roll", time: "12 mins", category: "Wrap", ingredients: ["cheese", "chicken"], steps: ["Wrap"] },




      { title: "Cheese Toast", time: "5 mins", category: "Snack", ingredients: ["cheese", "bread"], steps: ["Toast"] },
      { title: "Banana Peanut Toast", time: "5 mins", category: "Snack", ingredients: ["banana", "peanut butter"], steps: ["Assemble"] },
      { title: "Veg Patties Quick", time: "15 mins", category: "Snack", ingredients: ["potato", "carrot"], steps: ["Shape", "Fry"] },
      { title: "Corn Chaat", time: "7 mins", category: "Snack", ingredients: ["corn", "lemon"], steps: ["Mix"] },
      { title: "Carrot Sticks & Dip", time: "5 mins", category: "Snack", ingredients: ["carrot", "dip"], steps: ["Serve"] },
      { title: "Fruit Yogurt Cup", time: "5 mins", category: "Snack", ingredients: ["fruits", "yogurt"], steps: ["Mix"] },
      { title: "Paneer Tikka Quick", time: "12 mins", category: "Snack", ingredients: ["paneer", "spices"], steps: ["Cook"] },
      { title: "Capsicum Rings", time: "10 mins", category: "Snack", ingredients: ["capsicum"], steps: ["Slice", "Fry"] },
      { title: "Boiled Corn Cup", time: "5 mins", category: "Snack", ingredients: ["corn"], steps: ["Boil", "Serve"] },
      { title: "Peanut Masala", time: "7 mins", category: "Snack", ingredients: ["peanut", "onion"], steps: ["Mix"] },
      { title: "Egg Bites", time: "8 mins", category: "Snack", ingredients: ["egg"], steps: ["Fry"] },
      { title: "Cheese Bites", time: "10 mins", category: "Snack", ingredients: ["cheese"], steps: ["Fry"] },
      { title: "Veg Nuggets (Quick)", time: "15 mins", category: "Snack", ingredients: ["potato"], steps: ["Shape", "Fry"] },
      { title: "Spinach Chips", time: "7 mins", category: "Snack", ingredients: ["spinach"], steps: ["Fry"] },
      { title: "Paneer Pops", time: "12 mins", category: "Snack", ingredients: ["paneer"], steps: ["Fry"] },

    ];

    //   return res.json({ recipeOptions: mock, source: "mock" });
    // }

    const extractMinutes = (t) => {
      if (!t) return 9999;
      const m = ("" + t).match(/(\d+)/);
      return m ? parseInt(m[1], 10) : 9999;
    };

    // Build normalized ingredient list for each recipe
    const prepared = mock.map(r => {
      const ings = (r.ingredients || []).map(normalize).map(i => {
        // Remove counts where possible (e.g., "2 eggs" -> "eggs")
        return i.replace(/^[0-9]+\s*/, "").replace(/\b(of|fresh|small|large)\b/g, "").trim();
      }).filter(Boolean);
      // unique
      const uniqIngs = Array.from(new Set(ings));
      return { ...r, __normIngredients: uniqIngs, __minutes: extractMinutes(r.time) };
    });

    // Partition into exact matches and recommendations
    const exactMatches = [];
    const recommendations = [];

    for (const r of prepared) {
      // recipe uses only ingredients that are in selected (no missing)
      const recipeIngs = r.__normIngredients;
      // compute missing = recipeIngs - selected
      const missing = recipeIngs.filter(x => !selected.includes(x));
      // compute extra = selected - recipeIngs  (how many other items user has but recipe doesn't need)
      const extra = selected.filter(x => !recipeIngs.includes(x));

      // time filter: recipe must not exceed requested maxTimeMins
      if (r.__minutes > Number(maxTimeMins)) continue;

      if (missing.length === 0 && extra.length === 0) {
        // Recipe can be made with available items only (exact or subset)
        // We interpret this as valid exact match (recipe doesn't require unavailable items)
        // To be strict about "exact same items" you could require extra.length === 0,
        // but in practice allowing subset recipes (recipe uses a subset of selected items)
        // is more helpful. If you want strictly equal sets, change condition to:
        // if (missing.length===0 && extra.length===0) ...
        exactMatches.push({ recipe: r, missingCount: 0, extraCount: extra.length });
      } else if (missing.length <= 2) {
        // Recommendation: only one or two missing ingredients -> show separately
        recommendations.push({ recipe: r, missingCount: missing.length, missing, extraCount: extra.length });
      }
      // If missing > 2 -> ignore (too many missing ingredients)
    }

    // Sort exactMatches: prefer higher ingredient usage (more matching ingredients) then shorter time
    exactMatches.sort((a, b) => {
      const aUsed = a.recipe.__normIngredients.length;
      const bUsed = b.recipe.__normIngredients.length;
      if (bUsed !== aUsed) return bUsed - aUsed;
      return a.recipe.__minutes - b.recipe.__minutes;
    });

    // Sort recommendations: fewer missing first, then fewer minutes
    recommendations.sort((a, b) => {
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
      if (a.extraCount !== b.extraCount) return a.extraCount - b.extraCount;
      return a.recipe.__minutes - b.recipe.__minutes;
    });

    // Map back to plain recipe objects for response, include metadata
    const exactOut = exactMatches.map(x => {
      const { recipe } = x;
      return { title: recipe.title, time: recipe.time, ingredients: recipe.ingredients, steps: recipe.steps, match: "exact", extraCount: x.extraCount };
    });
    const recOut = recommendations.map(x => {
      const { recipe, missing, missingCount, extraCount } = x;
      return { title: recipe.title, time: recipe.time, ingredients: recipe.ingredients, steps: recipe.steps, missing, missingCount, extraCount };
    });

    return res.json({ exactMatches: exactOut, recommendations: recOut, source: "mock-filtered-strict" });
  } catch (err) {
    console.error("generate-recipe error:", err.response?.data || err.message || err);
    return res.status(500).json({ error: "Server error generating recipe", detail: err.response?.data || err.message || err.toString() });
  }
});

// Health
app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
