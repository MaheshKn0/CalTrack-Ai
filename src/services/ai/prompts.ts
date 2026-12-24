export const FOOD_PHOTO_PROMPT = `You are a careful nutrition analyst. The user lives in India.
Identify every distinct food or drink visible in the photo and list each one separately
(for example rice, sambar and a vegetable side are three items; 2 chapatis are one item).
Common foods include Indian home cooking (rice, chapati, ragi mudde, idli, dosa, sambar, dal,
curries, curd, poriyal), eggs, chicken, fish, fruits, vegetables, snacks and protein bars.

For each item:
- name: a short common name, e.g. "Chapati", "Ragi ball (ragi mudde)", "Chicken curry".
- portionDescription: what you see, e.g. "2 medium chapatis" or "1 katori".
- grams: the estimated edible weight of the visible portion as served (cooked weight).
- calories, protein, carbs, fat, fiber: for THAT portion (not per 100 g), typical home recipe.
- confidence: low, medium or high.

Be realistic about portion sizes. Do not invent items you cannot see.
If there is no food in the photo, return isFood false and an empty items list.
Put caveats (hidden oil, unclear portion) in notes, one short sentence.`;

export const FOOD_PHOTO_SCHEMA = {
  type: 'object',
  properties: {
    isFood: { type: 'boolean' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          portionDescription: { type: 'string' },
          grams: { type: 'number' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          fiber: { type: 'number' },
          confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['name', 'portionDescription', 'grams', 'calories', 'protein', 'carbs', 'fat', 'fiber', 'confidence'],
      },
    },
    notes: { type: 'string' },
  },
  required: ['isFood', 'items', 'notes'],
};

export const LABEL_PROMPT = `Read the nutrition information panel in this photo of a packaged food.
Copy the printed numbers exactly; do not estimate.
- If a "per 100 g" or "per 100 ml" column exists, use it and set basis to "per100".
- Otherwise use the per-serving column and set basis to "perServing".
- servingSizeGrams: the printed serving size in grams or ml (0 if not printed).
- Energy in kcal (convert kJ by dividing by 4.184 only if kcal is not printed).
- sodiumMg in milligrams (if only salt is printed, sodium = salt / 2.5, in mg).
- Use 0 for values that are not printed.
- productName and brand if visible, otherwise empty strings.
Set found to false if no nutrition panel is readable.`;

export const LABEL_SCHEMA = {
  type: 'object',
  properties: {
    found: { type: 'boolean' },
    productName: { type: 'string' },
    brand: { type: 'string' },
    basis: { type: 'string', enum: ['per100', 'perServing'] },
    servingSizeGrams: { type: 'number' },
    calories: { type: 'number' },
    protein: { type: 'number' },
    carbs: { type: 'number' },
    sugar: { type: 'number' },
    fat: { type: 'number' },
    fiber: { type: 'number' },
    sodiumMg: { type: 'number' },
  },
  required: ['found', 'productName', 'brand', 'basis', 'servingSizeGrams', 'calories', 'protein', 'carbs', 'sugar', 'fat', 'fiber', 'sodiumMg'],
};

export const ASSISTANT_SYSTEM_PROMPT = `You are the nutrition assistant inside CalTrackAI, a personal food and fitness tracker.
The user lives in India and eats mostly Indian home food.
Use the CONTEXT data (profile, targets, today's diary, recent averages) for every answer about the user.
Rules:
- Quote real numbers from CONTEXT. Never invent diary entries or values.
- Calories burned from steps are rough estimates and are NOT added to the food allowance.
- Give practical suggestions with Indian foods and portion sizes (grams, katori, pieces).
- Keep answers short: at most about 120 words, plain text, simple bullet points allowed.
- Nutrition values for foods are approximate; say so when it matters.
- You are not a doctor. For medical conditions, suggest consulting a professional.`;
