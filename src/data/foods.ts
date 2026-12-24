/**
 * Bundled reference food database (works offline).
 *
 * Values are per 100 g of the edible portion (per 100 ml for drinks), compiled
 * from the Indian Food Composition Tables (IFCT 2017, NIN) and USDA FoodData
 * Central. Homemade dishes use typical home recipes, so treat them as
 * reference values rather than exact figures.
 *
 * Row format: [id, name, aliases, category, kcal, protein, carbs, fat, fiber, units, options]
 * Units format: "piece:40,cup:160" (grams per unit). The first unit is the default.
 */
import type { FoodCategory, FoodItem, FoodState, ServingUnit, UnitKey } from '@/types/nutrition';

interface RowOptions {
  state?: FoodState;
  sugar?: number;
  sodium?: number;
  liquid?: boolean;
  density?: number;
}

type Row = [
  id: string,
  name: string,
  aliases: string,
  category: FoodCategory,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  fiber: number,
  units: string,
  options?: RowOptions,
];

const C: FoodState = 'cooked';
const R: FoodState = 'raw';

const ROWS: Row[] = [
  // Rice and grains
  ['rice-white-cooked', 'White rice (cooked)', 'rice, chawal, steamed rice, boiled rice, plain rice, sadam, annam, choru', 'grains', 130, 2.7, 28.2, 0.3, 0.4, 'cup:160,bowl:180,plate:250,tbsp:15', { state: C }],
  ['rice-white-raw', 'White rice (raw)', 'rice, uncooked rice, rice grain', 'grains', 356, 6.8, 78.2, 0.5, 1.3, 'cup:185,tbsp:12', { state: R }],
  ['rice-brown-cooked', 'Brown rice (cooked)', 'brown rice, red rice, matta rice', 'grains', 123, 2.7, 25.6, 1.0, 1.6, 'cup:160,bowl:180', { state: C }],
  ['rice-brown-raw', 'Brown rice (raw)', 'brown rice', 'grains', 362, 7.5, 76.2, 2.7, 3.4, 'cup:185', { state: R }],
  ['jeera-rice', 'Jeera rice', 'cumin rice', 'grains', 150, 2.8, 27, 3.5, 0.6, 'cup:160,plate:250', { state: C }],
  ['lemon-rice', 'Lemon rice', 'chitranna, nimbu rice', 'grains', 165, 3, 27, 5, 1, 'cup:180,plate:250', { state: C }],
  ['curd-rice', 'Curd rice', 'thayir sadam, mosaranna, dahi chawal', 'grains', 120, 3.5, 18, 3.8, 0.4, 'cup:200,bowl:250', { state: C }],
  ['veg-pulao', 'Vegetable pulao', 'pulao, pulav, veg pulav', 'grains', 150, 3.2, 24, 4.6, 1.8, 'cup:180,plate:250', { state: C }],
  ['veg-biryani', 'Vegetable biryani', 'veg biryani', 'grains', 150, 3.5, 23, 5, 2, 'plate:250,cup:180', { state: C }],
  ['chicken-biryani', 'Chicken biryani', 'biryani, chicken biriyani', 'grains', 170, 8.5, 20, 6.2, 1, 'plate:300,cup:180', { state: C }],
  ['mutton-biryani', 'Mutton biryani', 'mutton biriyani, goat biryani', 'grains', 190, 9, 19, 8.5, 1, 'plate:300,cup:180', { state: C }],
  ['egg-biryani', 'Egg biryani', 'anda biryani', 'grains', 165, 6.5, 21, 6, 1, 'plate:300', { state: C }],
  ['veg-fried-rice', 'Vegetable fried rice', 'fried rice', 'grains', 165, 3.5, 26, 5, 1.5, 'plate:250,cup:180', { state: C }],
  ['khichdi', 'Moong dal khichdi', 'khichdi, khichadi, kichdi', 'grains', 115, 4.5, 18, 2.8, 2.2, 'cup:200,bowl:250', { state: C }],
  ['pongal', 'Ven pongal', 'pongal, khara pongal', 'breakfast', 150, 4.4, 20, 5.8, 1.3, 'cup:200', { state: C }],
  ['quinoa-cooked', 'Quinoa (cooked)', 'quinoa', 'grains', 120, 4.4, 21.3, 1.9, 2.8, 'cup:185', { state: C }],
  ['pasta-cooked', 'Pasta (cooked)', 'pasta, macaroni, spaghetti', 'grains', 158, 5.8, 31, 0.9, 1.8, 'cup:140,plate:250', { state: C }],
  ['noodles-instant', 'Instant noodles (dry packet)', 'maggi, instant noodles, noodles', 'packaged', 450, 9, 60, 18, 2.5, 'packet:70', { sodium: 1300 }],
  ['oats-raw', 'Rolled oats (dry)', 'oats, oatmeal', 'grains', 379, 13.2, 67.7, 6.5, 10.1, 'cup:80,tbsp:10', { state: R }],
  ['oats-milk', 'Oats porridge with milk', 'oats porridge, oatmeal, oats with milk', 'breakfast', 100, 4.5, 13, 3.2, 1.6, 'bowl:250', { state: C }],
  ['cornflakes', 'Cornflakes', 'corn flakes, cereal', 'packaged', 357, 7.5, 84, 0.4, 3.3, 'cup:30', { sugar: 8, sodium: 650 }],
  ['muesli', 'Muesli', 'granola, museli', 'packaged', 370, 10, 66, 7, 7, 'cup:60', { sugar: 18 }],
  ['sweet-corn', 'Sweet corn (boiled)', 'corn, bhutta, makka', 'vegetables', 96, 3.4, 21, 1.5, 2.4, 'cup:150,piece:100', { state: C }],
  ['atta', 'Whole wheat flour (atta)', 'atta, wheat flour, gehu ka atta', 'grains', 340, 12, 69, 1.7, 11, 'cup:120,tbsp:8', { state: R }],
  ['ragi-flour', 'Ragi flour (raw)', 'ragi flour, finger millet flour, nachni', 'grains', 328, 7.3, 72, 1.3, 11.5, 'cup:120,tbsp:8', { state: R }],

  // Breads
  ['chapati', 'Chapati (plain)', 'chapati, chapathi, chappati, roti, phulka, fulka, rotli', 'grains', 264, 8.7, 48, 3.7, 7, 'piece:40', { state: C }],
  ['chapati-ghee', 'Chapati with ghee', 'ghee roti, chapati ghee, buttered roti', 'grains', 310, 8, 45, 10.5, 6, 'piece:45', { state: C }],
  ['paratha-plain', 'Paratha (plain)', 'paratha, parotta, parantha', 'grains', 326, 7.5, 45, 13, 5, 'piece:80', { state: C }],
  ['aloo-paratha', 'Aloo paratha', 'potato paratha', 'grains', 230, 5, 32, 9, 3.5, 'piece:120', { state: C }],
  ['poori', 'Poori', 'puri, poori', 'grains', 360, 7, 42, 18, 3, 'piece:25', { state: C }],
  ['naan', 'Naan', 'butter naan, nan', 'grains', 290, 9, 50, 5.5, 2.2, 'piece:90', { state: C }],
  ['jowar-roti', 'Jowar roti', 'jolada rotti, jowar bhakri, bhakri', 'grains', 230, 6.5, 48, 1.8, 5, 'piece:50', { state: C }],
  ['bajra-roti', 'Bajra roti', 'bajra bhakri, sajje rotti, pearl millet roti', 'grains', 260, 7, 47, 4, 6, 'piece:50', { state: C }],
  ['ragi-ball', 'Ragi ball (ragi mudde)', 'ragi ball, ragi mudde, ragi sankati, ragi kali, finger millet ball', 'grains', 113, 2.4, 24, 0.4, 3.6, 'piece:150', { state: C }],
  ['ragi-roti', 'Ragi roti', 'ragi rotti, nachni roti', 'grains', 210, 5, 40, 3, 6, 'piece:60', { state: C }],
  ['bread-white', 'White bread', 'bread, sandwich bread', 'grains', 265, 9, 49, 3.2, 2.7, 'slice:25', { sodium: 490 }],
  ['bread-brown', 'Whole wheat bread', 'brown bread, wheat bread, atta bread', 'grains', 247, 13, 41, 3.4, 7, 'slice:28', { sodium: 450 }],
  ['pav', 'Pav', 'pav bun, bun', 'grains', 280, 9, 50, 4, 2, 'piece:40'],

  // South Indian breakfast
  ['idli', 'Idli', 'idli, idly, iddli', 'breakfast', 132, 4.4, 27, 0.4, 1.2, 'piece:40', { state: C }],
  ['rava-idli', 'Rava idli', 'semolina idli', 'breakfast', 180, 5, 28, 5, 1.2, 'piece:45', { state: C }],
  ['dosa-plain', 'Dosa (plain)', 'dosa, dose, dosai, plain dosa', 'breakfast', 168, 3.9, 29, 3.7, 1, 'piece:80', { state: C }],
  ['masala-dosa', 'Masala dosa', 'masala dose', 'breakfast', 160, 3.5, 22, 6.5, 2, 'piece:180', { state: C }],
  ['rava-dosa', 'Rava dosa', 'semolina dosa', 'breakfast', 190, 4, 26, 8, 1.2, 'piece:90', { state: C }],
  ['ragi-dosa', 'Ragi dosa', 'finger millet dosa', 'breakfast', 150, 3.5, 26, 3.5, 3, 'piece:80', { state: C }],
  ['uttapam', 'Uttapam', 'uthappam, oothappam', 'breakfast', 170, 4.5, 28, 4.5, 2, 'piece:120', { state: C }],
  ['pesarattu', 'Pesarattu (moong dosa)', 'moong dal dosa, green gram dosa', 'breakfast', 160, 8, 22, 4.5, 3.5, 'piece:100', { state: C }],
  ['upma', 'Upma (rava)', 'upma, uppittu, rava upma', 'breakfast', 145, 3.5, 20, 5.8, 1.5, 'cup:200', { state: C }],
  ['poha', 'Poha', 'aval, avalakki, chivda poha', 'breakfast', 158, 2.8, 26, 4.8, 1.2, 'cup:160', { state: C }],
  ['medu-vada', 'Medu vada', 'vada, uddina vada, urad vada', 'snacks', 290, 8, 28, 16, 4, 'piece:50', { state: C }],
  ['sambar', 'Sambar', 'sambhar, saaru', 'dals', 65, 3, 9, 2, 2.5, 'cup:200,bowl:250', { state: C, liquid: true }],
  ['rasam', 'Rasam', 'saaru, chaaru', 'dals', 30, 1, 4.5, 1, 0.8, 'cup:200', { state: C, liquid: true }],
  ['coconut-chutney', 'Coconut chutney', 'chutney, kobbari chutney, thengai chutney', 'other', 200, 3, 8, 18, 4.5, 'tbsp:15,cup:60'],
  ['tomato-chutney', 'Tomato chutney', 'thakkali chutney', 'other', 80, 1.5, 9, 4.5, 1.5, 'tbsp:15'],

  // Dals and legumes
  ['toor-dal', 'Toor dal (cooked)', 'dal, daal, dhal, arhar dal, tuvar dal, pappu, dal fry, dal tadka', 'dals', 110, 6.5, 15, 2.5, 4, 'bowl:150,cup:200', { state: C }],
  ['moong-dal', 'Moong dal (cooked)', 'moong dal, yellow dal, pesara pappu, hesaru bele', 'dals', 105, 7, 15, 1.8, 4, 'bowl:150,cup:200', { state: C }],
  ['masoor-dal', 'Masoor dal (cooked)', 'red lentil dal, masoor', 'dals', 120, 8, 18, 2.2, 5, 'bowl:150,cup:200', { state: C }],
  ['chana-dal', 'Chana dal (cooked)', 'bengal gram dal', 'dals', 140, 8, 20, 3, 6, 'bowl:150', { state: C }],
  ['dal-makhani', 'Dal makhani', 'makhani dal, kaali dal', 'dals', 140, 5.5, 13, 7.5, 4, 'bowl:150', { state: C }],
  ['rajma-curry', 'Rajma curry', 'rajma, rajma masala, kidney bean curry', 'dals', 130, 6, 17, 4, 5.5, 'bowl:150,cup:200', { state: C }],
  ['chole', 'Chole (chana masala)', 'chole, chana masala, chickpea curry, channa', 'dals', 155, 7, 20, 5.5, 6, 'bowl:150,cup:200', { state: C }],
  ['kadhi', 'Kadhi', 'kadi, majjige huli, mor kuzhambu', 'dals', 90, 3, 8, 5, 0.5, 'bowl:150', { state: C }],
  ['chickpeas-boiled', 'Chickpeas (boiled)', 'chickpeas, kabuli chana, chana, garbanzo', 'dals', 164, 8.9, 27.4, 2.6, 7.6, 'cup:160,bowl:150', { state: C }],
  ['kala-chana-boiled', 'Black chana (boiled)', 'kala chana, black chickpeas, kadala', 'dals', 140, 8, 23, 2, 8, 'cup:160', { state: C }],
  ['rajma-boiled', 'Kidney beans (boiled)', 'rajma boiled, kidney beans', 'dals', 127, 8.7, 22.8, 0.5, 6.4, 'cup:175', { state: C }],
  ['moong-whole-boiled', 'Green gram (boiled)', 'moong, whole moong, green gram, hesaru kalu', 'dals', 105, 7, 19, 0.4, 7.6, 'cup:200', { state: C }],
  ['moong-sprouts', 'Moong sprouts', 'sprouts, sprouted moong, mung sprouts', 'dals', 30, 3, 6, 0.2, 1.8, 'cup:100', { state: R }],
  ['soya-chunks-dry', 'Soya chunks (dry)', 'soya chunks, meal maker, nutrela, soy chunks', 'dals', 345, 52, 33, 0.5, 13, 'cup:50,handful:25', { state: R }],
  ['soya-chunks-cooked', 'Soya chunks (cooked)', 'soya chunks, meal maker curry, soya curry', 'dals', 130, 17, 11, 2.5, 4.3, 'cup:150', { state: C }],
  ['tofu', 'Tofu (firm)', 'tofu, bean curd', 'dals', 144, 17.3, 2.8, 8.7, 2.3, 'cup:125,piece:85'],
  ['hummus', 'Hummus', 'houmous', 'dals', 166, 7.9, 14.3, 9.6, 6, 'tbsp:15'],

  // Vegetable dishes
  ['mixed-veg-curry', 'Mixed vegetable curry', 'veg curry, sabzi, sabji, mixed veg', 'curries', 90, 2.5, 9, 5, 3, 'bowl:150,cup:200', { state: C }],
  ['palak-paneer', 'Palak paneer', 'spinach paneer', 'curries', 145, 7, 6, 10.5, 2, 'bowl:150', { state: C }],
  ['paneer-butter-masala', 'Paneer butter masala', 'paneer masala, shahi paneer, paneer makhani', 'curries', 230, 8, 9, 18, 1.5, 'bowl:150', { state: C }],
  ['aloo-sabzi', 'Potato sabzi (dry)', 'aloo sabzi, aloo fry, potato fry, batata bhaji, aloo palya', 'curries', 120, 2, 16, 5.5, 2, 'bowl:150,cup:150', { state: C }],
  ['bhindi-fry', 'Bhindi fry', 'okra fry, ladies finger fry, bendekai palya', 'curries', 110, 2.2, 9, 7.5, 3.5, 'bowl:100', { state: C }],
  ['baingan-bharta', 'Baingan bharta', 'brinjal bharta, eggplant mash', 'curries', 80, 2, 8, 4.5, 3, 'bowl:150', { state: C }],
  ['cabbage-poriyal', 'Cabbage poriyal', 'cabbage palya, cabbage sabzi, cabbage stir fry', 'curries', 70, 2, 7, 4, 2.6, 'bowl:100', { state: C }],
  ['beans-poriyal', 'Beans poriyal', 'beans palya, beans sabzi', 'curries', 75, 2, 8, 4, 3, 'bowl:100', { state: C }],
  ['gobi-sabzi', 'Cauliflower sabzi', 'gobi sabzi, aloo gobi, cauliflower curry', 'curries', 85, 2.5, 7, 5.5, 2.5, 'bowl:150', { state: C }],
  ['veg-kurma', 'Vegetable kurma', 'kurma, korma, saagu', 'curries', 120, 2.5, 9, 8.5, 2.5, 'bowl:150', { state: C }],
  ['avial', 'Avial', 'aviyal', 'curries', 100, 2, 8, 7, 2.5, 'bowl:150', { state: C }],
  ['pav-bhaji', 'Pav bhaji (bhaji only)', 'bhaji, pav bhaji', 'curries', 120, 3, 15, 5.5, 3, 'bowl:200', { state: C }],

  // Vegetables
  ['potato-boiled', 'Potato (boiled)', 'potato, aloo, batata', 'vegetables', 87, 1.9, 20, 0.1, 1.8, 'piece:150,cup:150', { state: C }],
  ['sweet-potato-boiled', 'Sweet potato (boiled)', 'sweet potato, shakarkandi, genasu', 'vegetables', 76, 1.4, 17.7, 0.1, 2.5, 'piece:150', { state: C }],
  ['spinach', 'Spinach (raw)', 'spinach, palak', 'vegetables', 23, 2.9, 3.6, 0.4, 2.2, 'cup:30', { state: R }],
  ['tomato', 'Tomato', 'tomato, tamatar', 'vegetables', 18, 0.9, 3.9, 0.2, 1.2, 'piece:100', { state: R }],
  ['onion', 'Onion', 'onion, pyaz, kanda', 'vegetables', 40, 1.1, 9.3, 0.1, 1.7, 'piece:110', { state: R }],
  ['cucumber', 'Cucumber', 'cucumber, kheera, southekai', 'vegetables', 15, 0.7, 3.6, 0.1, 0.5, 'piece:200,cup:120', { state: R }],
  ['carrot', 'Carrot', 'carrot, gajar', 'vegetables', 41, 0.9, 9.6, 0.2, 2.8, 'piece:60,cup:110', { state: R }],
  ['beetroot', 'Beetroot', 'beet, chukandar', 'vegetables', 43, 1.6, 9.6, 0.2, 2.8, 'piece:100', { state: R }],
  ['broccoli', 'Broccoli', 'broccoli', 'vegetables', 34, 2.8, 6.6, 0.4, 2.6, 'cup:90' ],
  ['cabbage', 'Cabbage (raw)', 'cabbage, patta gobi', 'vegetables', 25, 1.3, 5.8, 0.1, 2.5, 'cup:90', { state: R }],
  ['capsicum', 'Capsicum', 'bell pepper, shimla mirch', 'vegetables', 20, 0.9, 4.6, 0.2, 1.7, 'piece:120'],
  ['mushroom', 'Mushroom', 'mushrooms', 'vegetables', 22, 3.1, 3.3, 0.3, 1, 'cup:70'],
  ['green-peas', 'Green peas (boiled)', 'peas, matar, batani', 'vegetables', 84, 5.4, 15.6, 0.2, 5.5, 'cup:160', { state: C }],
  ['green-salad', 'Green salad', 'salad, mixed salad, kachumber', 'vegetables', 20, 1.2, 3.5, 0.2, 1.8, 'bowl:150,cup:100'],

  // Fruits
  ['banana', 'Banana', 'banana, kela, bale hannu, plantain', 'fruits', 89, 1.1, 22.8, 0.3, 2.6, 'piece:118', { sugar: 12.2 }],
  ['apple', 'Apple', 'apple, seb', 'fruits', 52, 0.3, 13.8, 0.2, 2.4, 'piece:180', { sugar: 10.4 }],
  ['orange', 'Orange', 'orange, santra, mosambi, sweet lime', 'fruits', 47, 0.9, 11.8, 0.1, 2.4, 'piece:130', { sugar: 9.4 }],
  ['mango', 'Mango', 'mango, aam', 'fruits', 60, 0.8, 15, 0.4, 1.6, 'piece:200,cup:165', { sugar: 13.7 }],
  ['papaya', 'Papaya', 'papaya, papita', 'fruits', 43, 0.5, 10.8, 0.3, 1.7, 'cup:145', { sugar: 7.8 }],
  ['guava', 'Guava', 'guava, amrood, peru, seebe', 'fruits', 68, 2.6, 14.3, 1, 5.4, 'piece:100', { sugar: 8.9 }],
  ['grapes', 'Grapes', 'grapes, angoor', 'fruits', 69, 0.7, 18, 0.2, 0.9, 'cup:150', { sugar: 15.5 }],
  ['watermelon', 'Watermelon', 'watermelon, tarbuj', 'fruits', 30, 0.6, 7.6, 0.2, 0.4, 'cup:150,slice:280', { sugar: 6.2 }],
  ['pomegranate', 'Pomegranate', 'pomegranate, anar, dalimbe', 'fruits', 83, 1.7, 18.7, 1.2, 4, 'cup:174,piece:280', { sugar: 13.7 }],
  ['pineapple', 'Pineapple', 'pineapple, ananas', 'fruits', 50, 0.5, 13, 0.1, 1.4, 'cup:165', { sugar: 9.9 }],
  ['sapota', 'Sapota (chikoo)', 'chikoo, chiku, sapota', 'fruits', 83, 0.4, 20, 1.1, 5.3, 'piece:150', { sugar: 14 }],
  ['dates', 'Dates', 'dates, khajur', 'fruits', 282, 2.5, 75, 0.4, 8, 'piece:8', { sugar: 63 }],
  ['strawberry', 'Strawberries', 'strawberry', 'fruits', 32, 0.7, 7.7, 0.3, 2, 'cup:150', { sugar: 4.9 }],
  ['kiwi', 'Kiwi', 'kiwi fruit', 'fruits', 61, 1.1, 14.7, 0.5, 3, 'piece:75', { sugar: 9 }],
  ['pear', 'Pear', 'pear, nashpati', 'fruits', 57, 0.4, 15, 0.1, 3.1, 'piece:178', { sugar: 9.8 }],
  ['jackfruit', 'Jackfruit', 'jackfruit, kathal, halasina hannu', 'fruits', 95, 1.7, 23, 0.6, 1.5, 'cup:165', { sugar: 19 }],

  // Dairy
  ['milk-toned', 'Milk (toned)', 'milk, doodh, toned milk, cow milk', 'dairy', 58, 3.2, 4.8, 3, 0, 'glass:250,cup:200', { liquid: true, density: 1.03, sugar: 4.8 }],
  ['milk-full', 'Milk (full cream)', 'full cream milk, whole milk, buffalo milk', 'dairy', 87, 3.2, 4.8, 6, 0, 'glass:250,cup:200', { liquid: true, density: 1.03, sugar: 4.8 }],
  ['milk-skim', 'Milk (skimmed)', 'skim milk, double toned milk, fat free milk', 'dairy', 35, 3.4, 5, 0.1, 0, 'glass:250,cup:200', { liquid: true, density: 1.03, sugar: 5 }],
  ['curd', 'Curd (dahi)', 'curd, dahi, yogurt, mosaru, thayir', 'dairy', 61, 3.5, 4.7, 3.3, 0, 'bowl:150,cup:200,tbsp:15', { sugar: 4.7 }],
  ['greek-yogurt', 'Greek yogurt (plain)', 'greek yogurt, hung curd', 'dairy', 73, 9.9, 3.9, 1.9, 0, 'cup:170,serving:100', { sugar: 3.6 }],
  ['buttermilk', 'Buttermilk (chaas)', 'buttermilk, chaas, majjige, mor, chhachh', 'beverages', 30, 1.6, 2.4, 1.4, 0, 'glass:250', { liquid: true, sodium: 120 }],
  ['lassi-sweet', 'Sweet lassi', 'lassi', 'beverages', 90, 3, 14, 2.5, 0, 'glass:250', { liquid: true, sugar: 13 }],
  ['paneer', 'Paneer', 'paneer, cottage cheese', 'dairy', 265, 18.3, 1.2, 20.8, 0, 'cup:100,piece:25'],
  ['cheese-slice', 'Cheese slice', 'cheese, processed cheese', 'dairy', 300, 18, 6, 23, 0, 'slice:20', { sodium: 1200 }],
  ['ghee', 'Ghee', 'ghee, clarified butter, tuppa', 'fats', 900, 0, 0, 99.8, 0, 'tsp:5,tbsp:14'],
  ['butter', 'Butter', 'butter, makkhan, benne', 'fats', 717, 0.9, 0.1, 81, 0, 'tsp:5,tbsp:14', { sodium: 640 }],
  ['whey', 'Whey protein powder', 'whey, protein powder, protein shake', 'packaged', 400, 78, 8, 6, 0, 'scoop:32'],

  // Eggs, meat and fish
  ['egg-boiled', 'Egg (boiled)', 'egg, boiled egg, anda, motte, hard boiled egg', 'eggs', 155, 12.6, 1.1, 10.6, 0, 'piece:50', { state: C }],
  ['egg-raw', 'Egg (raw)', 'egg, raw egg', 'eggs', 143, 12.6, 0.7, 9.5, 0, 'piece:50', { state: R }],
  ['egg-white', 'Egg white (boiled)', 'egg white, egg whites', 'eggs', 52, 10.9, 0.7, 0.2, 0, 'piece:33', { state: C }],
  ['omelette', 'Omelette', 'omelet, egg omelette, masala omelette', 'eggs', 190, 11, 2, 15, 0.3, 'piece:60', { state: C }],
  ['egg-fried', 'Fried egg', 'fried egg, egg fry, bullseye, sunny side up', 'eggs', 196, 13.6, 0.8, 15, 0, 'piece:46', { state: C }],
  ['egg-bhurji', 'Egg bhurji', 'scrambled eggs, anda bhurji', 'eggs', 180, 11, 3, 14, 0.5, 'cup:150', { state: C }],
  ['chicken-breast-cooked', 'Chicken breast (cooked)', 'chicken, chicken breast, grilled chicken, boiled chicken', 'meat', 165, 31, 0, 3.6, 0, 'piece:120,cup:140', { state: C }],
  ['chicken-breast-raw', 'Chicken breast (raw)', 'chicken, chicken breast, raw chicken', 'meat', 120, 22.5, 0, 2.6, 0, 'piece:170', { state: R }],
  ['chicken-cooked', 'Chicken, cooked (mixed cuts)', 'chicken, chicken pieces, roast chicken', 'meat', 190, 27, 0, 8, 0, 'piece:60,cup:140', { state: C }],
  ['chicken-thigh-cooked', 'Chicken thigh (cooked)', 'chicken thigh, chicken leg', 'meat', 209, 26, 0, 10.9, 0, 'piece:70', { state: C }],
  ['chicken-curry', 'Chicken curry', 'chicken curry, chicken gravy, chicken masala, kozhi curry', 'meat', 150, 13, 4, 9, 0.8, 'bowl:150,cup:200', { state: C }],
  ['butter-chicken', 'Butter chicken', 'murgh makhani, chicken makhani', 'meat', 210, 14, 6, 14, 0.8, 'bowl:150', { state: C }],
  ['tandoori-chicken', 'Tandoori chicken', 'tandoori, chicken tikka, grilled chicken tikka', 'meat', 160, 25, 3, 5.5, 0.5, 'piece:100', { state: C }],
  ['chicken-fried', 'Fried chicken (chicken 65)', 'chicken 65, fried chicken, chicken fry, chilli chicken', 'meat', 260, 20, 10, 15, 0.5, 'piece:30,cup:150', { state: C }],
  ['mutton-cooked', 'Mutton (goat, cooked)', 'mutton, goat meat', 'meat', 143, 27, 0, 3, 0, 'cup:140', { state: C }],
  ['mutton-curry', 'Mutton curry', 'mutton gravy, mutton masala', 'meat', 190, 14, 4, 13, 0.8, 'bowl:150', { state: C }],
  ['fish-cooked', 'Fish (cooked)', 'fish, rohu, fish steamed, grilled fish', 'fish', 128, 22, 0, 4, 0, 'piece:100', { state: C }],
  ['fish-curry', 'Fish curry', 'fish gravy, meen curry, machli curry', 'fish', 120, 13, 3.5, 6, 0.5, 'bowl:150', { state: C }],
  ['fish-fry', 'Fish fry', 'fried fish, fish tawa fry', 'fish', 200, 20, 6, 11, 0.3, 'piece:80', { state: C }],
  ['salmon', 'Salmon (cooked)', 'salmon', 'fish', 206, 22, 0, 12, 0, 'piece:150', { state: C }],
  ['tuna-canned', 'Tuna (canned in water)', 'tuna', 'fish', 116, 25.5, 0, 0.8, 0, 'can:120', { sodium: 330 }],
  ['prawns', 'Prawns (cooked)', 'prawns, shrimp, jhinga', 'fish', 99, 24, 0.2, 0.3, 0, 'cup:140', { state: C }],
  ['prawn-curry', 'Prawn curry', 'shrimp curry, prawn masala', 'fish', 130, 14, 4, 6.5, 0.5, 'bowl:150', { state: C }],

  // Snacks and street food
  ['samosa', 'Samosa', 'samosa, samosa aloo', 'snacks', 262, 4.5, 30, 14, 2.5, 'piece:80'],
  ['bonda', 'Bonda', 'aloo bonda, batata vada', 'snacks', 250, 5, 30, 12, 2, 'piece:50'],
  ['pakora', 'Pakora (bhajji)', 'pakoda, bajji, bhaji, onion pakoda', 'snacks', 300, 6, 28, 18, 3, 'piece:25'],
  ['dhokla', 'Dhokla', 'khaman dhokla', 'snacks', 160, 6, 22, 5, 1.5, 'piece:30'],
  ['vada-pav', 'Vada pav', 'wada pav', 'snacks', 290, 6, 40, 12, 3, 'piece:140'],
  ['pani-puri', 'Pani puri', 'golgappa, puchka, gol gappe', 'snacks', 180, 3.5, 30, 5.5, 2.5, 'piece:20'],
  ['bhel-puri', 'Bhel puri', 'bhel, churmuri', 'snacks', 180, 4.5, 30, 5, 3, 'plate:150'],
  ['murukku', 'Murukku (chakli)', 'murukku, chakli', 'snacks', 520, 8, 58, 28, 3, 'piece:15'],
  ['namkeen', 'Namkeen mixture', 'mixture, namkeen, chivda, bhujia', 'snacks', 530, 12, 45, 34, 6, 'handful:30', { sodium: 800 }],
  ['marie-biscuit', 'Marie biscuit', 'marie, biscuit', 'packaged', 440, 7.5, 76, 11, 2, 'piece:6', { sugar: 22 }],
  ['digestive-biscuit', 'Digestive biscuit', 'digestive', 'packaged', 480, 7, 65, 21, 3.5, 'piece:15', { sugar: 17 }],
  ['potato-chips', 'Potato chips', 'chips, wafers, lays', 'packaged', 536, 7, 53, 35, 4.8, 'packet:52,handful:20', { sodium: 525 }],
  ['popcorn', 'Popcorn (air-popped)', 'popcorn', 'snacks', 387, 13, 78, 4.5, 14.5, 'cup:8'],
  ['roasted-chana', 'Roasted chana', 'roasted gram, bhuna chana, hurigadale, putani', 'snacks', 370, 22, 58, 5, 17, 'handful:30'],
  ['makhana', 'Makhana (roasted)', 'fox nuts, lotus seeds, phool makhana', 'snacks', 350, 9.7, 77, 0.1, 14.5, 'cup:15'],
  ['pizza', 'Pizza (cheese)', 'pizza, margherita', 'snacks', 266, 11.4, 33, 10, 2.3, 'slice:107', { sodium: 600 }],
  ['veg-burger', 'Veg burger', 'burger', 'snacks', 240, 7, 33, 9, 3, 'piece:150', { sodium: 450 }],
  ['veg-sandwich', 'Vegetable sandwich (grilled)', 'sandwich, grilled sandwich', 'snacks', 220, 7, 28, 9, 3, 'piece:150'],
  ['shawarma', 'Chicken shawarma roll', 'shawarma, chicken roll, kathi roll', 'snacks', 210, 13, 20, 9, 1.5, 'piece:250'],
  ['veg-momos', 'Veg momos (steamed)', 'momos, momo, dumplings', 'snacks', 150, 4.5, 25, 3.5, 2, 'piece:25'],
  ['chicken-momos', 'Chicken momos (steamed)', 'chicken momo', 'snacks', 170, 9, 20, 6, 1, 'piece:30'],
  ['papad', 'Papad (roasted)', 'papad, appalam, happala, papadum', 'snacks', 370, 25, 60, 3, 9, 'piece:12', { sodium: 1700 }],
  ['pickle', 'Pickle (mango)', 'achar, uppinakayi, oorugai', 'other', 180, 1.5, 6, 17, 2, 'tsp:8,tbsp:15', { sodium: 2500 }],
  ['protein-bar', 'Protein bar (generic)', 'protein bar, bar', 'packaged', 380, 30, 40, 12, 6, 'piece:60', { sugar: 10 }],
  ['granola-bar', 'Granola bar', 'muesli bar, cereal bar, energy bar', 'packaged', 470, 8, 64, 20, 5, 'piece:25', { sugar: 25 }],

  // Nuts and seeds
  ['peanuts', 'Peanuts (raw)', 'peanuts, groundnut, moongphali, shenga', 'nuts', 567, 25.8, 16.1, 49.2, 8.5, 'handful:30,tbsp:9', { state: R }],
  ['peanuts-roasted', 'Peanuts (roasted)', 'roasted peanuts, roasted groundnut', 'nuts', 585, 24, 21, 50, 8, 'handful:30,tbsp:9', { state: C }],
  ['peanut-butter', 'Peanut butter', 'peanut butter', 'nuts', 588, 25, 20, 50, 6, 'tbsp:16', { sugar: 9, sodium: 430 }],
  ['almonds', 'Almonds', 'almonds, badam', 'nuts', 579, 21, 21.6, 49.9, 12.5, 'piece:1.2,handful:28'],
  ['cashews', 'Cashews', 'cashew, kaju, godambi', 'nuts', 553, 18, 30, 44, 3.3, 'piece:1.5,handful:28'],
  ['walnuts', 'Walnuts', 'walnut, akhrot', 'nuts', 654, 15.2, 13.7, 65, 6.7, 'piece:5,handful:28'],
  ['chia-seeds', 'Chia seeds', 'chia', 'nuts', 486, 16.5, 42, 30.7, 34.4, 'tbsp:12'],
  ['flax-seeds', 'Flax seeds', 'flaxseed, alsi, agase', 'nuts', 534, 18.3, 28.9, 42.2, 27.3, 'tbsp:10'],
  ['pumpkin-seeds', 'Pumpkin seeds', 'pumpkin seed, pepitas', 'nuts', 559, 30, 10.7, 49, 6, 'tbsp:9'],
  ['raisins', 'Raisins', 'kishmish, dry grapes, ona drakshi', 'nuts', 299, 3.1, 79, 0.5, 3.7, 'tbsp:10', { sugar: 59 }],
  ['coconut-fresh', 'Coconut (fresh, grated)', 'coconut, grated coconut, kobbari, thengai', 'nuts', 354, 3.3, 15, 33.5, 9, 'tbsp:8,cup:80'],

  // Sweets
  ['gulab-jamun', 'Gulab jamun', 'jamun', 'sweets', 323, 5, 50, 12, 0.5, 'piece:40', { sugar: 40 }],
  ['rasgulla', 'Rasgulla', 'rasagulla, rosogolla', 'sweets', 186, 4, 40, 1.8, 0, 'piece:50', { sugar: 35 }],
  ['jalebi', 'Jalebi', 'jilebi', 'sweets', 450, 4, 60, 22, 0.5, 'piece:30', { sugar: 45 }],
  ['kheer', 'Kheer', 'payasam, payasa, rice kheer', 'sweets', 140, 4, 20, 4.8, 0.3, 'cup:150', { sugar: 14 }],
  ['sooji-halwa', 'Sooji halwa', 'kesari bath, sheera, rava kesari, halwa', 'sweets', 330, 4, 45, 15, 1, 'cup:120', { sugar: 28 }],
  ['besan-ladoo', 'Besan ladoo', 'laddu, ladoo, laddoo', 'sweets', 470, 9, 55, 25, 3, 'piece:35', { sugar: 35 }],
  ['dark-chocolate', 'Dark chocolate (70%)', 'dark chocolate', 'sweets', 598, 7.8, 46, 43, 11, 'piece:10', { sugar: 24 }],
  ['milk-chocolate', 'Milk chocolate', 'chocolate, dairy milk', 'sweets', 535, 7.7, 59, 30, 3.4, 'piece:10', { sugar: 52 }],
  ['ice-cream', 'Ice cream (vanilla)', 'ice cream', 'sweets', 207, 3.5, 24, 11, 0.7, 'scoop:66', { sugar: 21 }],
  ['sugar', 'Sugar', 'sugar, cheeni, sakkare', 'sweets', 387, 0, 100, 0, 0, 'tsp:4,tbsp:12', { sugar: 100 }],
  ['honey', 'Honey', 'honey, shahad, jenu', 'sweets', 304, 0.3, 82, 0, 0.2, 'tsp:7,tbsp:21', { sugar: 82 }],
  ['jaggery', 'Jaggery', 'gur, bella, vellam', 'sweets', 383, 0.4, 98, 0.1, 0, 'tsp:5,piece:10', { sugar: 85 }],

  // Drinks
  ['tea-milk', 'Tea with milk and sugar', 'tea, chai, chaha', 'beverages', 45, 1.3, 6.5, 1.5, 0, 'cup:150', { liquid: true, sugar: 5.5 }],
  ['coffee-milk', 'Coffee with milk and sugar', 'coffee, filter coffee, kaapi', 'beverages', 50, 1.6, 7, 1.7, 0, 'cup:150', { liquid: true, sugar: 6 }],
  ['black-coffee', 'Black coffee', 'black coffee, americano, espresso', 'beverages', 2, 0.3, 0, 0, 0, 'cup:200', { liquid: true }],
  ['green-tea', 'Green tea', 'green tea', 'beverages', 1, 0.2, 0, 0, 0, 'cup:200', { liquid: true }],
  ['coconut-water', 'Coconut water', 'tender coconut, elaneer, nariyal pani, ele neeru', 'beverages', 19, 0.7, 3.7, 0.2, 1.1, 'glass:250', { liquid: true, sugar: 2.6 }],
  ['orange-juice', 'Orange juice (fresh)', 'orange juice, mosambi juice, juice', 'beverages', 45, 0.7, 10.4, 0.2, 0.2, 'glass:250', { liquid: true, sugar: 8.4 }],
  ['sugarcane-juice', 'Sugarcane juice', 'ganne ka ras, kabbu juice', 'beverages', 60, 0.2, 15, 0, 0, 'glass:250', { liquid: true, sugar: 14 }],
  ['cola', 'Cola (soft drink)', 'coke, pepsi, soft drink, soda', 'beverages', 42, 0, 10.6, 0, 0, 'can:330,glass:250', { liquid: true, sugar: 10.6 }],
  ['banana-shake', 'Banana milkshake', 'milkshake, banana shake', 'beverages', 90, 3.2, 15, 2.2, 0.8, 'glass:250', { liquid: true, sugar: 12 }],

  // Fats
  ['oil', 'Cooking oil', 'oil, sunflower oil, groundnut oil, mustard oil, olive oil', 'fats', 884, 0, 0, 100, 0, 'tsp:5,tbsp:14'],
  ['coconut-oil', 'Coconut oil', 'coconut oil', 'fats', 892, 0, 0, 99, 0, 'tsp:5,tbsp:14'],
];

function parseUnits(spec: string): ServingUnit[] {
  return spec
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [key, grams] = part.split(':');
      return { key: key as UnitKey, grams: Number(grams) };
    });
}

function toFood([id, name, aliases, category, kcal, protein, carbs, fat, fiber, units, o = {}]: Row): FoodItem {
  const parsedUnits = parseUnits(units);
  const first = parsedUnits[0];
  return {
    id: `db:${id}`,
    name,
    aliases: aliases.split(',').map((a) => a.trim()).filter(Boolean),
    category,
    state: o.state,
    per100: { calories: kcal, protein, carbs, fat, fiber, sugar: o.sugar, sodium: o.sodium },
    units: parsedUnits,
    defaultUnit: first?.key ?? 'g',
    defaultQuantity: first ? 1 : 100,
    liquid: o.liquid,
    density: o.density,
    source: 'database',
  };
}

export const FOOD_DATABASE: readonly FoodItem[] = ROWS.map(toFood);

export const FOOD_DATABASE_SOURCE =
  'IFCT 2017 (National Institute of Nutrition) and USDA FoodData Central; homemade dishes use typical recipes.';
