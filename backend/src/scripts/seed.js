import { closeDatabase, connectDatabase, query } from "../config/db.js";
import { env } from "../config/env.js";
import {
  createAdminRecord,
  getAdminByAdminId,
  updateAdminPassword,
} from "../services/adminService.js";
import {
  countProducts,
  createCategoryRecord,
  createProductRecord,
  getCategoryByName,
  slugExistsForCategory,
  slugExistsForProduct,
} from "../services/catalogService.js";
import { createUniqueSlug } from "../utils/slugifyText.js";

const seedCategories = [
  "Electronics",
  "Fashion",
  "Home",
  "Books",
  "Beauty",
  "Fitness",
  "Gaming",
  "Office",
];

const seedProducts = [
  {
    name: "iPhone 15 Pro",
    shortDescription: "Apple flagship smartphone with titanium body and pro-grade cameras.",
    description:
      "The iPhone 15 Pro delivers a premium titanium build, powerful A17 Pro chip, advanced photography workflows, and all-day battery life for users who want a flagship phone that performs across work and entertainment.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Sony WH-1000XM5",
    shortDescription: "Industry-leading noise cancelling headphones for work and travel.",
    description:
      "Sony WH-1000XM5 combines class-leading active noise cancellation, comfortable all-day wear, clear call quality, and rich audio tuning, making it a strong option for hybrid work and frequent commuting.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: true,
  },
  {
    name: "Minimal Linen Shirt",
    shortDescription: "Breathable everyday shirt for smart casual wardrobes.",
    description:
      "A lightweight linen shirt designed for comfort in warm weather, with a tailored silhouette that works equally well for office casual outfits and weekend wear.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: false,
  },
  {
    name: "Air Fryer Pro XL",
    shortDescription: "Large-capacity air fryer for low-oil everyday cooking.",
    description:
      "This XL air fryer is built for families that want crisp results with less oil, multiple presets, and a simple digital interface for quick weekday cooking.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1585515656769-61d91b6b5336?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Atomic Habits",
    shortDescription: "Popular self-improvement book focused on habit systems.",
    description:
      "Atomic Habits offers a practical framework for building better routines, making small improvements consistently, and designing environments that support long-term behavior change.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Vitamin C Glow Serum",
    shortDescription: "Daily brightening serum for smoother, radiant skin.",
    description:
      "A lightweight skincare serum formulated to support a brighter complexion, help reduce dullness, and fit easily into a simple morning routine.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    shortDescription: "Premium Android flagship with stylus support and advanced zoom.",
    description:
      "The Galaxy S24 Ultra blends a vivid display, integrated S Pen, excellent battery life, and flexible multi-lens photography for users who want a high-end Android phone for work and entertainment.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: true,
  },
  {
    name: "Apple Watch Series 9",
    shortDescription: "Smartwatch for fitness, notifications, and everyday convenience.",
    description:
      "Apple Watch Series 9 brings bright outdoor visibility, health tracking, workout features, and tight ecosystem integration for users who want a capable smartwatch that stays useful all day.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Logitech MX Master 3S",
    shortDescription: "Ergonomic productivity mouse with quiet clicks and fast scrolling.",
    description:
      "The MX Master 3S is built for long work sessions with precise tracking, customizable controls, quiet buttons, and multi-device support that suits design, coding, and office workflows.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Kindle Paperwhite Signature",
    shortDescription: "Glare-free e-reader with warm light and long battery life.",
    description:
      "Kindle Paperwhite Signature Edition offers a sharp e-ink display, weeks of battery life, adjustable warm lighting, and waterproofing for readers who want a focused reading experience anywhere.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "JBL Flip 6 Speaker",
    shortDescription: "Portable Bluetooth speaker with punchy sound and waterproof design.",
    description:
      "JBL Flip 6 is a travel-friendly speaker that balances durability, portable size, and energetic sound output, making it a practical pick for home use, trips, and small gatherings.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Dell 27 Inch USB-C Monitor",
    shortDescription: "Crisp 27-inch monitor with USB-C connectivity for desk setups.",
    description:
      "This Dell monitor offers sharp resolution, USB-C convenience, and a clean desk-friendly design that works well for productivity, multitasking, and home office setups.",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Classic White Sneakers",
    shortDescription: "Everyday sneakers that pair well with casual and smart casual looks.",
    description:
      "These low-profile white sneakers are designed for everyday wear, combining clean styling, cushioned comfort, and easy wardrobe pairing across jeans, chinos, and relaxed tailoring.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: true,
  },
  {
    name: "Oversized Denim Jacket",
    shortDescription: "Layering staple with a relaxed fit and versatile streetwear appeal.",
    description:
      "An oversized denim jacket built for everyday layering, giving outfits structure and a casual edge while remaining easy to pair with tees, hoodies, dresses, and basics.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: false,
  },
  {
    name: "Performance Running Shoes",
    shortDescription: "Lightweight running shoes designed for comfort and daily training.",
    description:
      "A lightweight pair of running shoes with responsive cushioning, breathable uppers, and enough support for daily runs, walking routines, and active travel days.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Structured Tote Bag",
    shortDescription: "Spacious tote bag for office, errands, and everyday carry.",
    description:
      "This structured tote bag combines roomy storage, durable construction, and a polished silhouette that works well for commuting, office use, and everyday essentials.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: false,
  },
  {
    name: "Slim Fit Chinos",
    shortDescription: "Smart casual chinos with stretch comfort for all-day wear.",
    description:
      "A dependable pair of slim fit chinos that balances structure and movement, making them suitable for office casual dressing, dinners, and polished weekend looks.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: false,
  },
  {
    name: "Printed Summer Dress",
    shortDescription: "Easy seasonal dress with breathable fabric and relaxed shape.",
    description:
      "A printed summer dress designed for warm days, with lightweight fabric, a flattering drape, and styling flexibility that works from daytime outings to casual evenings.",
    category: "Fashion",
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.myntra.com/",
    isTrending: true,
  },
  {
    name: "Wooden Coffee Table",
    shortDescription: "Modern coffee table with warm wood finish for living rooms.",
    description:
      "A clean-lined wooden coffee table that adds warmth and functional surface space to living rooms, apartment lounges, and compact seating areas.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Memory Foam Pillow Set",
    shortDescription: "Supportive pillow set designed for restful sleep and neck comfort.",
    description:
      "This memory foam pillow set is made to improve sleep comfort with balanced support, helping side and back sleepers maintain better alignment through the night.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Stainless Steel Cookware Set",
    shortDescription: "Multi-piece cookware set for everyday home cooking.",
    description:
      "A practical stainless steel cookware set for routine meal prep, offering durability, easy maintenance, and a versatile mix of pans and pots for most kitchens.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1584990347449-a2d4dd1b2d24?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Robot Vacuum Cleaner",
    shortDescription: "Hands-free floor cleaning with scheduled smart home support.",
    description:
      "A robot vacuum cleaner that automates daily floor care with app scheduling, compact navigation, and reliable pickup for busy homes and apartments.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Ceramic Dinner Set",
    shortDescription: "Elegant dinnerware set for daily dining and hosting guests.",
    description:
      "A ceramic dinner set with a clean modern finish, suitable for everyday meals while still polished enough to use for weekend hosting and casual dinner gatherings.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1464306076886-da185f6a9d05?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Minimal Floor Lamp",
    shortDescription: "Soft ambient lighting solution for bedrooms and lounge corners.",
    description:
      "A minimal floor lamp that adds warm ambient lighting to reading corners, bedrooms, and living rooms while fitting easily into modern or neutral interiors.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Deep Work",
    shortDescription: "Productivity book about focus and meaningful concentrated effort.",
    description:
      "Deep Work explores how sustained focus creates better output in distracted environments, offering practical guidance for building routines around concentrated, high-value work.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "The Psychology of Money",
    shortDescription: "Popular finance book on behavior, risk, and long-term decisions.",
    description:
      "The Psychology of Money explains how behavior shapes financial outcomes, using simple stories and practical principles to make saving, investing, and decision-making more understandable.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Ikigai",
    shortDescription: "Mindset and lifestyle book focused on purpose and longevity.",
    description:
      "Ikigai combines cultural reflections and everyday habits around purposeful living, helping readers think about balance, routine, fulfillment, and long-term well-being.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "The Midnight Library",
    shortDescription: "Bestselling novel exploring choices, regrets, and alternate lives.",
    description:
      "The Midnight Library is a reflective contemporary novel about regret, possibility, and the paths life can take, blending emotional storytelling with accessible pacing.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "The Almanack of Naval Ravikant",
    shortDescription: "Collection of ideas on wealth, judgment, and personal freedom.",
    description:
      "This book curates Naval Ravikant's principles around leverage, decision-making, and living well, making it a strong pick for readers interested in startups and life strategy.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "Rich Dad Poor Dad",
    shortDescription: "Classic personal finance book centered on assets and mindset.",
    description:
      "Rich Dad Poor Dad remains a widely read introduction to personal finance concepts, using simple narratives to encourage readers to think differently about income and assets.",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Hydrating Gel Moisturizer",
    shortDescription: "Lightweight daily moisturizer for balanced, refreshed skin.",
    description:
      "A gel-based moisturizer that absorbs quickly, helps maintain hydration, and layers well under sunscreen and makeup for everyday skincare routines.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Broad Spectrum Sunscreen SPF 50",
    shortDescription: "Daily sunscreen for lightweight protection without heavy residue.",
    description:
      "This broad spectrum SPF 50 sunscreen is designed for comfortable everyday wear, with a lightweight finish that makes consistent sun protection easier to maintain.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: true,
  },
  {
    name: "Retinol Night Serum",
    shortDescription: "Evening skincare serum for smoother texture and refined tone.",
    description:
      "A beginner-friendly retinol night serum aimed at gradual texture improvement and smoother-looking skin when introduced carefully into a nighttime skincare routine.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Matte Lip Color Set",
    shortDescription: "Long-wear lip color collection with versatile everyday shades.",
    description:
      "A curated matte lip color set featuring wearable shades for office, casual, and evening looks, with smooth application and strong color payoff.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Nourishing Hair Mask",
    shortDescription: "Weekly treatment to improve softness and reduce dryness.",
    description:
      "A nourishing hair mask formulated to help soften dry lengths, improve manageability, and support smoother styling when used as a weekly treatment.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Makeup Brush Essentials Kit",
    shortDescription: "Core face and eye brush set for beginners and regular users.",
    description:
      "A practical makeup brush essentials kit covering core face and eye applications, designed to make everyday makeup routines easier and more consistent.",
    category: "Beauty",
    image:
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.nykaa.com/",
    isTrending: false,
  },
  {
    name: "Adjustable Dumbbell Set",
    shortDescription: "Space-saving weight set for home strength training routines.",
    description:
      "An adjustable dumbbell set designed for compact home gyms, giving users multiple resistance levels for strength sessions without requiring a full rack of weights.",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Smart Fitness Tracker Band",
    shortDescription: "Lightweight band for steps, sleep, and workout tracking.",
    description:
      "A slim fitness tracker band that monitors daily activity, heart rate trends, sleep patterns, and workout sessions for users who want a simple wearable without smartwatch bulk.",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Yoga Mat Pro Grip",
    shortDescription: "Cushioned yoga mat with textured grip for daily practice.",
    description:
      "This pro grip yoga mat balances cushioning and traction, helping with floor workouts, stretching, and yoga sessions at home, in studios, or during travel.",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
  {
    name: "PlayStation 5 Console",
    shortDescription: "Current-generation console for immersive gaming and entertainment.",
    description:
      "The PlayStation 5 delivers fast load times, responsive gameplay, strong exclusive titles, and smooth visual performance for players building a modern living room setup.",
    category: "Gaming",
    image:
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Mechanical Gaming Keyboard",
    shortDescription: "RGB mechanical keyboard with tactile switches and fast response.",
    description:
      "A mechanical gaming keyboard built for responsive input, durable key switches, and customizable lighting, while still working well for long desktop sessions and general productivity.",
    category: "Gaming",
    image:
      "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "27 Inch 180Hz Gaming Monitor",
    shortDescription: "High refresh display for competitive play and smooth visuals.",
    description:
      "A fast gaming monitor with a 180Hz refresh rate, low motion blur, and sharp panel output for users who want smoother gameplay across shooters, racing titles, and esports sessions.",
    category: "Gaming",
    image:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Ergonomic Office Chair",
    shortDescription: "Adjustable chair with lumbar support for long desk sessions.",
    description:
      "An ergonomic office chair designed for extended desk work, featuring breathable materials, adjustable posture support, and seat comfort that suits home and professional offices.",
    category: "Office",
    image:
      "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: true,
  },
  {
    name: "Standing Desk Converter",
    shortDescription: "Desk riser for switching between sitting and standing work.",
    description:
      "A standing desk converter that gives standard desks a sit-stand workflow, helping users alternate posture during long workdays without replacing their full desk setup.",
    category: "Office",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.flipkart.com/",
    isTrending: false,
  },
  {
    name: "Weekly Planner Notebook Set",
    shortDescription: "Structured paper planning set for tasks, notes, and schedules.",
    description:
      "A weekly planner notebook set for organizing tasks, meeting notes, and recurring priorities, with a clean layout that supports both student and office workflows.",
    category: "Office",
    image:
      "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80",
    redirectUrl: "https://www.amazon.com/",
    isTrending: false,
  },
];

const getExistingProductByName = async (name) => {
  const { rows } = await query(
    `
      SELECT id, name
      FROM products
      WHERE LOWER(name) = LOWER($1)
      LIMIT 1
    `,
    [name],
  );

  return rows[0] || null;
};

const seed = async () => {
  await connectDatabase();

  try {
    const categoryMap = new Map();

    for (const categoryName of seedCategories) {
      let category = await getCategoryByName(categoryName);

      if (!category) {
        category = await createCategoryRecord({
          name: categoryName,
          slug: await createUniqueSlug({
            exists: slugExistsForCategory,
            value: categoryName,
          }),
        });
      }

      categoryMap.set(categoryName, category);
    }

    let admin = await getAdminByAdminId(env.adminId.toLowerCase(), {
      includeSecrets: true,
    });

    if (!admin) {
      admin = await createAdminRecord({
        adminId: env.adminId.toLowerCase(),
        password: env.adminPassword,
      });
    } else if (process.env.SEED_RESET_ADMIN_PASSWORD === "true") {
      await updateAdminPassword(admin.id, env.adminPassword);
      admin = await getAdminByAdminId(env.adminId.toLowerCase(), {
        includeSecrets: true,
      });
    }

    let insertedProducts = 0;

    for (const item of seedProducts) {
      const existingProduct = await getExistingProductByName(item.name);

      if (existingProduct) {
        continue;
      }

      const category = categoryMap.get(item.category);

      await createProductRecord({
        name: item.name,
        slug: await createUniqueSlug({
          exists: slugExistsForProduct,
          value: item.name,
        }),
        shortDescription: item.shortDescription,
        description: item.description,
        categoryId: Number(category.id),
        image: item.image,
        imageAlt: item.name,
        imageStoragePath: null,
        imageStorageProvider: null,
        redirectUrl: item.redirectUrl,
        isTrending: item.isTrending,
      });

      insertedProducts += 1;
    }

    const totalProducts = await countProducts();
    const { rows: categoryBreakdown } = await query(`
      SELECT
        c.name,
        COUNT(p.id) AS "productCount"
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `);

    console.log("Seed completed.");
    console.log(`Admin ID: ${admin.adminId}`);
    console.log(
      `Admin password: ${
        process.env.SEED_RESET_ADMIN_PASSWORD === "true"
          ? env.adminPassword
          : "unchanged"
      }`,
    );
    console.log(`Inserted products: ${insertedProducts}`);
    console.log(`Total products in database: ${totalProducts}`);
    console.table(
      categoryBreakdown.map((item) => ({
        category: item.name,
        productCount: Number(item.productCount),
      })),
    );
  } finally {
    await closeDatabase();
  }
};

seed().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
