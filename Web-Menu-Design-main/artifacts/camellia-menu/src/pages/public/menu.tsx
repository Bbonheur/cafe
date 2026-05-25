import { useState, useRef } from "react";
import {
  useListCategories, getListCategoriesQueryKey,
  useListMenuItems, getListMenuItemsQueryKey
} from "@workspace/api-client-react";
import { Search } from "lucide-react";

import logoPath    from "@assets/logo_1779642741828.png";
import bgPath      from "@assets/ChatGPT_Image_May_25,_2026,_05_02_45_PM_1779721461381.png";
import footerBg    from "@assets/ChatGPT_Image_May_25,_2026,_04_55_55_PM_1779720994718.png";

import imgBrewedSpecial   from "@assets/brewed_special_1779642722043.png";
import imgIcedFrappes     from "@assets/iced_frappes_1779642722041.png";
import imgTeas            from "@assets/4_1779642722050.jpeg";
import imgBreakfast       from "@assets/ChatGPT__1779722867870.png";
import imgIceCream        from "@assets/Ice_creams_1779642722044.jpeg";
import imgFreshJuices     from "@assets/3_1779642722049.jpeg";
import imgSoftDrinks      from "@assets/ChatGPT_Image_May_25,_2026,_03_12_09_PM_1779714818879.png";
import imgSmoothies       from "@assets/_1779642722047.jpeg";
import imgMojitos         from "@assets/2_1779642722048.jpeg";
import imgKingSize        from "@assets/WhatsApp_Image_2026-05-22_at_12.34.57_(1)_1779642722052.jpeg";
import imgMexican         from "@assets/WhatsApp_Image_2026-05-22_at_12.35.00_1779642722054.jpeg";
import imgAsian           from "@assets/asiian_1779708910970.jpg";
import imgSoups           from "@assets/vegetable_soup_1779642722052.jpeg";
import imgBurgers         from "@assets/Burgers_1779642722046.png";
import imgSnacksDesserts  from "@assets/camellia_steak_omelete_1779706011130.jfif";
import imgFreshJuicesNew  from "@assets/Image_May_25,_2026,_05_12_10_PM_1779722131214.png";
import imgSmoothiesNew    from "@assets/image_1779706667952.png";
import imgBurgersHero     from "@assets/ChatGPT_Image_May_25,_05_12_56_PM_1779722054745.png";
import imgSoupBowl        from "@assets/vegetable_soup_1779708212497.jpeg";
import imgChefSalad       from "@assets/salad_1779708212494.jpeg";
import imgPizzaLogo       from "@assets/camellia_pizza_logo_transparent.png";
import imgPizzaPhoto      from "@assets/0ef77c49-d3ab-4a64-9021-8393db31764e_1779721205983.png";
import imgDecoBorder      from "@assets/image_1779648381382.png";
import imgLightDish       from "@assets/ChatGPT_Image_May_25,_208_PM_1779722346299.png";
import imgLocalFruits     from "@assets/ChatGPT_Image__1779722433369.png";

const RED   = "#cc1a1a";
const SERIF = "'Playfair Display', 'Cormorant Garamond', Georgia, serif";
const SANS  = "'Inter', sans-serif";

const CATEGORY_PHOTO: Record<string, string> = {
  "Brewed & Special":  imgBrewedSpecial,
  "Iced Frappes":      imgIcedFrappes,
  "Teas":              imgTeas,
  "Executive":         imgBreakfast,
  "Snacks & Desserts": imgSnacksDesserts,
  "Ice Cream":         imgIceCream,
  "Fresh Juices":      imgFreshJuicesNew,
  "Soft Drinks":       imgSoftDrinks,
  "Smoothies":         imgSmoothiesNew,
  "Mojitos":           imgMojitos,
  "Camellia Shakes":   imgSmoothies,
  "King Size Meals":   imgKingSize,
  "Mexican Dishes":    imgMexican,
  "Asian Dishes":      imgAsian,
  "Soups":             imgSoups,
  "Burgers":           imgBurgers,
};

const CATEGORY_GROUPS: string[][] = [
  ["Brewed & Special", "Iced Frappes", "Teas"],
  ["Executive", "Business", "Snacks & Desserts", "Pastry", "Ice Cream"],
  ["Fresh Juices", "Soft Drinks", "Smoothies", "Mojitos", "Camellia Shakes"],
  ["King Size Meals", "Mexican Dishes", "Asian Dishes"],
  ["Soups", "Burgers"],
];

const GROUP_PRIMARY_COUNT: number[] = [1, 1, 1, 1, 1];

type Category = { id: number; name: string; description?: string | null };
type MenuItem  = { id: number; name: string; price: number; description?: string | null; categoryId: number; available: boolean };

/* ── All responsive rules in one place ────────────────────────────────── */
const RESPONSIVE_CSS = `
  /* Container — widens at each major breakpoint */
  .cm-container {
    width: 100%;
    margin-left: auto;
    margin-right: auto;
    padding-left: 1rem;
    padding-right: 1rem;
  }
  @media (min-width: 640px)  { .cm-container { padding-left: 1.5rem; padding-right: 1.5rem; } }
  @media (min-width: 1024px) { .cm-container { max-width: 72rem; } }
  @media (min-width: 1280px) { .cm-container { max-width: 80rem; } }
  @media (min-width: 1536px) { .cm-container { max-width: 96rem; } }
  @media (min-width: 1920px) { .cm-container { max-width: 120rem; padding-left: 3rem; padding-right: 3rem; } }

  /* Section inner vertical padding */
  .cm-section-pad { padding-top: 2rem; padding-bottom: 2rem; }
  @media (min-width: 640px)  { .cm-section-pad { padding-top: 3rem;   padding-bottom: 3rem;   } }
  @media (min-width: 1280px) { .cm-section-pad { padding-top: 4rem;   padding-bottom: 4rem;   } }
  @media (min-width: 1920px) { .cm-section-pad { padding-top: 5.5rem; padding-bottom: 5.5rem; } }

  /* Decorative border height */
  .cm-deco { height: 18px; }
  @media (min-width: 1920px) { .cm-deco { height: 28px; } }

  /* Group grid — 1 col mobile, 2 col tablet+ */
  .cm-group {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2.5rem 0;
    align-items: start;
  }
  @media (min-width: 768px)  { .cm-group { grid-template-columns: 1fr 1fr; gap: 2.5rem 2rem; } }
  @media (min-width: 1024px) { .cm-group { grid-template-columns: 1fr 1fr; gap: 2.5rem 3rem; } }
  @media (min-width: 1920px) { .cm-group { gap: 3.5rem 4rem; } }

  /* Per-category photo — sits with its items */
  .cm-cat-photo {
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    border-radius: 10px;
    box-shadow: 0 8px 28px rgba(0,0,0,0.15);
    border: 1px solid rgba(0,0,0,0.08);
    display: block;
    margin-bottom: 1rem;
  }
  .cm-cat-photo-sm {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    border: 1px solid rgba(0,0,0,0.06);
    display: block;
    margin-bottom: 0.75rem;
  }

  /* Primary heading */
  .cm-primary-heading {
    font-family: 'Playfair Display', 'Cormorant Garamond', Georgia, serif;
    font-size: clamp(28px, 6vw, 54px);
    color: #1a1a1a;
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.01em;
    margin-bottom: 1rem;
  }
  @media (min-width: 1536px) { .cm-primary-heading { font-size: 60px; } }
  @media (min-width: 1920px) { .cm-primary-heading { font-size: 76px; margin-bottom: 1.5rem; } }

  /* Secondary heading */
  .cm-secondary-heading {
    font-family: 'Playfair Display', 'Cormorant Garamond', Georgia, serif;
    font-size: clamp(15px, 2.5vw, 22px);
    color: ${RED};
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 0.625rem;
  }
  @media (min-width: 1536px) { .cm-secondary-heading { font-size: 24px; } }
  @media (min-width: 1920px) { .cm-secondary-heading { font-size: 30px; margin-bottom: 1rem; } }

  /* Item row */
  .cm-item-row {
    border-bottom: 1px solid rgba(0,0,0,0.08);
    padding: 7px 0;
  }
  @media (min-width: 1280px) { .cm-item-row { padding: 9px 0; } }
  @media (min-width: 1920px) { .cm-item-row { padding: 13px 0; } }

  .cm-item-name, .cm-item-price {
    font-family: 'Inter', sans-serif;
    color: #1a1a1a;
    font-size: 13.5px;
  }
  @media (min-width: 1280px) { .cm-item-name, .cm-item-price { font-size: 15px; } }
  @media (min-width: 1920px) { .cm-item-name, .cm-item-price { font-size: 18px; } }

  .cm-item-name  { font-weight: 400; flex-shrink: 0; }
  .cm-item-price { font-weight: 700; flex-shrink: 0; font-variant-numeric: tabular-nums; letter-spacing: 0.02em; }

  .cm-item-desc {
    font-family: 'Inter', sans-serif;
    color: rgba(0,0,0,0.55);
    font-size: 11px;
    font-style: italic;
    margin-top: 2px;
    line-height: 1.4;
  }
  @media (min-width: 1280px) { .cm-item-desc { font-size: 12.5px; } }
  @media (min-width: 1920px) { .cm-item-desc { font-size: 15px; margin-top: 4px; } }

  /* Filter bar */
  .cm-filter-inner {
    max-width: 72rem;
    margin: 0 auto;
    padding: 0.75rem 1rem;
  }
  @media (min-width: 1280px) { .cm-filter-inner { max-width: 80rem; } }
  @media (min-width: 1536px) { .cm-filter-inner { max-width: 96rem; } }
  @media (min-width: 1920px) { .cm-filter-inner { max-width: 120rem; padding: 1.1rem 3rem; } }

  .cm-filter-search {
    font-size: 13px;
    padding: 8px 12px 8px 36px;
  }
  @media (min-width: 1280px) { .cm-filter-search { font-size: 14px; } }
  @media (min-width: 1920px) { .cm-filter-search { font-size: 16px; padding: 11px 16px 11px 46px; } }

  .cm-search-icon { width: 16px; height: 16px; }
  @media (min-width: 1920px) { .cm-search-icon { width: 20px; height: 20px; } }

  .cm-filter-pill {
    white-space: nowrap;
    padding: 5px 14px;
    font-size: 10px;
    border-radius: 2px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    border: 1px solid;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'Inter', sans-serif;
  }
  @media (min-width: 1280px) { .cm-filter-pill { padding: 6px 18px; font-size: 11px; } }
  @media (min-width: 1920px) { .cm-filter-pill { padding: 9px 26px; font-size: 13px; } }

  /* Footer branches */
  .cm-footer-branches {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 5px 18px;
    font-size: 12px;
    color: rgba(255,255,255,0.85);
  }
  @media (min-width: 1920px) { .cm-footer-branches { font-size: 15px; gap: 8px 32px; } }

  .cm-footer-contact { font-size: 12px; color: rgba(255,255,255,0.8); margin-top: 8px; }
  @media (min-width: 1920px) { .cm-footer-contact { font-size: 15px; margin-top: 14px; } }

  /* Logo in footer */
  .cm-footer-logo { width: 120px; }
  @media (min-width: 1920px) { .cm-footer-logo { width: 180px; } }
`;

function DecorativeBorder(_props: { color?: string } = {}) {
  // Imigongo-inspired Rwandan diamond pattern, fully SVG so it scales cleanly.
  // One tile = 80x80; the inner band is green with red/cream diamonds.
  const TILE = `
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80' preserveAspectRatio='xMidYMid slice'>
      <!-- red top & bottom bands -->
      <rect x='0' y='0' width='80' height='10' fill='#cc1a1a'/>
      <rect x='0' y='70' width='80' height='10' fill='#cc1a1a'/>
      <!-- thin cream rails -->
      <rect x='0' y='10' width='80' height='2' fill='#f4e6c8'/>
      <rect x='0' y='68' width='80' height='2' fill='#f4e6c8'/>
      <!-- green field -->
      <rect x='0' y='12' width='80' height='56' fill='#1d6b2e'/>
      <!-- big cream diamond outline -->
      <polygon points='40,16 64,40 40,64 16,40' fill='none' stroke='#f4e6c8' stroke-width='2.5'/>
      <!-- red diamond in middle -->
      <polygon points='40,24 56,40 40,56 24,40' fill='#cc1a1a' stroke='#f4e6c8' stroke-width='1.5'/>
      <!-- cream dot center -->
      <polygon points='40,34 46,40 40,46 34,40' fill='#f4e6c8'/>
      <!-- side half-diamonds (left) -->
      <polygon points='0,16 16,40 0,64' fill='none' stroke='#f4e6c8' stroke-width='2'/>
      <polygon points='0,28 8,40 0,52' fill='#cc1a1a'/>
      <!-- side half-diamonds (right) -->
      <polygon points='80,16 64,40 80,64' fill='none' stroke='#f4e6c8' stroke-width='2'/>
      <polygon points='80,28 72,40 80,52' fill='#cc1a1a'/>
    </svg>
  `;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(TILE)}")`;
  return (
    <div
      className="cm-deco"
      style={{
        width: "100%",
        height: "clamp(20px, 2.4vw, 32px)",
        backgroundImage: url,
        backgroundRepeat: "repeat-x",
        backgroundPosition: "center",
        backgroundSize: "auto 100%",
        display: "block",
      }}
    />
  );
}

function ItemRow({ item }: { item: MenuItem }) {
  return (
    <div className="cm-item-row" data-testid={`card-menu-item-${item.id}`}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="cm-item-name">{item.name}</span>
        <span style={{ flex: 1, borderBottom: "1.5px dotted rgba(255,255,255,0.38)", minWidth: 12, marginBottom: 3 }} />
        <span className="cm-item-price">{item.price.toLocaleString()}</span>
      </div>
      {item.description && (
        <p className="cm-item-desc">{item.description}</p>
      )}
    </div>
  );
}

function PrimaryBlock({ category, items }: { category: Category; items: MenuItem[] }) {
  const photo = CATEGORY_PHOTO[category.name];
  return (
    <div data-testid={`text-category-name-${category.id}`}>
      {photo && (
        <img src={photo} alt={category.name} loading="lazy" className="cm-cat-photo" />
      )}
      <h2 className="cm-primary-heading">
        Camellia<br />{category.name}
      </h2>
      {category.description && (
        <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.45)", fontSize: 12, fontStyle: "italic", marginBottom: 12, lineHeight: 1.5 }}>
          {category.description}
        </p>
      )}
      <div>{items.map(item => <ItemRow key={item.id} item={item} />)}</div>
    </div>
  );
}

function AsianSidesPanel() {
  const cols: { title: string; items: string[] }[] = [
    { title: "Main",  items: ["Boiled, Mashed or chips Potatoes", "Boiled, Plantain or chips bananas", "White or Pilau Rice", "Posho (Kawunga)", "Camellia Chapati"] },
    { title: "Veg",   items: ["Green Peas", "Creamy Spinach", "Steamed Veggies", "Fried Beans", "Veg of the day"] },
    { title: "Sauce", items: ["Provencal (Red Sauce)", "Mushroom Sauce", "Beef gravy Sauce", "Chicken gravy Sauce"] },
  ];
  return (
    <div
      style={{
        background: "linear-gradient(180deg, #8a5a30 0%, #6b4322 100%)",
        borderRadius: 8,
        padding: "clamp(22px, 3vw, 38px) clamp(20px, 2.6vw, 32px)",
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "clamp(16px, 2.4vw, 32px)",
        alignContent: "center",
        minHeight: "100%",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
      }}
    >
      {cols.map(col => (
        <div key={col.title}>
          <h4
            style={{
              fontFamily: "'Dancing Script', cursive",
              color: "#ffffff",
              fontSize: "clamp(26px, 2.8vw, 36px)",
              fontWeight: 700,
              marginBottom: 14,
              lineHeight: 1,
              letterSpacing: "0.5px",
            }}
          >
            {col.title}
          </h4>
          <ol
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              fontFamily: "'Cormorant Garamond', serif",
              color: "#ffffff",
              fontSize: "clamp(13px, 1.25vw, 16px)",
              lineHeight: 1.75,
              fontWeight: 400,
            }}
          >
            {col.items.map((it, i) => (
              <li key={it}>{i + 1}. {it}</li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function SecondaryBlock({ category, items }: { category: Category; items: MenuItem[] }) {
  const photo = CATEGORY_PHOTO[category.name];
  const isAsian = category.name === "Asian Dishes";
  return (
    <div style={{ marginBottom: 28 }}>
      {photo && (
        <img src={photo} alt={category.name} loading="lazy" className="cm-cat-photo-sm" />
      )}
      <h3 className="cm-secondary-heading" data-testid={`text-category-name-${category.id}`}>
        {category.name}
      </h3>
      {category.description && (
        <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.4)", fontSize: 11, fontStyle: "italic", marginBottom: 8 }}>
          {category.description}
        </p>
      )}
      <div>{items.map(item => <ItemRow key={item.id} item={item} />)}</div>
      {isAsian && null}
    </div>
  );
}

function GroupSection({
  cats,
  itemsByCategory,
  groupIdx,
}: {
  cats: Category[];
  itemsByCategory: Record<number, MenuItem[]>;
  groupIdx: number;
}) {
  const primaryCats   = cats.slice(0, GROUP_PRIMARY_COUNT[groupIdx] ?? 1);
  const secondaryCats = cats.slice(GROUP_PRIMARY_COUNT[groupIdx] ?? 1);
  const hasSecondary  = secondaryCats.length > 0;
  const showAsianSides = secondaryCats.some(c => c.name === "Asian Dishes");

  return (
    <div className={hasSecondary ? "cm-group" : ""}>
      {/* LEFT — primary category with its own photo */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {primaryCats.map(cat => (
          <PrimaryBlock key={cat.id} category={cat} items={itemsByCategory[cat.id] ?? []} />
        ))}
        {showAsianSides && (
          <div style={{ marginTop: "clamp(20px, 3vw, 36px)", flex: 1, display: "flex" }}>
            <div style={{ width: "100%" }}>
              <AsianSidesPanel />
            </div>
          </div>
        )}
      </div>

      {/* RIGHT — secondary categories, each with their own photo */}
      {hasSecondary && (
        <div>
          {secondaryCats.map(cat => (
            <SecondaryBlock key={cat.id} category={cat} items={itemsByCategory[cat.id] ?? []} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── PIZZA SECTION ──────────────────────────────────────────────── */
const PIZZA_RED   = "#d61f1f";
const PIZZA_GREEN = "#1d6b2e";
const PIZZA_BROWN = "#5a3a1c";

const PIZZA_LEFT = [
  { name: "HOT indian",     desc: "Green Chili, Sweet corn tomatoes, green pepper, onions & cheese" },
  { name: "BBQ Steak",      desc: "Marinated beef, Onions and cheese" },
  { name: "Veggies Spremo", desc: "Mushroom, pineapple Green pepper, tomatoes & Onions" },
  { name: "Four Season",    desc: "Tomato juice, black olives, beef ham/beef meat, onions, mushroom & cheese" },
];

const PIZZA_RIGHT = [
  { name: "The great camellia", desc: "The great camellia chicken or beef, onions tomatoes and cheese" },
  { name: "Hawaiian",           desc: "Beef sausage, pineapples and cheese" },
  { name: "Chicken BBQ",        desc: "Marinated chicken cubes, onions and cheese" },
  { name: "Chicken peri peri",  desc: "Marinated spiced chicken cubes and cheese" },
];

function PizzaItem({ name, desc }: { name: string; desc: string }) {
  return (
    <div style={{ marginBottom: "clamp(16px, 2.2vw, 28px)" }}>
      <h4
        style={{
          fontFamily: "'Bebas Neue', 'Oswald', sans-serif",
          color: "#fff",
          fontSize: "clamp(34px, 5vw, 64px)",
          fontWeight: 400,
          letterSpacing: "0.5px",
          marginBottom: 6,
          lineHeight: 0.95,
        }}
      >
        {name}
      </h4>
      <p
        style={{
          fontFamily: "'Dancing Script', 'Pacifico', cursive",
          color: "#ffffff",
          fontSize: "clamp(15px, 1.8vw, 22px)",
          fontWeight: 500,
          lineHeight: 1.35,
        }}
      >
        {desc}
      </p>
    </div>
  );
}

/* ── SOUPS & SALADS SECTION ───────────────────────────────────── */
const SOUPS = [
  { name: "Minestrone chicken soup",     price: "5000", desc: "A light freshly made chicken broth cooked from chicken stock with dices of spaghetti, onions, carrots, green pepper, flavoured with coriander and 2 bread rolls." },
  { name: "Minestrone Fish soup",        price: "5000", desc: "A cream of fish veloute with fish fillet diced, spaghetti, onion, green pepper, flavoured by coriander, served hot with 2 bread rolls." },
  { name: "Camellia local mushroom soup", price: "5000", desc: "Local mushrooms sautéed with onions and garlic, flavoured by celery leaves and finished with a fresh cream, served hot with 2 bread rolls." },
  { name: "Mixed soup",                  price: "6000", desc: "A mix of two of your favoured soups served with 2 bread rolls." },
  { name: "Vegetable soup",              price: "5000", desc: "A mix of oil-free and well-seasoned spinach, potatoes, onions blend & thickened with natural celery leaves, served hot with 2 bread rolls." },
];

const SALADS = [
  { name: "Fresh Garden mix Salad",   price: "6500", desc: "Lettuce base of tomato wedges, cucumber, onions, avocado, carrots, green pepper, boiled eggs, cheese and a vinaigrette sauce." },
  { name: "American Garden Salad",    price: "6500", desc: "Slices of cucumber, pineapple, avocado, tomato wedges, lettuce, boiled egg, poached chicken, cheese and honey mustard sauce." },
  { name: "Beef Strips Salad",        price: "6500", desc: "Beef strips in garlic sesame seeds dark soya sauce on a bed of lettuce, tomatoes, avocado, onion rings, cucumber, carrot, boiled egg and vinaigrette sauce." },
  { name: "Camellia Chef Salad",      price: "6500", desc: "Beef ham on tomato, onions, cucumber, grated carrot, garnished with boiled egg, cheese and served with mayo vinaigrette." },
];

function SoupsSaladsSection() {
  const RED_HEAD = "#cc1a1a";
  return (
    <section data-testid="section-soups-salads" style={{ background: "#ffffff" }}>
      <div
        className="cm-container"
        style={{
          paddingTop: "clamp(28px, 4vw, 56px)",
          paddingBottom: "clamp(28px, 4vw, 56px)",
        }}
      >
        <div className="ss-grid">
          {/* LEFT — Photo collage */}
          <div className="ss-photos">
            <img src={imgSoupBowl}  alt="Soup"        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 4 }} />
            <img src={imgChefSalad} alt="Chef salad"  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 4 }} />
          </div>

          {/* RIGHT — Lists */}
          <div style={{ padding: "clamp(8px, 1.5vw, 20px) clamp(8px, 2vw, 24px)" }}>
            <h2 style={{ fontFamily: SANS, fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 800, color: RED_HEAD, marginBottom: 18, letterSpacing: "-0.01em" }}>
              Delicious Soups
            </h2>
            {SOUPS.map(it => <SBItem key={it.name} {...it} />)}

            <h2 style={{ fontFamily: SANS, fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 800, color: RED_HEAD, margin: "28px 0 18px", letterSpacing: "-0.01em" }}>
              Camellia Salad Zone
            </h2>
            {SALADS.map(it => <SBItem key={it.name} {...it} />)}
          </div>
        </div>
      </div>

      <style>{`
        .ss-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
        .ss-photos { display: grid; grid-template-rows: 1fr 1fr; gap: 12px; min-height: 320px; }
        @media (min-width: 768px) {
          .ss-grid { grid-template-columns: 0.85fr 1.15fr; gap: 32px; }
          .ss-photos { min-height: 100%; }
        }
        @media (min-width: 1280px) { .ss-grid { gap: 48px; } }
      `}</style>
    </section>
  );
}

/* ── SANDWICHES & BURGERS SECTION ─────────────────────────────── */
const SANDWICH_COLD = [
  { name: "Mushroom Avocado Spinach Baguette", price: "7500", desc: "A local fresh mushroom fried with chopped sautéed spinach, onions, garlic and celery." },
  { name: "Camellia Egg Cheese Baguette",      price: "7500", desc: "A fried egg stuffed in a baguette with lettuce, tomato, cucumber, onions, cocktail sauce drizzle served with chips." },
];
const SANDWICH_HOT = [
  { name: "Tramazzin Chicken Cheese", price: "7500", desc: "Focaccia bread filled with chicken, melted cheese, sweet chilli mayo served with chips." },
  { name: "Croque Madame",            price: "7500", desc: "2 layers of sliced bread stuffed with eggs and cheese." },
  { name: "Croque Monsieur",          price: "7500", desc: "2 layers of sliced bread stuffed with jambon and cheese." },
  { name: "Camellia Nice Face",       price: "8000", desc: "3 layers of sliced bread stuffed with tomato, onions, fried eggs, chicken escalope and cheese." },
];
const BURGERS = [
  { name: "Plain beef/chicken/fish Burger",         price: "6000", desc: "Home made burger stuffed with lettuce, onions, tomatoes & cheese only." },
  { name: "Camellia Vegetable Burger",              price: "6500", desc: "Home made vegetable burger stuffed with lettuce, onions, tomatoes. Served with chips." },
  { name: "Camellia Cheese Beef Burger",            price: "7500", desc: "Home made beef burger stuffed with lettuce, onions, tomatoes and cheese. Served with chips." },
  { name: "Chicken Cheese Burger",                  price: "7500", desc: "A chicken made burger style on lettuce, tomato and onions. Served with chips." },
  { name: "Camellia fish burger",                   price: "7500", desc: "Home made fish burger stuffed with lettuce, onions, tomatoes and cheese. Served with chips." },
  { name: "Camellia King Beef/chicken/fish burger", price: "9000", desc: "A double burger style of your choice stuffed with a lettuce, onions, tomatoes and cheese. Served with chips." },
];

function SBItem({ name, price, desc, onDark = false }: { name: string; price: string; desc: string; onDark?: boolean }) {
  const nameColor  = onDark ? "#ffffff" : "#1a1a1a";
  const descColor  = onDark ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.62)";
  const dotsColor  = onDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)";
  return (
    <div style={{ marginBottom: "clamp(14px, 1.8vw, 22px)" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontFamily: SANS, fontSize: "clamp(14px, 1.5vw, 18px)", fontWeight: 700, color: nameColor, lineHeight: 1.2 }}>
          {name}
        </span>
        <span style={{ flex: 1, borderBottom: `1.5px dotted ${dotsColor}`, minWidth: 12, marginBottom: 3 }} />
        <span style={{ fontFamily: SANS, fontSize: "clamp(14px, 1.5vw, 18px)", fontWeight: 700, color: nameColor }}>
          {price}
        </span>
      </div>
      <p style={{ fontFamily: "'Dancing Script', cursive", color: descColor, fontSize: "clamp(13px, 1.4vw, 17px)", fontWeight: 500, lineHeight: 1.3, marginTop: 2 }}>
        {desc}
      </p>
    </div>
  );
}

function SandwichesBurgersSection() {
  const RED_HEAD = "#cc1a1a";
  return (
    <section data-testid="section-sandwiches-burgers" style={{ background: "#ffffff" }}>
      {/* Hero burger image */}
      <div style={{ width: "100%", lineHeight: 0 }}>
        <img
          src={imgBurgersHero}
          alt="Camellia Burgers"
          style={{ width: "100%", height: "clamp(180px, 30vw, 380px)", objectFit: "cover", display: "block" }}
        />
      </div>

      <div
        className="cm-container"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 0,
          paddingTop: "clamp(28px, 4vw, 56px)",
          paddingBottom: "clamp(28px, 4vw, 56px)",
        }}
      >
        <div className="sb-grid">
          {/* LEFT — Sandwiches */}
          <div style={{ padding: "clamp(16px, 2vw, 28px) clamp(8px, 2vw, 24px)" }}>
            <h2 style={{ fontFamily: SANS, fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 800, color: "#1a1a1a", marginBottom: 18, letterSpacing: "-0.01em" }}>
              Camellia Sandwiches
            </h2>

            <h3 style={{ fontFamily: SANS, fontSize: "clamp(20px, 2.4vw, 28px)", fontWeight: 800, color: RED_HEAD, marginBottom: 14 }}>
              Cold sandwiches
            </h3>
            {SANDWICH_COLD.map(it => <SBItem key={it.name} {...it} />)}

            <h3 style={{ fontFamily: SANS, fontSize: "clamp(20px, 2.4vw, 28px)", fontWeight: 800, color: RED_HEAD, margin: "22px 0 14px" }}>
              Hot sandwiches
            </h3>
            {SANDWICH_HOT.map(it => <SBItem key={it.name} {...it} />)}
          </div>

          {/* RIGHT — Burgers on wood-tone panel */}
          <div
            style={{
              background: "linear-gradient(180deg, #8a5a30 0%, #6b4322 100%)",
              padding: "clamp(20px, 2.6vw, 32px) clamp(16px, 2.4vw, 28px)",
              borderRadius: 4,
            }}
          >
            <h2 style={{ fontFamily: SANS, fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 800, color: "#ffffff", marginBottom: 20, letterSpacing: "-0.01em" }}>
              Camellia Burgers
            </h2>
            {BURGERS.map(it => <SBItem key={it.name} {...it} onDark />)}
          </div>
        </div>
      </div>

      <style>{`
        .sb-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
        @media (min-width: 768px) { .sb-grid { grid-template-columns: 1fr 1fr; gap: 32px; } }
        @media (min-width: 1280px) { .sb-grid { gap: 48px; } }
      `}</style>
    </section>
  );
}

function PizzaSection() {
  return (
    <section
      data-testid="section-pizza"
      style={{
        background: PIZZA_RED,
        padding: 0,
        width: "100%",
      }}
    >
      <div
        style={{
          width: "100%",
          background: PIZZA_RED,
          overflow: "hidden",
        }}
      >
        {/* Brown checker border */}
        <div
          style={{
            height: 18,
            backgroundImage:
              `repeating-linear-gradient(45deg, ${PIZZA_BROWN} 0 10px, #fff 10px 20px)`,
          }}
        />

        {/* Logo */}
        <div style={{ textAlign: "center", padding: "clamp(20px, 3vw, 32px) 0 clamp(4px, 1vw, 10px)" }}>
          <img
            src={imgPizzaLogo}
            alt="Camellia Pizza"
            style={{ width: "clamp(140px, 30vw, 220px)", height: "auto", display: "inline-block" }}
          />
        </div>

        {/* "Pissa the way oughta be" script */}
        <div
          style={{
            textAlign: "center",
            padding: "0 clamp(16px, 3vw, 32px) clamp(20px, 3vw, 32px)",
            fontFamily: "'Pacifico', cursive",
            color: "#ffffff",
            fontSize: "clamp(26px, 5vw, 48px)",
            letterSpacing: "0.01em",
            lineHeight: 1.1,
            textShadow: "0 2px 8px rgba(0,0,0,0.22)",
          }}
        >
          Pizza the way&nbsp;&nbsp;oughta be
        </div>

        {/* Two-column menu */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "clamp(12px, 2vw, 20px)",
            padding: "0 clamp(20px, 3vw, 36px) clamp(16px, 2.5vw, 24px)",
            alignItems: "stretch",
          }}
        >
          {/* LEFT — on red */}
          <div>
            {PIZZA_LEFT.map(p => <PizzaItem key={p.name} {...p} />)}
          </div>

          {/* RIGHT — on green box */}
          <div
            style={{
              background: PIZZA_GREEN,
              padding: "clamp(14px, 2vw, 22px) clamp(12px, 2vw, 20px)",
              borderRadius: 2,
            }}
          >
            {PIZZA_RIGHT.map(p => <PizzaItem key={p.name} {...p} />)}
          </div>
        </div>

        {/* Pricing */}
        <div
          style={{
            textAlign: "center",
            padding: "clamp(8px, 1.5vw, 16px) 0 clamp(20px, 3vw, 32px)",
            color: "#fff",
            fontFamily: "'Lobster', cursive",
            fontSize: "clamp(36px, 6vw, 72px)",
            letterSpacing: "0.01em",
            WebkitTextStroke: "1.5px #0c6b37",
            textShadow: "0 2px 6px rgba(0,0,0,0.28)",
          }}
        >
          Small 9000 &nbsp;-&nbsp; Big 11000
        </div>

        {/* Torn red edge → pizza photo */}
        <div style={{ position: "relative", width: "100%", lineHeight: 0 }}>
          <img
            src={imgPizzaPhoto}
            alt="Camellia Pizza"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              objectFit: "cover",
            }}
          />
          <svg
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "clamp(40px, 6vw, 70px)",
              display: "block",
              pointerEvents: "none",
            }}
          >
            <path
              fill={PIZZA_RED}
              d="M0,0 L1200,0 L1200,18 L1180,30 L1160,16 L1140,34 L1120,22 L1100,38 L1078,20 L1058,36 L1036,24 L1014,40 L992,22 L972,38 L950,26 L928,42 L906,28 L884,44 L860,24 L838,40 L816,30 L794,46 L770,28 L748,44 L726,30 L702,46 L678,28 L656,44 L634,30 L610,48 L586,30 L564,46 L540,28 L518,44 L494,30 L470,48 L446,30 L424,46 L400,30 L378,46 L354,30 L332,46 L308,30 L286,46 L262,30 L240,46 L216,30 L194,46 L170,30 L148,44 L124,28 L102,44 L78,28 L56,42 L32,26 L12,38 L0,22 Z"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}

/* ───────── LIGHT DISHES & LOCAL FRESH FRUITS ───────── */

const LIGHT_RED = "#a31515";

const LIGHT_DISHES = [
  { name: "French fries Salad",      price: "5000", desc: "A classic chips or french fries plate with garnish salad, served with Mayonaise and Kecthup" },
  { name: "Spaghetti Bolognaise",    price: "7500", desc: "Herbed and Spiced minced meat bolognaise sauce gratinated on spaghettis topped with cheese." },
  { name: "Camellia Chapatti wrapp", price: "7500", desc: "A Chapaţi roll is stuffed with: Beef, Chicken, Fish or veggies served with chips and salad." },
  { name: "Fried Chicken wings",     price: "8000", desc: "Home style marinated undeboned fried chicken wings (6) pieces served with chips & salad." },
  { name: "Fish Fingers",            price: "8000", desc: "4 Crumbed deep fried fish fingers served with chips" },
  { name: "Chicken Nuggets",         price: "8000", desc: "Deep fried coated flakes of chicken served with chips & salad" },
  { name: "Beef Saussage",           price: "8000", desc: "Deep fried saussage served with chips and salad" },
];

const LOCAL_FRUITS = [
  { name: "Simple Fruit",          extra: "3 types of fruits", price: "3500" },
  { name: "Fruit Macedoine",        extra: "",                 price: "6000" },
  { name: "Fruit Macedoine creamy", extra: "",                 price: "6500" },
  { name: "Camellia Fruitcut",      extra: "",                 price: "6500" },
];

function LightDishItem({ name, price, desc }: { name: string; price: string; desc: string }) {
  return (
    <div style={{ marginBottom: "clamp(14px, 2vw, 22px)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 10,
          fontFamily: SERIF,
          color: LIGHT_RED,
          fontWeight: 700,
          fontSize: "clamp(20px, 2.4vw, 30px)",
          lineHeight: 1.1,
        }}
      >
        <span>{name}</span>
        <span
          aria-hidden="true"
          style={{
            flex: 1,
            borderBottom: `2px dotted ${LIGHT_RED}`,
            transform: "translateY(-4px)",
            opacity: 0.85,
          }}
        />
        <span>{price}</span>
      </div>
      <p
        style={{
          fontFamily: "'Dancing Script', cursive",
          color: "#1a1a1a",
          fontSize: "clamp(14px, 1.5vw, 18px)",
          lineHeight: 1.35,
          margin: "4px 0 0",
        }}
      >
        {desc}
      </p>
    </div>
  );
}

function FruitItem({ name, extra, price }: { name: string; extra: string; price: string }) {
  return (
    <div style={{ marginBottom: "clamp(14px, 2vw, 22px)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 8,
          fontFamily: SERIF,
          color: "#1a1a1a",
          fontWeight: 700,
          fontSize: "clamp(20px, 2.4vw, 30px)",
          lineHeight: 1.1,
        }}
      >
        <span>{name}</span>
        {extra && (
          <span
            style={{
              fontFamily: "'Dancing Script', cursive",
              fontWeight: 400,
              fontSize: "clamp(13px, 1.4vw, 17px)",
              color: "#1a1a1a",
              marginLeft: 6,
            }}
          >
            {extra}
          </span>
        )}
        <span
          aria-hidden="true"
          style={{
            flex: 1,
            borderBottom: `2px dotted #1a1a1a`,
            transform: "translateY(-4px)",
            opacity: 0.6,
          }}
        />
        <span>{price}</span>
      </div>
    </div>
  );
}

function LightDishesFruitsSection() {
  return (
    <section
      data-testid="section-light-fruits"
      style={{ background: "#ffffff", color: "#1a1a1a" }}
    >
      <DecorativeBorder color={RED} />
      <div className="cm-container cm-section-pad">
        {/* TOP — Image + Camellia Light Dishes */}
        <div
          className="cm-light-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(260px, 1fr) 1.4fr",
            gap: "clamp(20px, 3vw, 48px)",
            alignItems: "stretch",
            marginBottom: "clamp(28px, 4vw, 56px)",
          }}
        >
          <div style={{ width: "100%", aspectRatio: "3/4", overflow: "hidden", borderRadius: 4 }}>
            <img
              src={imgLightDish}
              alt="Camellia light dish"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>

          <div>
            <h2
              style={{
                fontFamily: SERIF,
                color: LIGHT_RED,
                fontSize: "clamp(34px, 4.6vw, 60px)",
                fontWeight: 800,
                margin: 0,
                marginBottom: "clamp(18px, 2.4vw, 32px)",
                lineHeight: 1,
              }}
            >
              Camellia Light Dishes
            </h2>
            {LIGHT_DISHES.map(d => (
              <LightDishItem key={d.name} {...d} />
            ))}
          </div>
        </div>

        {/* BOTTOM — Local fresh fruits + Image */}
        <div
          className="cm-light-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr minmax(260px, 1fr)",
            gap: "clamp(20px, 3vw, 48px)",
            alignItems: "stretch",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: SERIF,
                color: LIGHT_RED,
                fontSize: "clamp(34px, 4.6vw, 60px)",
                fontWeight: 800,
                margin: 0,
                marginBottom: "clamp(18px, 2.4vw, 32px)",
                lineHeight: 1,
              }}
            >
              Local fresh fruits
            </h2>
            {LOCAL_FRUITS.map(f => (
              <FruitItem key={f.name} {...f} />
            ))}
          </div>

          <div style={{ width: "100%", aspectRatio: "4/3", overflow: "hidden", borderRadius: 4 }}>
            <img
              src={imgLocalFruits}
              alt="Local fresh fruits"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        </div>
      </div>
      <DecorativeBorder color={RED} />
      <style>{`
        @media (max-width: 720px) {
          .cm-light-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}

export default function MenuPage() {
  const [search, setSearch]               = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const menuRef = useRef<HTMLElement>(null);

  const { data: categories, isLoading: catsLoading } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() },
  });
  const queryParams = { available: true };
  const { data: allMenuItems, isLoading: itemsLoading } = useListMenuItems(queryParams, {
    query: { queryKey: getListMenuItemsQueryKey(queryParams) },
  });

  const isLoading = catsLoading || itemsLoading;

  const filteredItems = allMenuItems?.filter(item => {
    const matchesSearch =
      search === "" ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (activeCategory === null || item.categoryId === activeCategory);
  });

  const itemsByCategory = (filteredItems ?? []).reduce((acc, item) => {
    if (!acc[item.categoryId]) acc[item.categoryId] = [];
    acc[item.categoryId].push(item);
    return acc;
  }, {} as Record<number, MenuItem[]>);

  const activeCatIds = new Set(
    (categories ?? []).filter(c => (itemsByCategory[c.id]?.length ?? 0) > 0).map(c => c.id)
  );

  const allGroupNames = CATEGORY_GROUPS.flat();
  // Categories rendered by dedicated hardcoded sections (Pizza, Sandwiches/Burgers, Soups/Salads).
  // Excluded from the generic group renderer to avoid duplicate display on the public menu.
  const HARDCODED_SECTION_CATS = new Set<string>([
    "Camellia Pizza",
    "Camellia Sandwiches",
    "Camellia Burgers",
    "Delicious Soups",
    "Camellia Salad Zone",
    "Camellia Light Dishes",
    "Local Fresh Fruits",
  ]);
  const ungroupedCats = (categories ?? []).filter(
    c => !allGroupNames.includes(c.name) && !HARDCODED_SECTION_CATS.has(c.name) && activeCatIds.has(c.id)
  );

  const groupsToRender: Array<{ cats: Category[]; key: string; groupIdx: number }> = [];
  CATEGORY_GROUPS.forEach((names, gi) => {
    const cats = names
      .map(name => (categories ?? []).find(c => c.name === name))
      .filter((c): c is Category => !!c && activeCatIds.has(c.id));
    if (cats.length > 0) groupsToRender.push({ cats, key: `group-${gi}`, groupIdx: gi });
  });
  ungroupedCats.forEach(cat =>
    groupsToRender.push({ cats: [cat], key: `solo-${cat.id}`, groupIdx: 99 })
  );

  const pillStyle = (active: boolean): React.CSSProperties => ({
    background: active ? RED : "transparent",
    borderColor: active ? RED : "rgba(204,26,26,0.4)",
    color: active ? "#fff" : "rgba(255,80,80,0.75)",
  });

  return (
    <div style={{ fontFamily: SANS, background: "#ffffff", color: "#1a1a1a", overflowX: "hidden" }}>
      <style>{RESPONSIVE_CSS}</style>

      {/* ── HERO ─────────────────────────────────────────── */}
      <header
        className="relative w-full flex flex-col"
        style={{ minHeight: "100svh" }}
      >
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgPath})` }} />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg,rgba(0,0,0,.6) 0%,rgba(0,0,0,.72) 60%,rgba(0,0,0,.9) 100%)" }}
        />

        <div className="relative z-10 flex flex-col items-center justify-center text-center flex-1 px-5 sm:px-8 py-12 sm:py-16">
          <img
            src={logoPath}
            alt="Camellia"
            data-testid="img-logo"
            style={{
              width: "clamp(280px, 52vw, 650px)",
              objectFit: "contain",
              filter: "brightness(0) invert(1)",
              marginBottom: "clamp(16px, 3vw, 36px)",
              opacity: 0.95,
            }}
          />

          <p style={{
            fontFamily: SANS,
            fontSize: "clamp(9px, 1.4vw, 14px)",
            letterSpacing: "clamp(0.1em, 1.2vw, 0.28em)",
            textTransform: "uppercase",
            color: RED,
            fontWeight: 600,
            marginBottom: 10,
          }}>
            Premium Café &amp; Restaurant · Kigali, Rwanda
          </p>

          <h1
            data-testid="text-menu-heading"
            style={{
              fontFamily: SERIF,
              fontSize: "clamp(56px, 14vw, 180px)",
              color: "#fff",
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: "-0.01em",
              textShadow: "0 4px 40px rgba(0,0,0,0.7)",
              margin: "14px 0",
            }}
          >
            Menu
          </h1>

          <div style={{
            width: "clamp(40px, 6vw, 80px)",
            height: 2,
            background: `linear-gradient(90deg, transparent, ${RED}, transparent)`,
            margin: "clamp(14px, 2.5vw, 26px) auto",
          }} />

          <button
            onClick={() => menuRef.current?.scrollIntoView({ behavior: "smooth" })}
            style={{
              background: "transparent",
              border: `1.5px solid ${RED}`,
              color: RED,
              fontFamily: SANS,
              fontSize: "clamp(10px, 1.2vw, 14px)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              padding: "clamp(10px, 1.4vw, 18px) clamp(24px, 4vw, 56px)",
              borderRadius: 2,
              cursor: "pointer",
              transition: "all 0.25s ease",
              fontWeight: 600,
              minWidth: "clamp(160px, 25vw, 280px)",
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = RED; (e.currentTarget as HTMLButtonElement).style.color = "#fff"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = RED; }}
          >
            Explore Our Menu
          </button>
        </div>

        <div className="relative z-10"><DecorativeBorder color={RED} /></div>
      </header>

      {/* ── STICKY FILTER BAR ────────────────────────────── */}
      <div
        className="sticky top-0 z-40"
        style={{ background: "#ffffff", borderBottom: `1px solid rgba(204,26,26,0.25)`, boxShadow: "0 4px 14px rgba(0,0,0,0.08)" }}
      >
        <div className="cm-filter-inner">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search */}
            <div className="relative shrink-0 w-full sm:w-72 xl:w-96">
              <Search
                className="cm-search-icon absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: RED }}
              />
              <input
                type="text"
                placeholder="Search the menu…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                data-testid="input-search"
                className="cm-filter-search placeholder:text-gray-600 w-full"
                style={{
                  background: "rgba(0,0,0,0.03)",
                  border: `1px solid rgba(204,26,26,0.3)`,
                  color: "#1a1a1a",
                  borderRadius: 3,
                  outline: "none",
                  width: "100%",
                }}
                onFocus={e => { (e.currentTarget as HTMLInputElement).style.borderColor = RED; }}
                onBlur={e => { (e.currentTarget as HTMLInputElement).style.borderColor = "rgba(204,26,26,0.3)"; }}
              />
            </div>
            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto flex-1" style={{ scrollbarWidth: "none", paddingBottom: 2 }}>
              <button
                onClick={() => setActiveCategory(null)}
                data-testid="button-category-all"
                className="cm-filter-pill"
                style={pillStyle(activeCategory === null)}
              >
                All
              </button>
              {categories?.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id === activeCategory ? null : cat.id)}
                  data-testid={`button-category-${cat.id}`}
                  className="cm-filter-pill"
                  style={pillStyle(activeCategory === cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── MENU SECTIONS ───────────────────────────────── */}
      <main ref={menuRef}>
        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "100px 0" }}>
            <div style={{ width: 44, height: 44, border: `2px solid ${RED}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin .75s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : groupsToRender.length === 0 ? (
          <div style={{ textAlign: "center", padding: "100px 24px", color: "rgba(0,0,0,0.55)" }}>
            <p style={{ fontFamily: SERIF, fontSize: "clamp(20px,3vw,32px)", marginBottom: 8 }}>No items found</p>
            <p style={{ fontSize: "clamp(13px,1.5vw,16px)" }}>Try a different search or category</p>
          </div>
        ) : (
          groupsToRender.map(({ cats, key, groupIdx }, renderIdx) => (
            <section
              key={key}
              data-testid={`section-group-${key}`}
              style={{ background: renderIdx % 2 === 0 ? "#ffffff" : "#f7f5ee", borderBottom: `1px solid rgba(204,26,26,0.12)` }}
            >
              <div className="cm-container cm-section-pad">
                <GroupSection cats={cats} itemsByCategory={itemsByCategory} groupIdx={groupIdx} />
              </div>
              <DecorativeBorder color={RED} />
            </section>
          ))
        )}
      </main>

      {/* ── LIGHT DISHES & LOCAL FRESH FRUITS ───────────── */}
      <LightDishesFruitsSection />

      {/* ── SOUPS & SALADS SECTION ──────────────────────── */}
      <SoupsSaladsSection />

      {/* ── SANDWICHES & BURGERS SECTION ────────────────── */}
      <SandwichesBurgersSection />

      {/* ── PIZZA MENU SECTION ──────────────────────────── */}
      <PizzaSection />


      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer
        style={{
          position: "relative",
          backgroundImage: `url("${footerBg}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          borderTop: `2px solid ${RED}`,
          color: "#ffffff",
        }}
      >
        <DecorativeBorder color={RED} />
        <div className="cm-container" style={{ paddingTop: "clamp(32px,5vw,64px)", paddingBottom: "clamp(24px,4vw,48px)", textAlign: "center" }}>
          <img
            src={logoPath}
            alt="Camellia"
            className="cm-footer-logo"
            style={{ objectFit: "contain", margin: "0 auto 18px", opacity: 0.95, filter: "brightness(0) invert(1)" }}
          />
          <div style={{ width: 36, height: 1, background: RED, margin: "0 auto 18px", opacity: 0.8 }} />
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "clamp(9px,1vw,12px)", letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 18 }}>
            Premium Café &amp; Restaurant
          </p>
          <div className="cm-footer-branches">
            <span>MIC Building · 0790 555 553</span>
            <span>KBC Building · 0790 555 554</span>
            <span>Kisiment Remera · 0790 555 556</span>
            <span>Chic Building · 0790 555 552</span>
            <span>KCM UTC · 0790 555 557</span>
            <span>M.Peace Plaza · 0790 555 559</span>
            <span>Kayonza Branch · 0790 600 005</span>
          </div>
          <p className="cm-footer-contact">
            Tel: 0788 309 808 / 0788 303 164 &nbsp;·&nbsp; www.camelliarw.com
          </p>
        </div>
        <DecorativeBorder color={RED} />
      </footer>
    </div>
  );
}
