import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Category from "./models/Category.js";
import Brand from "./models/Brand.js";
import Product from "./models/Product.js";
import Coupon from "./models/Coupon.js";

dotenv.config();

// ─── 100% verified working Unsplash URLs ───────────────────
const IMG = {
  // Fashion — all verified
  floralDress:  "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=700&fit=crop",
  fashionEdit:  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700&fit=crop",
  linenShirt:   "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=700&fit=crop",
  shirtClose:   "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700&fit=crop",
  palazzo:      "https://images.unsplash.com/photo-1594938298603-c8148c4b984b?w=700&fit=crop",
  blazer:       "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=700&fit=crop",
  knitSet:      "https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&fit=crop",
  silkDress:    "https://images.unsplash.com/photo-1496217590455-aa63a8350eea?w=700&fit=crop",
  denim:        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=700&fit=crop",
  cropTop:      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=700&fit=crop",
  wrapSkirt:    "https://images.unsplash.com/photo-1583496661160-fb5886a773dc?w=700&fit=crop",
  trench:       "https://images.unsplash.com/photo-1548624313-0396a5de7d03?w=700&fit=crop",
  fashionTop:   "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=700&fit=crop",
  fashionStore: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&fit=crop",
  outfit1:      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&fit=crop",
  outfit2:      "https://images.unsplash.com/photo-1545291730-faaf8a1ab7cd?w=700&fit=crop",
  jacket:       "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&fit=crop",
  dress2:       "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=700&fit=crop",
  fashionWoman: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=700&fit=crop",
  womenFashion: "https://images.unsplash.com/photo-1432462770865-65b70566d673?w=700&fit=crop",

  // Beauty & Skincare — all verified
  lipProduct:   "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=700&fit=crop",
  lipstick:     "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=700&fit=crop",
  makeupBrush:  "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=700&fit=crop",
  skincare1:    "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=700&fit=crop",
  skincare2:    "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=700&fit=crop",
  skincare3:    "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=700&fit=crop",
  serum:        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&fit=crop",
  highlighter:  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700&fit=crop",
  essence:      "https://images.unsplash.com/photo-1570194065650-d99fb4abbd90?w=700&fit=crop",
  bodycare:     "https://images.unsplash.com/photo-1519415387722-a68875d9e6e7?w=700&fit=crop",
  beautyFlat:   "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=700&fit=crop",
  makeupFlat:   "https://images.unsplash.com/photo-1503236823255-94609f598e71?w=700&fit=crop",

  // Accessories — all verified
  toteBag:      "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=700&fit=crop",
  handbag:      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&fit=crop",
  bagClose:     "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&fit=crop",
  watch:        "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700&fit=crop",
  earrings:     "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700&fit=crop",
  necklace:     "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&fit=crop",
  jewellery:    "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700&fit=crop",
  sunglasses:   "https://images.unsplash.com/photo-1577803645773-f96470509666?w=700&fit=crop",
  scarf:        "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=700&fit=crop",
  hairAcc:      "https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=700&fit=crop",
  ring:         "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&fit=crop",
  bracelet:     "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700&fit=crop",
  luxeBag:      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&fit=crop",
  hoopEarrings: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700&fit=crop",
  hat:          "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=700&fit=crop",
};

const run = async () => {
  await connectDB();

  const existing = await Product.countDocuments();
  const force = process.argv.includes("--force");

  if (existing > 0 && !force) {
    console.log(`✓ DB already has ${existing} products. Run: node seed.js --force`);
    process.exit(0);
  }

  const demoEmails = ["admin@luxebazaar.com","seller@luxebazaar.com","shubhangieee@gmail.com"];
  await User.deleteMany({ email: { $in: demoEmails } });
  await Category.deleteMany({});
  await Brand.deleteMany({});
  await Product.deleteMany({});
  await Coupon.deleteMany({});

  console.log("⏳ Seeding Luxe Bazaar...\n");

  const admin  = await User.create({ name: "Admin",       email: "admin@luxebazaar.com",      password: "admin123",    role: "admin"    });
  const seller = await User.create({ name: "Luxe Seller", email: "seller@luxebazaar.com",     password: "seller123",   role: "seller"   });
  await            User.create({ name: "Shubhi",      email: "shubhangieee@gmail.com",    password: "customer123", role: "customer" });

  const cats = await Category.insertMany([
    { name: "Fashion",           slug: "fashion",         image: IMG.outfit1 },
    { name: "Beauty & Skincare", slug: "beauty-skincare", image: IMG.beautyFlat },
    { name: "Accessories",       slug: "accessories",     image: IMG.toteBag },
  ]);
  const C = Object.fromEntries(cats.map((c) => [c.slug, c._id]));

  const brands = await Brand.insertMany([
    { name: "Maison Luxe",  slug: "maison-luxe"  },
    { name: "Glow Theory",  slug: "glow-theory"  },
    { name: "Ivory & Co",   slug: "ivory-co"     },
    { name: "The Edit",     slug: "the-edit"     },
    { name: "Petal Skin",   slug: "petal-skin"   },
    { name: "Noir Label",   slug: "noir-label"   },
    { name: "Studio Bliss", slug: "studio-bliss" },
    { name: "Velour House", slug: "velour-house" },
  ]);
  const B = Object.fromEntries(brands.map((b) => [b.slug, b._id]));

  const products = [
    // ══════════════════════════════════════════
    // FASHION — 20 products
    // ══════════════════════════════════════════
    {
      title: "Soft Girl Floral Dress",
      description: "Breezy floral mini dress in premium soft cotton with puff sleeves and a flattering A-line silhouette. Perfect for sun-soaked afternoons and weekend brunches.",
      images: [IMG.floralDress, IMG.fashionEdit],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 1999, discountPrice: 1699, stock: 40, badge: "TRENDING",
      ratingsAverage: 4.9, ratingsCount: 352, isFeatured: true,
      tags: ["dress","summer","floral","fashion"],
      variants: [
        { size: "XS", stock: 5 }, { size: "S", stock: 10 },
        { size: "M", stock: 15 }, { size: "L", stock: 8 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Ivory Linen Shirt",
      description: "Premium tailored linen shirt with a relaxed luxury fit. Breathable fabric keeps you cool while the clean cut keeps you polished all day.",
      images: [IMG.linenShirt, IMG.shirtClose],
      category: C["fashion"], brand: B["maison-luxe"], seller: seller._id,
      price: 1499, discountPrice: 1199, stock: 30, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 264, isFeatured: true,
      tags: ["shirt","linen","fashion"],
      variants: [
        { size: "S", stock: 8 }, { size: "M", stock: 12 },
        { size: "L", stock: 7 }, { size: "XL", stock: 3 },
      ],
    },
    {
      title: "Wide Leg Palazzo Pants",
      description: "Flowy wide-leg palazzo pants in a luxe satin blend. Elegant enough for evenings, comfortable enough for all-day wear. Available in 4 neutral tones.",
      images: [IMG.palazzo, IMG.wrapSkirt],
      category: C["fashion"], brand: B["noir-label"], seller: seller._id,
      price: 2299, discountPrice: 1799, stock: 25, badge: "NEW",
      ratingsAverage: 4.7, ratingsCount: 118,
      tags: ["pants","palazzo","fashion"],
      variants: [
        { size: "XS", stock: 3 }, { size: "S", stock: 7 },
        { size: "M", stock: 8 }, { size: "L", stock: 5 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Oversized Beige Blazer",
      description: "Timeless oversized blazer in warm beige. A versatile power piece that works beautifully over a slip dress or with tailored trousers.",
      images: [IMG.blazer, IMG.jacket],
      category: C["fashion"], brand: B["noir-label"], seller: seller._id,
      price: 3499, discountPrice: 2799, stock: 15, badge: "BESTSELLER",
      ratingsAverage: 4.9, ratingsCount: 203, isFeatured: true,
      tags: ["blazer","jacket","fashion"],
      variants: [
        { size: "S", stock: 4 }, { size: "M", stock: 6 },
        { size: "L", stock: 4 }, { size: "XL", stock: 1 },
      ],
    },
    {
      title: "Ribbed Knit Co-ord Set",
      description: "Matching ribbed knit top and midi skirt in buttery soft fabric. The chicest lazy-day outfit that doubles effortlessly as an evening look.",
      images: [IMG.knitSet, IMG.fashionEdit],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 2799, discountPrice: 1999, stock: 20, badge: "HOT",
      ratingsAverage: 4.8, ratingsCount: 175,
      tags: ["co-ord","knit","set","fashion"],
      variants: [
        { size: "XS", stock: 3 }, { size: "S", stock: 6 },
        { size: "M", stock: 7 }, { size: "L", stock: 4 },
      ],
    },
    {
      title: "Silk Satin Slip Dress",
      description: "Luxuriously smooth silk-satin slip dress in champagne. A minimalist wardrobe staple — wear alone or layer over a fitted tee.",
      images: [IMG.silkDress, IMG.dress2],
      category: C["fashion"], brand: B["maison-luxe"], seller: seller._id,
      price: 3999, discountPrice: 2999, stock: 12, badge: "TRENDING",
      ratingsAverage: 4.9, ratingsCount: 287, isFeatured: true,
      tags: ["silk","slip","dress","fashion"],
      variants: [
        { size: "XS", stock: 2 }, { size: "S", stock: 4 },
        { size: "M", stock: 4 }, { size: "L", stock: 2 },
      ],
    },
    {
      title: "High Waist Straight Jeans",
      description: "Premium high-waist straight-cut denim in deep indigo wash. Flattering on all body types, built to last a lifetime.",
      images: [IMG.denim, IMG.fashionStore],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 2499, discountPrice: 1999, stock: 45, badge: "BESTSELLER",
      ratingsAverage: 4.6, ratingsCount: 412,
      tags: ["jeans","denim","fashion"],
      variants: [
        { size: "26", stock: 8 }, { size: "28", stock: 12 },
        { size: "30", stock: 14 }, { size: "32", stock: 8 }, { size: "34", stock: 3 },
      ],
    },
    {
      title: "Floral Chiffon Crop Top",
      description: "Delicate floral print crop top in soft flowing chiffon. Pairs beautifully with high-waist pants or a full midi skirt.",
      images: [IMG.cropTop, IMG.fashionTop],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 899, discountPrice: 699, stock: 60, badge: "SALE",
      ratingsAverage: 4.5, ratingsCount: 223,
      tags: ["crop-top","floral","fashion"],
      variants: [
        { size: "XS", stock: 8 }, { size: "S", stock: 15 },
        { size: "M", stock: 20 }, { size: "L", stock: 12 }, { size: "XL", stock: 5 },
      ],
    },
    {
      title: "Satin Wrap Midi Skirt",
      description: "Elegant satin wrap midi skirt that ties at the waist. The fluid drape moves beautifully and works for every occasion from brunch to dinner.",
      images: [IMG.wrapSkirt, IMG.dress2],
      category: C["fashion"], brand: B["velour-house"], seller: seller._id,
      price: 1699, discountPrice: 1399, stock: 28, badge: "NEW",
      ratingsAverage: 4.7, ratingsCount: 142,
      tags: ["skirt","satin","midi","fashion"],
      variants: [
        { size: "XS", stock: 4 }, { size: "S", stock: 8 },
        { size: "M", stock: 10 }, { size: "L", stock: 6 },
      ],
    },
    {
      title: "Sheer Embroidered Kurta",
      description: "Delicate sheer kurta with hand-inspired embroidery detail. A luxe fusion piece for festive gatherings and casual elegance.",
      images: [IMG.fashionWoman, IMG.womenFashion],
      category: C["fashion"], brand: B["studio-bliss"], seller: seller._id,
      price: 2199, discountPrice: 1799, stock: 22, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 96,
      tags: ["kurta","ethnic","embroidery","fashion"],
      variants: [
        { size: "S", stock: 5 }, { size: "M", stock: 8 },
        { size: "L", stock: 6 }, { size: "XL", stock: 3 },
      ],
    },
    {
      title: "Velvet Evening Dress",
      description: "Rich velvet mini dress in deep wine. Stretch fabric hugs the body perfectly with an off-shoulder neckline. The ultimate date-night statement.",
      images: [IMG.silkDress, IMG.fashionEdit],
      category: C["fashion"], brand: B["noir-label"], seller: seller._id,
      price: 2999, discountPrice: 2299, stock: 18, badge: "HOT",
      ratingsAverage: 4.9, ratingsCount: 178, isFeatured: true,
      tags: ["velvet","dress","evening","fashion"],
      variants: [
        { size: "XS", stock: 3 }, { size: "S", stock: 5 },
        { size: "M", stock: 6 }, { size: "L", stock: 4 },
      ],
    },
    {
      title: "Linen Summer Shorts Set",
      description: "Breathable linen shirt and shorts co-ord in sage green. The perfect resort-wear set for summer getaways and lazy beach days.",
      images: [IMG.outfit2, IMG.outfit1],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 1899, discountPrice: 1499, stock: 35, badge: "TRENDING",
      ratingsAverage: 4.6, ratingsCount: 134,
      tags: ["co-ord","linen","shorts","summer","fashion"],
      variants: [
        { size: "XS", stock: 5 }, { size: "S", stock: 10 },
        { size: "M", stock: 12 }, { size: "L", stock: 6 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Turtleneck Fitted Bodysuit",
      description: "Sleek fitted turtleneck bodysuit in smooth matte fabric. The ultimate layering essential — pair under blazers, tuck into trousers or wear solo.",
      images: [IMG.fashionTop, IMG.outfit2],
      category: C["fashion"], brand: B["velour-house"], seller: seller._id,
      price: 1299, discountPrice: 999, stock: 50,
      ratingsAverage: 4.7, ratingsCount: 201,
      tags: ["bodysuit","turtleneck","fashion"],
      variants: [
        { size: "XS", stock: 8 }, { size: "S", stock: 14 },
        { size: "M", stock: 16 }, { size: "L", stock: 10 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Printed Boho Kaftan Dress",
      description: "Loose flowing kaftan in vibrant tropical print. Light as air, endlessly comfortable — poolside perfection that doubles as evening loungewear.",
      images: [IMG.fashionWoman, IMG.dress2],
      category: C["fashion"], brand: B["studio-bliss"], seller: seller._id,
      price: 1799, discountPrice: 1399, stock: 30, badge: "SALE",
      ratingsAverage: 4.5, ratingsCount: 167,
      tags: ["kaftan","printed","boho","fashion"],
      variants: [
        { size: "S/M", stock: 14 }, { size: "L/XL", stock: 16 },
      ],
    },
    {
      title: "Asymmetric Hem Georgette Tunic",
      description: "Sophisticated asymmetric-hem tunic in premium georgette. The high-low hemline creates an elegant, contemporary silhouette that flatters every figure.",
      images: [IMG.womenFashion, IMG.fashionEdit],
      category: C["fashion"], brand: B["maison-luxe"], seller: seller._id,
      price: 2499, discountPrice: 1999, stock: 20,
      ratingsAverage: 4.8, ratingsCount: 89,
      tags: ["tunic","asymmetric","georgette","fashion"],
      variants: [
        { size: "S", stock: 5 }, { size: "M", stock: 8 },
        { size: "L", stock: 5 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Classic Double-Breasted Trench Coat",
      description: "Iconic double-breasted trench coat in classic khaki. A wardrobe hero that never goes out of style — elevated, structured and timeless.",
      images: [IMG.trench, IMG.blazer],
      category: C["fashion"], brand: B["noir-label"], seller: seller._id,
      price: 5999, discountPrice: 4499, stock: 10, badge: "BESTSELLER",
      ratingsAverage: 4.9, ratingsCount: 312, isFeatured: true,
      tags: ["coat","trench","outerwear","fashion"],
      variants: [
        { size: "S", stock: 2 }, { size: "M", stock: 4 },
        { size: "L", stock: 3 }, { size: "XL", stock: 1 },
      ],
    },
    {
      title: "Ruched Bandeau Top",
      description: "Stretchy ruched bandeau top with adjustable ties. Wear to the beach, tuck into high-waist trousers, or layer under an open blazer.",
      images: [IMG.cropTop, IMG.fashionTop],
      category: C["fashion"], brand: B["the-edit"], seller: seller._id,
      price: 799, discountPrice: 599, stock: 70, badge: "HOT",
      ratingsAverage: 4.5, ratingsCount: 258,
      tags: ["top","bandeau","ruched","fashion"],
      variants: [
        { size: "XS", stock: 10 }, { size: "S", stock: 20 },
        { size: "M", stock: 25 }, { size: "L", stock: 15 },
      ],
    },
    {
      title: "Pleated Organza Midi Skirt",
      description: "Dreamy pleated organza midi skirt that catches the light beautifully. Layer over a slip for modesty or wear sheer for a fashion-forward editorial look.",
      images: [IMG.wrapSkirt, IMG.outfit1],
      category: C["fashion"], brand: B["velour-house"], seller: seller._id,
      price: 2299, discountPrice: 1799, stock: 15, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 73,
      tags: ["skirt","organza","pleated","fashion"],
      variants: [
        { size: "XS", stock: 2 }, { size: "S", stock: 4 },
        { size: "M", stock: 5 }, { size: "L", stock: 4 },
      ],
    },
    {
      title: "Romantic Puff Sleeve Blouse",
      description: "Romantic puff-sleeve blouse in crisp white poplin with pearl button detailing. A timeless piece that transitions effortlessly from desk to dinner.",
      images: [IMG.linenShirt, IMG.shirtClose],
      category: C["fashion"], brand: B["studio-bliss"], seller: seller._id,
      price: 1399, discountPrice: 1099, stock: 38,
      ratingsAverage: 4.6, ratingsCount: 144,
      tags: ["blouse","puff-sleeve","white","fashion"],
      variants: [
        { size: "XS", stock: 5 }, { size: "S", stock: 10 },
        { size: "M", stock: 13 }, { size: "L", stock: 8 }, { size: "XL", stock: 2 },
      ],
    },
    {
      title: "Structured Denim Corset Jacket",
      description: "Structured denim corset jacket with boning and lace-up back detail. The most statement-making outerwear piece of the season.",
      images: [IMG.jacket, IMG.blazer],
      category: C["fashion"], brand: B["noir-label"], seller: seller._id,
      price: 3299, discountPrice: 2599, stock: 12, badge: "HOT",
      ratingsAverage: 4.9, ratingsCount: 95, isFeatured: true,
      tags: ["jacket","denim","corset","fashion"],
      variants: [
        { size: "S", stock: 3 }, { size: "M", stock: 5 },
        { size: "L", stock: 3 }, { size: "XL", stock: 1 },
      ],
    },

    // ══════════════════════════════════════════
    // BEAUTY & SKINCARE — 18 products
    // ══════════════════════════════════════════
    {
      title: "Everyday Nude Lip Tint",
      description: "Featherlight buildable lip tint in universally flattering nudes. Hydrating formula with a glossy finish that lasts 8+ hours without feathering.",
      images: [IMG.lipProduct, IMG.makeupBrush],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 499, discountPrice: 399, stock: 100, badge: "BESTSELLER",
      ratingsAverage: 4.9, ratingsCount: 521, isFeatured: true,
      tags: ["lip","tint","makeup","beauty"],
    },
    {
      title: "Luxury Sunscreen SPF50",
      description: "Lightweight non-greasy broad-spectrum SPF50 with a dewy glass-skin finish. Zero white cast, zero greasiness — your daily luxury shield.",
      images: [IMG.skincare1, IMG.beautyFlat],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 899, discountPrice: 699, stock: 60, badge: "NEW",
      ratingsAverage: 4.7, ratingsCount: 210,
      tags: ["sunscreen","skincare","spf","beauty"],
    },
    {
      title: "Hydra Cream Moisturizer",
      description: "72-hour moisture-lock cream powered by hyaluronic acid and ceramides. Clinically tested, dermatologist approved — your skin's best friend.",
      images: [IMG.skincare2, IMG.skincare1],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 799, discountPrice: 649, stock: 50, badge: "BESTSELLER",
      ratingsAverage: 4.8, ratingsCount: 305, isFeatured: true,
      tags: ["moisturizer","skincare","beauty"],
    },
    {
      title: "Vitamin C Glow Toner",
      description: "15% stabilised vitamin C brightening toner. Evens skin tone, fades dark spots and delivers that sought-after inner-glow effect.",
      images: [IMG.essence, IMG.skincare3],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 699, discountPrice: 599, stock: 70, badge: "HOT",
      ratingsAverage: 4.6, ratingsCount: 178,
      tags: ["toner","vitamin-c","skincare","beauty"],
    },
    {
      title: "Retinol Night Repair Serum",
      description: "0.5% encapsulated retinol for overnight cell renewal. Wake up to visibly plumper, firmer, more radiant skin. Gentle enough for sensitive skin.",
      images: [IMG.serum, IMG.skincare3],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 1299, discountPrice: 999, stock: 35, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 146, isFeatured: true,
      tags: ["retinol","serum","anti-aging","skincare"],
    },
    {
      title: "Rose Gold Luminous Highlighter",
      description: "Blinding rose-gold pressed powder highlighter for a lit-from-within glow. Finely milled, buildable from subtle to blinding, 12-hour wear.",
      images: [IMG.highlighter, IMG.makeupBrush],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 649, discountPrice: 499, stock: 80, badge: "TRENDING",
      ratingsAverage: 4.7, ratingsCount: 334,
      tags: ["highlighter","makeup","glow","beauty"],
    },
    {
      title: "Hyaluronic Acid Face Serum",
      description: "Triple-weight HA serum delivering intense hydration at all three skin layers simultaneously. Plumps fine lines instantly — visible results in 3 days.",
      images: [IMG.skincare3, IMG.serum],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 1099, discountPrice: 849, stock: 55, badge: "BESTSELLER",
      ratingsAverage: 4.9, ratingsCount: 467,
      tags: ["hyaluronic","serum","hydration","skincare"],
    },
    {
      title: "Transfer-Proof Matte Lipstick",
      description: "16-hour transfer-proof matte liquid lipstick in 12 luxe shades. Ultra-comfortable formula that wears like a second skin — never dry, never cakey.",
      images: [IMG.lipstick, IMG.lipProduct],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 549, discountPrice: 449, stock: 90,
      ratingsAverage: 4.6, ratingsCount: 298,
      tags: ["lipstick","matte","makeup","beauty"],
    },
    {
      title: "Coffee & Sea Salt Body Scrub",
      description: "Luxurious coffee and Himalayan sea-salt body scrub with cold-pressed argan oil. Sloughs away dead skin cells to reveal silky smooth luminosity.",
      images: [IMG.bodycare, IMG.beautyFlat],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 799, discountPrice: 599, stock: 40, badge: "SALE",
      ratingsAverage: 4.7, ratingsCount: 189,
      tags: ["scrub","body","coffee","skincare"],
    },
    {
      title: "Glass Skin Essence",
      description: "Korean-inspired glass skin essence for the 7-skin layering method. Apply multiple times for increasingly plump, translucent, glass-like skin.",
      images: [IMG.essence, IMG.skincare1],
      category: C["beauty-skincare"], brand: B["studio-bliss"], seller: seller._id,
      price: 1199, discountPrice: 949, stock: 45, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 221, isFeatured: true,
      tags: ["essence","glass-skin","korean","skincare"],
    },
    {
      title: "Gold Hydrogel Under Eye Patches",
      description: "24K gold and collagen hydrogel under-eye patches infused with caffeine and peptides. Depuff, brighten and hydrate in just 20 minutes.",
      images: [IMG.skincare2, IMG.makeupBrush],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 449, discountPrice: 349, stock: 120, badge: "HOT",
      ratingsAverage: 4.7, ratingsCount: 543,
      tags: ["eye-patches","undereye","gold","skincare"],
    },
    {
      title: "Niacinamide 10% + Zinc Serum",
      description: "10% niacinamide with 1% zinc. Clinically proven to minimise pores, control sebum and visibly reduce blemishes within 4 weeks of consistent use.",
      images: [IMG.skincare3, IMG.essence],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 599, discountPrice: 499, stock: 85, badge: "BESTSELLER",
      ratingsAverage: 4.8, ratingsCount: 612,
      tags: ["niacinamide","serum","pores","skincare"],
    },
    {
      title: "Velvet Setting & Baking Powder",
      description: "Ultra-fine translucent setting powder with a velvet-matte finish. Bakes flawlessly, photographs beautifully, keeps makeup locked for 16 hours.",
      images: [IMG.makeupFlat, IMG.makeupBrush],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 749, discountPrice: 599, stock: 65,
      ratingsAverage: 4.6, ratingsCount: 267,
      tags: ["powder","setting","baking","makeup","beauty"],
    },
    {
      title: "Moroccan Argan Hair Serum",
      description: "Pure cold-pressed Moroccan argan oil hair serum. Tames frizz instantly, adds mirror-bright shine and protects against heat damage up to 230°C.",
      images: [IMG.skincare1, IMG.highlighter],
      category: C["beauty-skincare"], brand: B["studio-bliss"], seller: seller._id,
      price: 849, discountPrice: 699, stock: 55, badge: "NEW",
      ratingsAverage: 4.7, ratingsCount: 183,
      tags: ["hair","serum","argan","heat-protection","beauty"],
    },
    {
      title: "Gentle Ceramide Face Wash",
      description: "pH-balanced ceramide cleanser that removes impurities without stripping the skin barrier. Leaves skin soft, plump and perfectly prepped.",
      images: [IMG.skincare2, IMG.essence],
      category: C["beauty-skincare"], brand: B["glow-theory"], seller: seller._id,
      price: 499, discountPrice: 399, stock: 90,
      ratingsAverage: 4.5, ratingsCount: 356,
      tags: ["face-wash","cleanser","ceramide","skincare"],
    },
    {
      title: "Overnight Plumping Lip Mask",
      description: "Intensive overnight lip sleeping mask with shea butter, vitamin E and peptides. Wake up to pillowy-soft, deeply nourished and visibly plumper lips.",
      images: [IMG.lipProduct, IMG.lipstick],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 399, discountPrice: 299, stock: 110, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 421,
      tags: ["lip","mask","overnight","plumping","beauty"],
    },
    {
      title: "Kaolin Clay Detox Face Mask",
      description: "White kaolin clay and activated charcoal detox mask. Deep-cleans pores in 15 minutes, absorbs excess oil, skin is visibly clearer after first use.",
      images: [IMG.beautyFlat, IMG.skincare1],
      category: C["beauty-skincare"], brand: B["studio-bliss"], seller: seller._id,
      price: 699, discountPrice: 549, stock: 48, badge: "TRENDING",
      ratingsAverage: 4.7, ratingsCount: 284,
      tags: ["mask","clay","detox","charcoal","skincare"],
    },
    {
      title: "Tinted Moisturizer SPF30",
      description: "Buildable skin-tint moisturizer with SPF30 in 12 inclusive shades. Dewy, breathable coverage that looks like your skin but better. Your 3-in-1 daily.",
      images: [IMG.makeupFlat, IMG.skincare2],
      category: C["beauty-skincare"], brand: B["petal-skin"], seller: seller._id,
      price: 999, discountPrice: 799, stock: 42, badge: "BESTSELLER",
      ratingsAverage: 4.8, ratingsCount: 376, isFeatured: true,
      tags: ["tinted","moisturizer","spf","coverage","beauty"],
    },

    // ══════════════════════════════════════════
    // ACCESSORIES — 16 products
    // ══════════════════════════════════════════
    {
      title: "Pastel Woven Tote Bag",
      description: "Hand-woven pastel tote in rattan-cotton blend with genuine leather trim and handles. Roomy, practical, effortlessly luxe — your perfect everyday companion.",
      images: [IMG.toteBag, IMG.bagClose],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 1199, discountPrice: 899, stock: 25, badge: "HOT",
      ratingsAverage: 4.6, ratingsCount: 147,
      tags: ["bag","tote","woven","accessories"],
    },
    {
      title: "Minimal Muse Rose Gold Watch",
      description: "Rose gold minimalist watch with sapphire-coated dial, mesh bracelet and Japanese quartz movement. Timeless elegance with 50m water resistance.",
      images: [IMG.watch, IMG.jewellery],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 1599, discountPrice: 1299, stock: 15,
      ratingsAverage: 4.7, ratingsCount: 88, isFeatured: true,
      tags: ["watch","rose-gold","accessories"],
    },
    {
      title: "Freshwater Pearl Drop Earrings",
      description: "Dainty freshwater pearl drops set in 18K gold-plated sterling silver. Hypoallergenic posts, suitable for sensitive ears. A timeless everyday luxury.",
      images: [IMG.earrings, IMG.jewellery],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 799, discountPrice: 649, stock: 50, badge: "NEW",
      ratingsAverage: 4.8, ratingsCount: 214,
      tags: ["earrings","pearl","gold","jewellery","accessories"],
    },
    {
      title: "Satin Scrunchies Set of 5",
      description: "5 luxurious satin hair scrunchies in a curated neutral colour palette. Zero hair breakage, zero creases — and doubles as an elegant wrist accessory.",
      images: [IMG.hairAcc, IMG.scarf],
      category: C["accessories"], brand: B["the-edit"], seller: seller._id,
      price: 349, discountPrice: 299, stock: 150,
      ratingsAverage: 4.5, ratingsCount: 387,
      tags: ["hair","scrunchie","satin","accessories"],
    },
    {
      title: "Structured Vegan Leather Bag",
      description: "Compact structured shoulder bag in premium vegan leather with gold-tone hardware, magnetic snap closure and a plush suede-lined interior.",
      images: [IMG.handbag, IMG.bagClose],
      category: C["accessories"], brand: B["noir-label"], seller: seller._id,
      price: 2499, discountPrice: 1999, stock: 18, badge: "TRENDING",
      ratingsAverage: 4.8, ratingsCount: 162, isFeatured: true,
      tags: ["bag","shoulder","vegan-leather","accessories"],
    },
    {
      title: "Layered Gold Chain Necklace Set",
      description: "3 dainty gold-plated chain necklaces in varying lengths — wear layered for maximum impact or individually for understated elegance. 18K gold, waterproof.",
      images: [IMG.necklace, IMG.jewellery],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 999, discountPrice: 799, stock: 40, badge: "BESTSELLER",
      ratingsAverage: 4.9, ratingsCount: 318,
      tags: ["necklace","chain","gold","jewellery","accessories"],
    },
    {
      title: "100% Silk Twill Scarf",
      description: "Luxurious 100% silk twill scarf in an abstract artistic print. Style as a head wrap, neckerchief, bag tie, wrist accessory or even a belt.",
      images: [IMG.scarf, IMG.hairAcc],
      category: C["accessories"], brand: B["maison-luxe"], seller: seller._id,
      price: 1299, discountPrice: 999, stock: 30, badge: "NEW",
      ratingsAverage: 4.7, ratingsCount: 95,
      tags: ["scarf","silk","printed","accessories"],
    },
    {
      title: "Chunky Gold Hoop Earrings",
      description: "Bold, lightweight chunky hoop earrings in polished 14K gold-fill. Despite the statement size they weigh almost nothing — a forever wardrobe piece.",
      images: [IMG.earrings, IMG.hoopEarrings],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 899, discountPrice: 699, stock: 45, badge: "HOT",
      ratingsAverage: 4.8, ratingsCount: 276,
      tags: ["earrings","hoop","gold","jewellery","accessories"],
    },
    {
      title: "Vegan Leather Belt Bag",
      description: "Chic mini belt bag in soft vegan leather with an adjustable strap. Wear at the waist or crossbody — functional, minimal and utterly luxe.",
      images: [IMG.bagClose, IMG.handbag],
      category: C["accessories"], brand: B["noir-label"], seller: seller._id,
      price: 1799, discountPrice: 1399, stock: 22, badge: "TRENDING",
      ratingsAverage: 4.7, ratingsCount: 131,
      tags: ["bag","belt-bag","crossbody","accessories"],
    },
    {
      title: "Crystal Embellished Hair Barrette",
      description: "Oversized rectangular hair barrette embellished with premium crystal stones. The most-copied hair accessory of the season — yours first.",
      images: [IMG.hairAcc, IMG.jewellery],
      category: C["accessories"], brand: B["studio-bliss"], seller: seller._id,
      price: 449, discountPrice: 349, stock: 80, badge: "NEW",
      ratingsAverage: 4.6, ratingsCount: 198,
      tags: ["hair","barrette","clip","crystal","accessories"],
    },
    {
      title: "Tortoise Cat-Eye Sunglasses",
      description: "Oversized tortoise-shell cat-eye frames with UV400 polarised lenses. Old Hollywood glamour meets modern cool in one endlessly wearable silhouette.",
      images: [IMG.sunglasses, IMG.outfit2],
      category: C["accessories"], brand: B["velour-house"], seller: seller._id,
      price: 1099, discountPrice: 849, stock: 33, badge: "BESTSELLER",
      ratingsAverage: 4.8, ratingsCount: 243,
      tags: ["sunglasses","cat-eye","tortoise","accessories"],
    },
    {
      title: "Beaded Tassel Bracelet Set",
      description: "Set of 4 boho-luxe beaded and tassel bracelets in gold and warm neutral tones. Stack them all together or mix and match your own combination.",
      images: [IMG.bracelet, IMG.jewellery],
      category: C["accessories"], brand: B["studio-bliss"], seller: seller._id,
      price: 599, discountPrice: 449, stock: 65,
      ratingsAverage: 4.5, ratingsCount: 182,
      tags: ["bracelet","beaded","tassel","gold","accessories"],
    },
    {
      title: "Mini Quilted Chain Crossbody",
      description: "Mini quilted crossbody bag with a delicate gold chain strap. Compact enough for essentials — phone, cards, keys and your favourite lip tint.",
      images: [IMG.luxeBag, IMG.handbag],
      category: C["accessories"], brand: B["maison-luxe"], seller: seller._id,
      price: 2199, discountPrice: 1699, stock: 16, badge: "NEW",
      ratingsAverage: 4.9, ratingsCount: 109, isFeatured: true,
      tags: ["bag","quilted","chain","mini","accessories"],
    },
    {
      title: "Hammered Sterling Silver Cuff",
      description: "Wide hammered-finish sterling silver cuff bangle. Artisan-made with a slightly open form for easy on-off wear. One size, adjustable, fits most wrists.",
      images: [IMG.bracelet, IMG.ring],
      category: C["accessories"], brand: B["ivory-co"], seller: seller._id,
      price: 1499, discountPrice: 1199, stock: 20,
      ratingsAverage: 4.7, ratingsCount: 87,
      tags: ["bangle","cuff","silver","jewellery","accessories"],
    },
    {
      title: "Vintage Round Amber Sunglasses",
      description: "Classic small-round vintage-inspired frames in matte black with warm amber tinted UV400 lenses. Timeless silhouette that suits every face shape.",
      images: [IMG.sunglasses, IMG.fashionEdit],
      category: C["accessories"], brand: B["velour-house"], seller: seller._id,
      price: 899, discountPrice: 699, stock: 40, badge: "TRENDING",
      ratingsAverage: 4.6, ratingsCount: 156,
      tags: ["sunglasses","round","vintage","amber","accessories"],
    },
    {
      title: "Floral Embroidered Bucket Hat",
      description: "Soft 100% cotton bucket hat with delicate hand-stitched floral embroidery. Packable, sun-protective and perfect for that effortlessly curated aesthetic.",
      images: [IMG.hat, IMG.outfit1],
      category: C["accessories"], brand: B["the-edit"], seller: seller._id,
      price: 699, discountPrice: 549, stock: 55, badge: "HOT",
      ratingsAverage: 4.5, ratingsCount: 214,
      tags: ["hat","bucket-hat","embroidery","cotton","accessories"],
    },
  ];

  for (const data of products) {
    await Product.create(data);
  }

  await Coupon.create([
    { code: "LUXE20",   discountType: "percentage", discountValue: 20, minOrderAmount: 999,  maxDiscount: 500, expiresAt: new Date(Date.now() + 90  * 864e5) },
    { code: "FIRST10",  discountType: "flat",        discountValue: 100, minOrderAmount: 499, maxDiscount: 100, expiresAt: new Date(Date.now() + 180 * 864e5) },
    { code: "BEAUTY15", discountType: "percentage", discountValue: 15, minOrderAmount: 599,  maxDiscount: 300, expiresAt: new Date(Date.now() + 60  * 864e5) },
  ]);

  console.log("\n✅ Seeded successfully!");
  console.log("────────────────────────────────────────────────");
  console.log("  Admin:    admin@luxebazaar.com   / admin123");
  console.log("  Seller:   seller@luxebazaar.com  / seller123");
  console.log("  Customer: shubhangieee@gmail.com / customer123");
  console.log("────────────────────────────────────────────────");
  console.log(`  ${products.length} products | 3 categories | 8 brands | 3 coupons`);
  console.log("  Codes: LUXE20 · FIRST10 · BEAUTY15");
  process.exit(0);
};

run().catch((err) => { console.error(err); process.exit(1); });
