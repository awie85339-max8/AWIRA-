import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Product, Order, User, BeforeAfterTransformation, SitemapCategory } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

app.use(express.json({ limit: "50mb" })); // Support large base64 picture uploads safely
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize database
let db: {
  products: Product[];
  orders: Order[];
  users: User[];
  transformations: BeforeAfterTransformation[];
  sitemap: SitemapCategory[];
  categories: string[];
  billboards: any[];
} = {
  billboards: [
    {
      id: "bill-1",
      title: "Clinical Skin Radiance",
      subtitle: "Get up to 25% OFF on Vitamin C Brightening Serum. Use code: CLINICAL25",
      discountBadge: "25% OFF",
      imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1200&q=80",
      couponCode: "CLINICAL25",
      isActive: true
    },
    {
      id: "bill-2",
      title: "Overnight Deep Renewal",
      subtitle: "Reconstruct skin moisture barrier with our Ceramides NP series. Use code: BARRIER20",
      discountBadge: "20% OFF",
      imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1200&q=80",
      couponCode: "BARRIER20",
      isActive: true
    }
  ],
  products: [
    {
      id: "prod-1",
      name: "Vitamin C Brightening Serum",
      category: "Serums",
      price: 3500,
      oldPrice: 4800,
      description: "20% L-Ascorbic Acid infused with pure Ferulic Acid and Vitamin E. This powerful antioxidant serum neutralizes free radicals, visibly brightens dark spots, boosts skin elasticity, and produces a highly luminous, even-toned complexion.",
      ingredients: ["L-Ascorbic Acid 20%", "Ferulic Acid", "Vitamin E", "Hyaluronic Acid"],
      imageEmoji: "🍊",
      rating: 5,
      reviewsCount: 2,
      reviews: [
        {
          id: "rev-seed-1",
          productId: "prod-1",
          userName: "Mariam S.",
          rating: 5,
          comment: "This premium Vitamin C is absolutely magical. My dull acne scars have cleared up so significantly inside 10 days!",
          date: "2026-06-03",
          verifiedPurchase: true
        },
        {
          id: "rev-seed-2",
          productId: "prod-1",
          userName: "Dr. Zainab Malik",
          rating: 5,
          comment: "As a clinical expert, I highly endorse this specific configuration. Safe L-Ascorbic Acid concentration paired with Ferulic acid is brilliant for cellular oxidation repair.",
          date: "2026-06-05",
          verifiedPurchase: true
        }
      ]
    },
    {
      id: "prod-2",
      name: "Hyaluronic Moisture Surge Gel-Cream",
      category: "Moisturizers",
      price: 4200,
      oldPrice: 5100,
      description: "A professional, multi-weight hyaluronic acid complex delivering 72-hour deep, cell-level skin hydration. Formulated with skin-identical ceramides to reconstruct and protect the damaged moisture barrier, leaving a beautiful plumping finish.",
      ingredients: ["3D Hyaluronic Acid", "Ceramides NP/AP/EOP", "Marine Peptides", "Organic Glycerin"],
      imageEmoji: "💧",
      rating: 4.8,
      reviewsCount: 2,
      reviews: [
        {
          id: "rev-seed-3",
          productId: "prod-2",
          userName: "Sarah K.",
          rating: 5,
          comment: "Deeply moisturizing. Love the weightless feel. Highly recommend for any season!",
          date: "2026-06-04",
          verifiedPurchase: true
        },
        {
          id: "rev-seed-4",
          productId: "prod-2",
          userName: "Amina Alvi",
          rating: 4,
          comment: "Very elegant moisturizer. Works seamlessly under SPF, leaves a glossy finish that looks super luxurious.",
          date: "2026-06-05",
          verifiedPurchase: true
        }
      ]
    },
    {
      id: "prod-3",
      name: "Niacinamide 10% Pore Perfector Serum",
      category: "Serums",
      price: 2800,
      oldPrice: 3900,
      description: "Clinical-grade 10% Vitamin B3 (Niacinamide) combined with 1% Zinc PCA. Remarkably targets enlarged pores, regulates excess oil and sebum secretion, clears persistent blemishes, and refines uneven skin texture for smooth resilience.",
      ingredients: ["Niacinamide 10%", "Zinc PCA 1%", "Allantoin", "Panthenol (Pro-Vitamin B5)"],
      imageEmoji: "⚗️",
      rating: 5,
      reviewsCount: 1,
      reviews: [
        {
          id: "rev-seed-5",
          productId: "prod-3",
          userName: "Haniya Khan",
          rating: 5,
          comment: "My pores have practically disappeared and skin oil levels are perfectly regulated. Life saver!",
          date: "2026-06-02",
          verifiedPurchase: true
        }
      ]
    },
    {
      id: "prod-4",
      name: "Retinol Night Renewal Serum",
      category: "Night Serums",
      price: 5500,
      oldPrice: 6800,
      description: "Highly stable, 0.5% encapsulated retinol paired with plant-derived Bakuchiol. Designed specifically for evening applications to accelerate cellular regeneration, smooth deep expression lines, and improve overall skin density.",
      ingredients: ["Encapsulated Retinol 0.5%", "Organic Bakuchiol", "Squalane", "Centella Asiatica Extract"],
      imageEmoji: "🌙",
      rating: 5,
      reviewsCount: 1,
      reviews: [
        {
          id: "rev-seed-6",
          productId: "prod-4",
          userName: "Naila Shah",
          rating: 5,
          comment: "Incredibly gentle for a retinol product! Wake up with beautiful, velvety skin texture. A masterpiece.",
          date: "2026-06-01",
          verifiedPurchase: true
        }
      ]
    },
    {
      id: "prod-5",
      name: "Ultra Barrier Repair Ceramide Cream",
      category: "Moisturizers",
      price: 3900,
      oldPrice: 4900,
      description: "An intensive lipid-replenishing daily moisturizer. Combines five essential ceramides with beta-glucan to immediately soothe extremely dry, sensitive, or compromised skin and seal in long-lasting structural nutrition.",
      ingredients: ["Ceramide 1, 2, 3, 6-II", "Oat Beta-Glucan", "Shea Butter", "Madecassoside"],
      imageEmoji: "🧴",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    },
    {
      id: "prod-6",
      name: "Overnight AHA/BHA Exfoliating Glow Peeling Solution",
      category: "Night Serums",
      price: 4405,
      oldPrice: 5800,
      description: "A gentle yet highly active resurfacing blend of Glycolic and Salicylic acids. Works invisibly while you sleep to digest dead epidermal cells, unclog difficult pores, and unveil high-purity glass skin by sunrise.",
      ingredients: ["Glycolic Acid (AHA) 8%", "Salicylic Acid (BHA) 2%", "Licorice Root Extract", "Hyaluronic Acid"],
      imageEmoji: "✨",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    },
    {
      id: "prod-7",
      name: "AWiRA Matte Oil-Control Sunscreen SPF 60+",
      category: "Sunscreen",
      price: 3300,
      oldPrice: 4550,
      description: "An advanced, ultra-broad spectrum UVA/UVB physical and chemical sunscreen shield. Leaves an absolute weightless matte finish with zero white cast, perfect under makeup, and is extremely resistant to sweat and water.",
      ingredients: ["Zinc Oxide", "Titanium Dioxide", "Niacinamide", "Green Tea Antioxidants"],
      imageEmoji: "☀️",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    },
    {
      id: "prod-8",
      name: "Clean Screen Hydrating Sunfluid SPF 50",
      category: "Sunscreen",
      price: 3600,
      oldPrice: 4800,
      description: "An ultra-light, watery premium sunprotecting fluid that deeply hydrates with hyaluronic acid while shielding against infrared and blue light damage. Best-suited for dry, normal, and combination skin types.",
      ingredients: ["Uvinul A Plus", "Tinosorb S", "Sodium Hyaluronate", "Aloe Vera Juice Extract"],
      imageEmoji: "🏖️",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    },
    {
      id: "prod-9",
      name: "Advanced Caffeine Eye Contour Serum",
      category: "Eye Care",
      price: 3100,
      oldPrice: 4200,
      description: "Formulated with an extremely high 5% concentration of purified caffeine coupled with epigallocatechin gallolatyl glucoside (EGCG) from green tea leaves. Visibly reduces under-eye puffiness, fluid retention, and stubborn dark circles.",
      ingredients: ["Purified Caffeine 5%", "Green Tea EGCG", "Haloxyl Complex", "Rosehip Seed Oil"],
      imageEmoji: "👀",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    },
    {
      id: "prod-10",
      name: "Golden Peptide Eye Lifting Cream",
      category: "Eye Care",
      price: 4850,
      oldPrice: 6200,
      description: "A luxurious firming eye treatment combining bio-active copper peptides with actual colloidal 24K gold nano-particles. Re-supports natural structural density, visibly lifts drooping eyelids, and plumps fine dry expression lines.",
      ingredients: ["Copper Tripeptide-1", "Colloidal 24K Gold", "Acetyl Hexapeptide-8", "Avocado Oil Lipids"],
      imageEmoji: "⭐️",
      rating: 5,
      reviewsCount: 0,
      reviews: []
    }
  ],
  orders: [],
  users: [
    {
      id: "user-1",
      username: "awira admin",
      password: "6573",
      type: "admin"
    }
  ],
  transformations: [
    {
      id: "t-1",
      beforeImage: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=70",
      afterImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&q=70",
      notes: "Remarkable reductions in cell-level hyperpigmentation and skin pore sizing after 21 days of Vitamin C + Niacinamide daily layering.",
      userName: "Nida Khan",
      date: "2026-05-20"
    },
    {
      id: "t-2",
      beforeImage: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&q=70",
      afterImage: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400&q=70",
      notes: "Continuous moisture surge and barrier replenishment for damaged, dry winter epidermal layers.",
      userName: "Zainab Malik",
      date: "2026-06-01"
    }
  ],
  sitemap: [
    {
      title: "Discover AWiRA",
      links: [
        { label: "Glow Serums Catalog", url: "#shop-catalog" },
        { label: "Our Clinical Philosophy", url: "#about" },
        { label: "Scientific Ingredients", url: "#ingredients" }
      ]
    },
    {
      title: "Online Support",
      links: [
        { label: "Order Tracking Panel", url: "#account-hub" },
        { label: "WhatsApp Chat Hotline", url: "https://wa.me/923704613242" },
        { label: "Email Support Desk", url: "mailto:awaisaslam2583@gmail.com" }
      ]
    },
    {
      title: "Legal Information",
      links: [
        { label: "Terms of Use", url: "#terms" },
        { label: "Privacy and Data Guard", url: "#privacy" },
        { label: "Cookie Declaration", url: "#cookies" }
      ]
    }
  ],
  categories: ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"]
};

// Load existing database if it exists
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed.products && parsed.orders && parsed.users) {
      db = {
        products: parsed.products,
        orders: parsed.orders,
        users: parsed.users,
        transformations: parsed.transformations || [],
        sitemap: parsed.sitemap || [],
        categories: parsed.categories || ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"],
        billboards: parsed.billboards || db.billboards
      };
      
      // Upgrade or force-migrate master admin credentials in database.json
      const adminUser = db.users.find(u => u.id === "user-1" || u.username === "admin" || u.username === "awira admin");
      if (adminUser) {
        adminUser.username = "awira admin";
        adminUser.password = "6573";
        adminUser.type = "admin";
      } else {
        db.users.push({
          id: "user-1",
          username: "awira admin",
          password: "6573",
          type: "admin"
        });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
  } catch (err) {
    console.error("Error reading database.json, initializing default", err);
  }
} else {
  // Save initial database
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// ==========================================
// FIREBASE LIVE CLOUD SYNCHRONIZATION INTEGRATION
// ==========================================
let firebaseApp: any = null;
let firestoreDb: any = null;

async function uploadCollection(colName: string, items: any[]) {
  if (!firestoreDb) return;
  try {
    const { doc: docRef, setDoc: setDocDoc } = await import("firebase/firestore");
    for (const item of items) {
      if (item && item.id) {
        await setDocDoc(docRef(firestoreDb, colName, item.id), item);
      }
    }
  } catch (err) {
    console.error(`Error uploading collection ${colName}:`, err);
  }
}

async function firebaseDeleteDoc(colName: string, docId: string) {
  if (!firestoreDb) return;
  try {
    const { doc: docRef, deleteDoc: deleteDocRef } = await import("firebase/firestore");
    await deleteDocRef(docRef(firestoreDb, colName, docId));
  } catch (err) {
    console.error(`Error deleting doc ${colName}/${docId}:`, err);
  }
}

async function initializeFirebaseAndSync() {
  try {
    const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(firebaseConfigPath)) {
      const configRaw = fs.readFileSync(firebaseConfigPath, "utf-8");
      const firebaseConfig = JSON.parse(configRaw);
      if (firebaseConfig.apiKey) {
        const { initializeApp: initFirebase } = await import("firebase/app");
        const { initializeFirestore, collection: col, getDocs: getDocsCol, doc: docRef, getDoc: getDocDoc, setDoc: setDocDoc, setLogLevel } = await import("firebase/firestore");
        
        try {
          setLogLevel("silent");
        } catch (e) {
          // Ignore
        }
        
        firebaseApp = initFirebase(firebaseConfig);
        firestoreDb = initializeFirestore(firebaseApp, {
          experimentalForceLongPolling: true
        }, firebaseConfig.firestoreDatabaseId);
        console.log("✦ Firebase initialized successfully on server-side!");

        // Pull Products
        try {
          const prodSnap = await getDocsCol(col(firestoreDb, "products"));
          if (!prodSnap.empty) {
            const prods: Product[] = [];
            prodSnap.forEach(docSnap => prods.push(docSnap.data() as Product));
            db.products = prods;
          } else {
            await uploadCollection("products", db.products);
          }
        } catch (e) {
          console.error("Error syncing products from firestore:", e);
        }

        // Pull Orders
        try {
          const orderSnap = await getDocsCol(col(firestoreDb, "orders"));
          if (!orderSnap.empty) {
            const ords: Order[] = [];
            orderSnap.forEach(docSnap => ords.push(docSnap.data() as Order));
            db.orders = ords;
          } else {
            await uploadCollection("orders", db.orders);
          }
        } catch (e) {
          console.error("Error syncing orders from firestore:", e);
        }

        // Pull Users
        try {
          const userSnap = await getDocsCol(col(firestoreDb, "users"));
          if (!userSnap.empty) {
            const usrs: User[] = [];
            userSnap.forEach(docSnap => usrs.push(docSnap.data() as User));
            db.users = usrs;
          } else {
            await uploadCollection("users", db.users);
          }
        } catch (e) {
          console.error("Error syncing users from firestore:", e);
        }

        // Pull Transformations
        try {
          const transSnap = await getDocsCol(col(firestoreDb, "transformations"));
          if (!transSnap.empty) {
            const trans: BeforeAfterTransformation[] = [];
            transSnap.forEach(docSnap => trans.push(docSnap.data() as BeforeAfterTransformation));
            db.transformations = trans;
          } else {
            await uploadCollection("transformations", db.transformations);
          }
        } catch (e) {
          console.error("Error syncing transformations from firestore:", e);
        }

        // Pull Sitemaps
        try {
          const siteSnap = await getDocsCol(col(firestoreDb, "sitemaps"));
          if (!siteSnap.empty) {
            const sites: SitemapCategory[] = [];
            siteSnap.forEach(docSnap => {
              const data = docSnap.data();
              sites.push({
                id: docSnap.id,
                title: data.title || data.category || "",
                links: data.links || []
              });
            });
            db.sitemap = sites;
          } else {
            const sitemapsWithId = db.sitemap.map((s, idx) => ({
              ...s,
              id: s.id || `sitemap-${idx}`
            }));
            db.sitemap = sitemapsWithId;
            await uploadCollection("sitemaps", db.sitemap);
          }
        } catch (e) {
          console.error("Error syncing sitemaps from firestore:", e);
        }

        // Pull Categories
        try {
          const catSnap = await getDocDoc(docRef(firestoreDb, "system", "categories"));
          if (catSnap.exists()) {
            const catData = catSnap.data();
            if (Array.isArray(catData.categories)) {
              db.categories = catData.categories;
            }
          } else {
            await setDocDoc(docRef(firestoreDb, "system", "categories"), { id: "categories", categories: db.categories });
          }
        } catch (e) {
          console.error("Error syncing categories from firestore:", e);
        }

        // Pull Billboards
        try {
          const billSnap = await getDocsCol(col(firestoreDb, "billboards"));
          if (!billSnap.empty) {
            const bills: any[] = [];
            billSnap.forEach(docSnap => bills.push(docSnap.data()));
            db.billboards = bills;
          } else {
            await uploadCollection("billboards", db.billboards);
          }
        } catch (e) {
          console.error("Error syncing billboards from firestore:", e);
        }

        console.log("✦ Successfully integrated, synced and hydrated cloud-hosted database state with current instance.");
        saveDBLocalOnly();
      }
    }
  } catch (err) {
    console.warn("Could not synchronize with cloud Firestore completely. Standard local offline backup cache operational.", err);
  }
}

// Start async cloud sync process
initializeFirebaseAndSync();

// Save functions
function saveDBLocalOnly() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Error writing database.json", err);
  }
}

function saveDB() {
  saveDBLocalOnly();
  if (firestoreDb) {
    // Non-blocking upload to firestore
    uploadCollection("products", db.products).catch(console.error);
    uploadCollection("orders", db.orders).catch(console.error);
    uploadCollection("users", db.users).catch(console.error);
    uploadCollection("transformations", db.transformations).catch(console.error);
    uploadCollection("billboards", db.billboards).catch(console.error);
    
    // Upload sitemaps
    const sitemapsWithId = db.sitemap.map((s, idx) => ({
      ...s,
      id: s.id || `sitemap-${idx}`
    }));
    uploadCollection("sitemaps", sitemapsWithId).catch(console.error);

    // Upload categories
    (async () => {
      try {
        const { setDoc: setDocDoc, doc: docRef } = await import("firebase/firestore");
        await setDocDoc(docRef(firestoreDb, "system", "categories"), { id: "categories", categories: db.categories });
      } catch (e) {
        console.error("Error uploading system/categories to Firestore:", e);
      }
    })().catch(console.error);
  }
}
// ==========================================
// FIREBASE LIVE CLOUD SYNCHRONIZATION END
// ==========================================

// REST API Endpoints

// PRODUCTS
app.get("/api/products", (req, res) => {
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const newProd: Product = {
    id: "prod-" + Date.now(),
    name: req.body.name,
    category: req.body.category,
    price: Number(req.body.price),
    oldPrice: req.body.oldPrice ? Number(req.body.oldPrice) : undefined,
    description: req.body.description || "",
    ingredients: Array.isArray(req.body.ingredients) ? req.body.ingredients : [],
    imageEmoji: req.body.imageEmoji || "🧴",
    imageUrl: req.body.imageUrl || "",
    videoUrl: req.body.videoUrl || "",
    rating: Number(req.body.rating) || 5,
    reviewsCount: Number(req.body.reviewsCount) || 12,
    reviews: req.body.reviews || []
  };
  db.products.push(newProd);
  saveDB();
  res.status(201).json(newProd);
});

app.put("/api/products/:id", (req, res) => {
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    db.products[idx] = {
      ...db.products[idx],
      name: req.body.name,
      category: req.body.category,
      price: Number(req.body.price),
      oldPrice: req.body.oldPrice ? Number(req.body.oldPrice) : undefined,
      description: req.body.description || "",
      ingredients: req.body.ingredients || [],
      imageEmoji: req.body.imageEmoji || "🧴",
      imageUrl: req.body.imageUrl !== undefined ? req.body.imageUrl : db.products[idx].imageUrl,
      videoUrl: req.body.videoUrl !== undefined ? req.body.videoUrl : db.products[idx].videoUrl,
    };
    saveDB();
    res.json(db.products[idx]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete("/api/products/:id", (req, res) => {
  const idToDelete = req.params.id;
  db.products = db.products.filter(p => p.id !== idToDelete);
  saveDB();
  firebaseDeleteDoc("products", idToDelete).catch(console.error);
  res.json({ success: true });
});

// SUBMIT PRODUCT REVIEW ENDPOINT
app.post("/api/products/:id/reviews", (req, res) => {
  const { userName, rating, comment } = req.body;
  if (!userName || !rating || !comment) {
    return res.status(400).json({ error: "Name, rating values, and text reviews details are required." });
  }
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    const p = db.products[idx];
    if (!p.reviews) p.reviews = [];
    
    // Check if review count is a placeholder number, reset it to make user reviews realistic
    const wasInitialDraftState = p.reviews.length === 0;
    
    const newRev = {
      id: "rev-" + Date.now(),
      productId: p.id,
      userName,
      rating: Number(rating),
      comment,
      date: "2026-06-06",
      verifiedPurchase: true
    };
    
    p.reviews.unshift(newRev);
    
    // Dynamic accurate recalculation
    const totalStars = p.reviews.reduce((acc, r) => acc + r.rating, 0);
    p.rating = Number((totalStars / p.reviews.length).toFixed(1));
    p.reviewsCount = p.reviews.length;
    
    saveDB();
    res.status(201).json({ success: true, product: p, review: newRev });
  } else {
    res.status(404).json({ error: "Formulation not found to apply client reviews." });
  }
});

// BILLBOARDS APIS
app.get("/api/billboards", (req, res) => {
  res.json(db.billboards || []);
});

app.post("/api/billboards", (req, res) => {
  const { title, subtitle, discountBadge, imageUrl, couponCode } = req.body;
  if (!title || !subtitle) {
    return res.status(400).json({ error: "Title and subtitle are required." });
  }
  const newBillboard = {
    id: "bill-" + Date.now(),
    title,
    subtitle,
    discountBadge: discountBadge || "",
    imageUrl: imageUrl || "",
    couponCode: couponCode || "",
    isActive: true
  };
  if (!db.billboards) db.billboards = [];
  db.billboards.push(newBillboard);
  saveDB();
  res.status(201).json(newBillboard);
});

app.delete("/api/billboards/:id", (req, res) => {
  const idToDelete = req.params.id;
  if (!db.billboards) db.billboards = [];
  const idx = db.billboards.findIndex(b => b.id === idToDelete);
  if (idx !== -1) {
    db.billboards.splice(idx, 1);
    firebaseDeleteDoc("billboards", idToDelete).catch(console.error);
    saveDB();
    res.json({ success: true, message: "Campaign poster deleted." });
  } else {
    res.status(404).json({ error: "Poster campaign not found." });
  }
});

// TRANSFORMATIONS APIS
app.get("/api/transformations", (req, res) => {
  res.json(db.transformations || []);
});

app.post("/api/transformations", (req, res) => {
  const newTrans: BeforeAfterTransformation = {
    id: "trans-" + Date.now(),
    beforeImage: req.body.beforeImage || "",
    afterImage: req.body.afterImage || "",
    notes: req.body.notes || "",
    userName: req.body.userName || "Verified User",
    date: new Date().toISOString().split("T")[0]
  };
  if (!db.transformations) db.transformations = [];
  db.transformations.push(newTrans);
  saveDB();
  res.status(201).json(newTrans);
});

app.delete("/api/transformations/:id", (req, res) => {
  const idToDelete = req.params.id;
  db.transformations = (db.transformations || []).filter(t => t.id !== idToDelete);
  saveDB();
  firebaseDeleteDoc("transformations", idToDelete).catch(console.error);
  res.json({ success: true });
});

// SITEMAP APIS
app.get("/api/sitemap", (req, res) => {
  res.json(db.sitemap || []);
});

app.post("/api/sitemap", (req, res) => {
  db.sitemap = req.body.sitemap || [];
  saveDB();
  res.json({ success: true, sitemap: db.sitemap });
});


// ORDERS
app.get("/api/orders", (req, res) => {
  res.json(db.orders);
});

app.post("/api/orders", (req, res) => {
  const orderNum = "AW-" + (1000 + db.orders.length + 1) + "-" + Math.floor(100 + Math.random() * 900);
  
  // Format simulated automated email template beautifully!
  const itemsText = req.body.items.map((item: any) => 
    `• ${item.productName} (Qty: ${item.quantity}) — Rs ${item.price} each = Rs ${item.price * item.quantity}`
  ).join("<br/>");

  const subTotal = req.body.items.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0);
  const deliveryCharges = subTotal >= 2000 ? 0 : 200;
  const grandTotal = subTotal + deliveryCharges;

  const receiptHtml = `
    <div style="font-family: 'Playfair Display', 'Inter', sans-serif; background-color: #FAF9F6; color: #111111; padding: 40px; border: 1px solid #BF9B30; max-width: 600px; margin: auto; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
       <div style="text-align: center; border-bottom: 2px solid #BF9B30; padding-bottom: 20px; margin-bottom: 25px;">
        <h1 style="color: #BF9B30; font-size: 28px; letter-spacing: 4px; margin: 0; text-transform: uppercase;">AWiRA</h1>
        <p style="font-size: 11px; color: #777777; letter-spacing: 2px; margin: 5px 0 0 0; text-transform: uppercase;">Science of Beauty, Art of Confidence</p>
      </div>
      
      <p style="font-size: 15px; font-weight: 500; margin-bottom: 10px;">Dear ${req.body.customerName},</p>
      <p style="font-size: 14px; line-height: 1.6; color: #444444; margin-bottom: 20px;">
        Thank you for placing your order with <strong>AWiRA Cosmetics</strong>. We are delighted to assist you on your wellness and skin glow journey! Your premium order has been recorded with details below:
      </p>

      <div style="background-color: #FFFFFF; border: 1px solid #EBEAE5; padding: 20px; border-radius: 4px; margin-bottom: 25px;">
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Order Number:</strong> ${orderNum}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Date:</strong> 6 June 2026</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Delivery Address:</strong> ${req.body.address}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Nearby Landmark:</strong> ${req.body.nearbyPlace || "N/A"}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>City:</strong> ${req.body.city || "N/A"}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Postal Code:</strong> ${req.body.postalCode || "N/A"}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Contact Phone:</strong> ${req.body.phone}</p>
        <p style="margin: 0 0 8px 0; font-size: 13px;"><strong>Email:</strong> ${req.body.email}</p>
      </div>

      <h3 style="font-size: 14px; border-bottom: 1px solid #EBEAE5; padding-bottom: 8px; color: #BF9B30; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">Ordered Products</h3>
      <div style="font-size: 13.5px; line-height: 1.8; color: #333333; margin-bottom: 20px;">
        ${itemsText}
      </div>

      <div style="border-top: 1px solid #EBEAE5; padding-top: 12px; margin-top: 15px; font-size: 13.5px; line-height: 1.6; color: #555555;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>Items Subtotal:</span>
          <span>Rs ${subTotal}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>Delivery Charges:</span>
          <span>${deliveryCharges === 0 ? "FREE" : "Rs " + deliveryCharges}</span>
        </div>
      </div>

      <div style="border-top: 1px dashed #BF9B30; padding-top: 15px; margin-top: 10px; display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; color: #BF9B30;">
        <span>Grand Total Payable:</span>
        <span>Rs ${grandTotal}</span>
      </div>

      <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #EBEAE5; padding-top: 20px;">
        <p style="margin: 0 0 5px 0;">Our helpline/WhatsApp is always active for you: <strong>03704613242</strong></p>
        <p style="margin: 0;">Email: <strong>awaisaslam2583@gmail.com</strong></p>
        <p style="margin-top: 15px; font-style: italic; color: #BF9B30;">Thank you for trusting AWiRA — Crafted on June 6, 2026</p>
      </div>
    </div>
  `;

  const newOrder: Order = {
    id: "order-" + Date.now(),
    orderNumber: orderNum,
    date: "2026-06-06", // Fixed date as requested: 6 June 2026
    status: "Pending",
    customerName: req.body.customerName,
    email: req.body.email,
    phone: req.body.phone,
    address: req.body.address,
    nearbyPlace: req.body.nearbyPlace || "",
    city: req.body.city || "",
    postalCode: req.body.postalCode || "",
    items: req.body.items,
    deliveryCharges: deliveryCharges,
    totalAmount: grandTotal,
    autoEmailContent: receiptHtml
  };

  db.orders.push(newOrder);
  saveDB();
  res.status(201).json(newOrder);
});

app.put("/api/orders/:id", (req, res) => {
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx !== -1) {
    db.orders[idx] = {
      ...db.orders[idx],
      status: req.body.status || db.orders[idx].status,
      customerName: req.body.customerName || db.orders[idx].customerName,
      email: req.body.email || db.orders[idx].email,
      phone: req.body.phone || db.orders[idx].phone,
      address: req.body.address || db.orders[idx].address,
      postalCode: req.body.postalCode !== undefined ? req.body.postalCode : db.orders[idx].postalCode,
    };
    saveDB();
    res.json(db.orders[idx]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

app.delete("/api/orders/:id", (req, res) => {
  const idToDelete = req.params.id;
  db.orders = db.orders.filter(o => o.id !== idToDelete);
  saveDB();
  firebaseDeleteDoc("orders", idToDelete).catch(console.error);
  res.json({ success: true });
});


// USERS
app.get("/api/users", (req, res) => {
  // Strip passwords for safety
  const safeUsers = db.users.map(u => ({ id: u.id, username: u.username, type: u.type }));
  res.json(safeUsers);
});

// Create a new user with password
app.post("/api/users", (req, res) => {
  const { username, password, type } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }
  // Check if exists
  const exists = db.users.some(u => u.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "User already exists" });
  }

  const newUser: User = {
    id: "user-" + Date.now(),
    username,
    password,
    type: type || "staff"
  };
  db.users.push(newUser);
  saveDB();
  res.status(201).json({ id: newUser.id, username: newUser.username, type: newUser.type });
});

app.put("/api/users/:id", (req, res) => {
  const idx = db.users.findIndex(u => u.id === req.params.id);
  if (idx !== -1) {
    if (req.body.username) db.users[idx].username = req.body.username;
    if (req.body.password) db.users[idx].password = req.body.password;
    if (req.body.type) db.users[idx].type = req.body.type;
    saveDB();
    res.json({ id: db.users[idx].id, username: db.users[idx].username, type: db.users[idx].type });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.delete("/api/users/:id", (req, res) => {
  // Prevent deleting the main admin
  const idToDelete = req.params.id;
  const userToDelete = db.users.find(u => u.id === idToDelete);
  if (userToDelete && (userToDelete.username === "admin" || userToDelete.username === "awira admin")) {
    return res.status(400).json({ error: "Cannot delete master admin" });
  }

  db.users = db.users.filter(u => u.id !== idToDelete);
  saveDB();
  firebaseDeleteDoc("users", idToDelete).catch(console.error);
  res.json({ success: true });
});

// CATEGORIES MANAGEMENT
app.get("/api/categories", (req, res) => {
  if (!db.categories) {
    db.categories = ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"];
    saveDB();
  }
  res.json(db.categories);
});

app.post("/api/categories", (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "Category name is required." });
  }
  const trimmed = name.trim();
  if (!trimmed) {
    return res.status(400).json({ error: "Category name cannot be empty." });
  }
  if (!db.categories) {
    db.categories = ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"];
  }
  if (db.categories.map(c => c.toLowerCase()).includes(trimmed.toLowerCase())) {
    return res.status(400).json({ error: "Category name already exists." });
  }
  db.categories.push(trimmed);
  saveDB();
  res.status(201).json({ success: true, categories: db.categories });
});

app.put("/api/categories", (req, res) => {
  const { oldName, newName } = req.body;
  if (!oldName || !newName) {
    return res.status(400).json({ error: "Both oldName and newName are required." });
  }
  const trimmedOld = oldName.trim();
  const trimmedNew = newName.trim();
  if (!trimmedNew) {
    return res.status(400).json({ error: "New name cannot be empty." });
  }
  if (!db.categories) {
    db.categories = ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"];
  }
  const idx = db.categories.findIndex(c => c.toLowerCase() === trimmedOld.toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ error: "Source category not found." });
  }
  if (db.categories.some((c, j) => j !== idx && c.toLowerCase() === trimmedNew.toLowerCase())) {
    return res.status(400).json({ error: "Target category name already exists." });
  }
  
  // Update categories array
  db.categories[idx] = trimmedNew;
  
  // Cascading update to rename category references on existing catalog products
  db.products = db.products.map(p => {
    if (p.category.toLowerCase() === trimmedOld.toLowerCase()) {
      return { ...p, category: trimmedNew };
    }
    return p;
  });
  
  saveDB();
  res.json({ success: true, categories: db.categories });
});

app.delete("/api/categories", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Category name to delete is required." });
  }
  const trimmed = name.trim();
  if (!db.categories) {
    db.categories = ["Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"];
  }
  
  const filtered = db.categories.filter(c => c.toLowerCase() !== trimmed.toLowerCase());
  if (filtered.length === db.categories.length) {
    return res.status(404).json({ error: "Category not found." });
  }
  
  db.categories = filtered;
  
  // Reset products assigned to the deleted category to "Uncategorized" safely
  db.products = db.products.map(p => {
    if (p.category.toLowerCase() === trimmed.toLowerCase()) {
      return { ...p, category: "Uncategorized" };
    }
    return p;
  });
  
  // Automatically inject Uncategorized as a fallback category option if necessary
  if (!db.categories.map(c => c.toLowerCase()).includes("uncategorized")) {
    db.categories.push("Uncategorized");
  }
  
  saveDB();
  res.json({ success: true, categories: db.categories });
});


// AUTH LOGIN
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.users.find(u => u.username === username && u.password === password);
  if (user) {
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        type: user.type
      }
    });
  } else {
    res.status(401).json({ success: false, error: "Incorrect username or password" });
  }
});


// Static asset serving and Vite Dev server handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AWiRA Centralized Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
