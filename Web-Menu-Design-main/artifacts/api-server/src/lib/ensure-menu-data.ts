import { db, categoriesTable, menuItemsTable } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { logger } from "./logger";

type SeedItem = { name: string; description?: string; price: number };
type SeedCategory = { name: string; description?: string; items: SeedItem[] };

// One-time renames: old category name → new category name.
// Lets us update existing seeded data to match the public menu section titles.
const RENAMES: Record<string, string> = {
  "Pizza":      "Camellia Pizza",
  "Sandwiches": "Camellia Sandwiches",
  "Burgers":    "Camellia Burgers",
  "Soups":      "Delicious Soups",
  "Salads":     "Camellia Salad Zone",
};

// Categories that should be wiped and reseeded (used when items in DB are wrong)
const FORCE_RESEED = new Set<string>(["Camellia Pizza"]);

// One-off price fixes: { category, itemName, correctPrice }
const PRICE_FIXES: { category: string; name: string; price: number }[] = [
  { category: "King Size Meals", name: "Sizzling Beef Dish",    price: 13500 },
  { category: "King Size Meals", name: "Sizzling Chicken Dish", price: 13500 },
  { category: "King Size Meals", name: "Sizzling Fish Dish",    price: 13500 },
];

// Items to ADD to existing categories only if not already present (by name)
const ADD_IF_MISSING: { category: string; items: SeedItem[] }[] = [
  { category: "Mojitos",         items: [{ name: "Virgin Mojito",        price: 6000 }] },
  { category: "Camellia Shakes", items: [{ name: "Camellia Detox Shake", price: 6000 }] },
  { category: "King Size Meals", items: [
    { name: "Fish Stroganoff",     price: 10000, description: "Stir-fried fish strips with julienne veg, braised in white sauce, finished with milk cream. Served with 2 main, 1 seasonal veg." },
    { name: "Sizzling Chicken Dish", price: 13500, description: "Hot chicken strips with julienne veg. Served with 2 main, 1 seasonal veg." },
    { name: "Sizzling Fish Dish",    price: 13500, description: "Hot fish strips with julienne veg. Served with 2 main, 1 seasonal veg." },
  ]},
  { category: "Mexican Dishes", items: [
    { name: "Fish Quesadillas",     price: 10000, description: "Chapati with cheese, fish filling, guacamole and salsa." },
    { name: "Fish Fajita Platter",  price: 10000, description: "Grilled vegetables and fish served with fried beans, spiced rice, chapati and salsa." },
  ]},
];

const SEED: SeedCategory[] = [
  {
    name: "Camellia Pizza",
    description: "Wood oven pizza — Small 9000 / Big 11000",
    items: [
      { name: "HOT indian",         description: "Green chilli, sweet corn, tomatoes, green pepper, onions and cheese",      price: 9000 },
      { name: "The great camellia", description: "Chicken or beef, onions, tomatoes and cheese",                              price: 9000 },
      { name: "BBQ Steak",          description: "Marinated beef, onions and cheese",                                         price: 9000 },
      { name: "Hawaiian",           description: "Beef sausage, pineapples and cheese",                                       price: 9000 },
      { name: "Veggies Spremo",     description: "Mushroom, pineapple, green pepper, tomatoes and onions",                    price: 9000 },
      { name: "Chicken BBQ",        description: "Marinated chicken cubes, onions and cheese",                                price: 9000 },
      { name: "Four Season",        description: "Tomato juice, black olives, beef ham/beef meat, onions, mushroom and cheese", price: 9000 },
      { name: "Chicken peri peri",  description: "Marinated spiced chicken cubes and cheese",                                 price: 9000 },
    ],
  },
  {
    name: "Camellia Light Dishes",
    description: "Light dishes",
    items: [
      { name: "French fries Salad",      description: "A classic chips or french fries plate with garnish salad, served with mayonnaise and ketchup.", price: 5000 },
      { name: "Spaghetti Bolognaise",    description: "Herbed and spiced minced meat bolognaise sauce gratinated on spaghetti, topped with cheese.",   price: 7500 },
      { name: "Camellia Chapatti wrapp", description: "A chapati roll stuffed with beef, chicken, fish or veggies, served with chips and salad.",      price: 7500 },
      { name: "Fried Chicken wings",     description: "Home-style marinated, deboned fried chicken wings (6 pieces) served with chips & salad.",       price: 8000 },
      { name: "Fish Fingers",            description: "4 crumbed deep-fried fish fingers served with chips.",                                          price: 8000 },
      { name: "Chicken Nuggets",         description: "Deep-fried coated flakes of chicken served with chips & salad.",                                price: 8000 },
      { name: "Beef Saussage",           description: "Deep-fried sausage served with chips and salad.",                                               price: 8000 },
    ],
  },
  {
    name: "Local Fresh Fruits",
    description: "Fresh fruit plates",
    items: [
      { name: "Simple Fruit (3 types)",  description: "3 types of fresh fruits.",                  price: 3500 },
      { name: "Fruit Macedoine",         description: "Mixed fresh fruit salad.",                  price: 6000 },
      { name: "Fruit Macedoine creamy",  description: "Mixed fresh fruit salad with fresh cream.", price: 6500 },
      { name: "Camellia Fruitcut",       description: "Signature Camellia fruit cut plate.",       price: 6500 },
    ],
  },
  {
    name: "Camellia Sandwiches",
    description: "Cold and hot sandwiches",
    items: [
      { name: "Mushroom Avocado Spinach Baguette", description: "Cold sandwich — local fresh mushroom fried with chopped sautéed spinach, onions, garlic and celery.", price: 7500 },
      { name: "Camellia Egg Cheese Baguette",      description: "Cold sandwich — fried egg in a baguette with lettuce, tomato, cucumber, onions, cocktail sauce drizzle, served with chips.", price: 7500 },
      { name: "Tramazzin Chicken Cheese",          description: "Hot sandwich — focaccia bread with chicken, melted cheese, sweet chilli mayo, served with chips.", price: 7500 },
      { name: "Croque Madame",                     description: "Hot sandwich — 2 layers of sliced bread stuffed with eggs and cheese.", price: 7500 },
      { name: "Croque Monsieur",                   description: "Hot sandwich — 2 layers of sliced bread stuffed with jambon and cheese.", price: 7500 },
      { name: "Camellia Nice Face",                description: "Hot sandwich — 3 layers of sliced bread with tomato, onions, fried eggs, chicken escalope and cheese.", price: 8000 },
    ],
  },
  {
    name: "Camellia Burgers",
    description: "Home made burgers",
    items: [
      { name: "Plain beef/chicken/fish Burger",         description: "Home made burger stuffed with lettuce, onions, tomatoes & cheese only.",                              price: 6000 },
      { name: "Camellia Vegetable Burger",              description: "Home made vegetable burger stuffed with lettuce, onions, tomatoes. Served with chips.",               price: 6500 },
      { name: "Camellia Cheese Beef Burger",            description: "Home made beef burger stuffed with lettuce, onions, tomatoes and cheese. Served with chips.",         price: 7500 },
      { name: "Chicken Cheese Burger",                  description: "Chicken made burger style on lettuce, tomato and onions. Served with chips.",                          price: 7500 },
      { name: "Camellia fish burger",                   description: "Home made fish burger stuffed with lettuce, onions, tomatoes and cheese. Served with chips.",         price: 7500 },
      { name: "Camellia King Beef/chicken/fish burger", description: "A double burger style of your choice stuffed with lettuce, onions, tomatoes and cheese. With chips.", price: 9000 },
    ],
  },
  {
    name: "Delicious Soups",
    description: "Delicious soups served with bread rolls",
    items: [
      { name: "Minestrone chicken soup",      description: "A light freshly made chicken broth with spaghetti, onions, carrots, green pepper, flavoured with coriander and 2 bread rolls.", price: 5000 },
      { name: "Minestrone Fish soup",         description: "Fish veloute cream with fish fillet, spaghetti, onion, green pepper, flavoured by coriander, served hot with 2 bread rolls.", price: 5000 },
      { name: "Camellia local mushroom soup", description: "Local mushrooms sautéed with onions and garlic, finished with fresh cream, served hot with 2 bread rolls.", price: 5000 },
      { name: "Mixed soup",                   description: "A mix of two of your favoured soups served with 2 bread rolls.", price: 6000 },
      { name: "Vegetable soup",               description: "Oil-free spinach, potatoes and onions blend thickened with celery leaves, served hot with 2 bread rolls.", price: 5000 },
    ],
  },
  {
    name: "Camellia Salad Zone",
    description: "Fresh signature salads",
    items: [
      { name: "Fresh Garden mix Salad", description: "Lettuce base with tomato wedges, cucumber, onions, avocado, carrots, green pepper, boiled eggs, cheese and vinaigrette sauce.", price: 6500 },
      { name: "American Garden Salad",  description: "Cucumber, pineapple, avocado, tomato wedges, lettuce, boiled egg, poached chicken, cheese and honey mustard sauce.",            price: 6500 },
      { name: "Beef Strips Salad",      description: "Beef strips in garlic sesame seeds dark soya sauce on a bed of lettuce, tomatoes, avocado, onion rings, cucumber, carrot, boiled egg and vinaigrette.", price: 6500 },
      { name: "Camellia Chef Salad",    description: "Beef ham on tomato, onions, cucumber, grated carrot, garnished with boiled egg, cheese and served with mayo vinaigrette.",       price: 6500 },
    ],
  },
];

export async function ensureMenuData(): Promise<void> {
  try {
    // Apply one-time renames first
    for (const [oldName, newName] of Object.entries(RENAMES)) {
      const [oldCat] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, oldName));
      if (!oldCat) continue;

      const [conflict] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, newName));
      if (conflict) continue; // target already exists, skip rename to avoid duplicate

      await db
        .update(categoriesTable)
        .set({ name: newName })
        .where(eq(categoriesTable.id, oldCat.id));
      logger.info({ from: oldName, to: newName }, "Renamed menu category");
    }

    for (const seedCat of SEED) {
      let [cat] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, seedCat.name));

      if (!cat) {
        [cat] = await db
          .insert(categoriesTable)
          .values({ name: seedCat.name, description: seedCat.description ?? null })
          .returning();
        logger.info({ category: seedCat.name }, "Seeded menu category");
      }

      if (!cat) continue;

      const existing = await db
        .select()
        .from(menuItemsTable)
        .where(eq(menuItemsTable.categoryId, cat.id));

      // Force-reseed wipes existing items (used when current items don't match PDF).
      if (FORCE_RESEED.has(seedCat.name) && existing.length > 0) {
        await db.delete(menuItemsTable).where(eq(menuItemsTable.categoryId, cat.id));
        logger.info({ category: seedCat.name, removed: existing.length }, "Wiped category for reseed");
      } else if (existing.length > 0) {
        continue; // category already populated — leave admin edits alone
      }

      await db.insert(menuItemsTable).values(
        seedCat.items.map(it => ({
          name: it.name,
          description: it.description ?? null,
          price: it.price,
          categoryId: cat!.id,
          isAvailable: true,
        }))
      );
      logger.info({ category: seedCat.name, count: seedCat.items.length }, "Seeded menu items");
    }

    // Add missing items to existing categories
    for (const block of ADD_IF_MISSING) {
      const [cat] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, block.category));
      if (!cat) continue;

      for (const it of block.items) {
        const [exists] = await db
          .select()
          .from(menuItemsTable)
          .where(and(eq(menuItemsTable.categoryId, cat.id), eq(menuItemsTable.name, it.name)));
        if (exists) continue;

        await db.insert(menuItemsTable).values({
          name: it.name,
          description: it.description ?? null,
          price: it.price,
          categoryId: cat.id,
          isAvailable: true,
        });
        logger.info({ category: block.category, item: it.name }, "Added missing menu item");
      }
    }

    // Apply price fixes
    for (const fix of PRICE_FIXES) {
      const [cat] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, fix.category));
      if (!cat) continue;

      const [item] = await db
        .select()
        .from(menuItemsTable)
        .where(and(eq(menuItemsTable.categoryId, cat.id), eq(menuItemsTable.name, fix.name)));
      if (!item || item.price === fix.price) continue;

      await db
        .update(menuItemsTable)
        .set({ price: fix.price })
        .where(eq(menuItemsTable.id, item.id));
      logger.info({ category: fix.category, item: fix.name, from: item.price, to: fix.price }, "Fixed menu item price");
    }
  } catch (err) {
    logger.error({ err }, "Failed to ensure menu data");
  }
}
