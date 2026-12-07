"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const dns = require("node:dns");
const net = require("node:net");
const tls = require("node:tls");
const zlib = require("node:zlib");
const { DatabaseSync } = require("node:sqlite");

try {
  dns.setDefaultResultOrder("ipv4first");
  if (typeof tls.getCACertificates === "function" && typeof tls.setDefaultCACertificates === "function") {
    const mergedCAs = Array.from(new Set([...tls.getCACertificates("default"), ...tls.getCACertificates("system")]));
    if (mergedCAs.length) tls.setDefaultCACertificates(mergedCAs);
  }
} catch {}

const ROOT = __dirname;
const PARENT_ROOT = path.dirname(ROOT);
const EXTERNAL_ENV_KEYS = new Set(
  Object.keys(process.env).filter((k) => String(process.env[k] || "") !== ""),
);
const envManagedKeys = new Set();
let lastEnvStamp = "";

function parseEnvFile(filePath, target) {
  if (!fs.existsSync(filePath)) return;
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!key) continue;
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (val !== "" || !target.has(key)) target.set(key, val);
  }
}

function syncEnvFromDisk() {
  const candidates = [path.join(PARENT_ROOT, ".env"), path.join(ROOT, ".env")];
  const stamp = candidates
    .map((filePath) => {
      try {
        const st = fs.statSync(filePath);
        return `${st.mtimeMs}:${st.size}`;
      } catch {
        return "none";
      }
    })
    .join("|");
  if (stamp === lastEnvStamp) return;
  lastEnvStamp = stamp;

  const merged = new Map();
  for (const filePath of candidates) parseEnvFile(filePath, merged);

  for (const key of envManagedKeys) {
    if (!merged.has(key) && !EXTERNAL_ENV_KEYS.has(key)) {
      delete process.env[key];
      envManagedKeys.delete(key);
    }
  }
  for (const [key, val] of merged.entries()) {
    if (EXTERNAL_ENV_KEYS.has(key)) continue;
    process.env[key] = val;
    envManagedKeys.add(key);
  }
}

syncEnvFromDisk();

const DB_PATH =
  process.env.DB_PATH || path.join(ROOT, "data", "fade-masters.sqlite");
const UPLOADS_DIR = path.join(path.dirname(DB_PATH), "uploads");
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(
  "PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;",
);

const INDIA_REGIONS = new Set([
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Delhi",
  "Puducherry",
]);

const CATALOG = [
  [
    "haircut",
    "Everyday Haircut",
    299,
    35,
    "Hair",
    "A neat, comfortable cut for your everyday look.",
    "male",
  ],
  [
    "fade",
    "Skin Fade & Style",
    349,
    45,
    "Hair",
    "A precise fade, blended and finished your way.",
    "male",
  ],
  [
    "taper",
    "Low Taper Fade",
    399,
    45,
    "Hair",
    "A clean low taper with a natural blend and styled finish.",
    "male",
  ],
  [
    "texturedcrop",
    "Textured Crop",
    399,
    45,
    "Hair",
    "A modern textured top with a neat cropped fringe.",
    "male",
  ],
  [
    "frenchcrop",
    "French Crop",
    349,
    40,
    "Hair",
    "A short, easy-care crop shaped to your face and hair.",
    "male",
  ],
  [
    "buzz",
    "Buzz Cut & Line-up",
    249,
    30,
    "Hair",
    "An even clipper cut with a crisp, clean hairline.",
    "male",
  ],
  [
    "pompadour",
    "Classic Pompadour Style",
    449,
    50,
    "Hair",
    "A consultation-led volume style with a polished finish.",
    "male",
  ],
  [
    "kids",
    "Kids' Haircut",
    199,
    30,
    "Hair",
    "A gentle, no-rush trim for the little ones.",
    "all",
  ],
  [
    "hairspa",
    "Hair Spa & Wash",
    399,
    45,
    "Hair",
    "A relaxing wash and scalp-care refresh.",
    "all",
  ],
  [
    "colour",
    "Quick Hair Colour",
    499,
    50,
    "Hair",
    "A simple touch-up with shade consultation.",
    "male",
  ],
  [
    "beardshape",
    "Beard Shape",
    149,
    20,
    "Beard",
    "A clean outline and tidy shape for your beard.",
    "male",
  ],
  [
    "boxedbeard",
    "Boxed Beard Design",
    199,
    25,
    "Beard",
    "Defined cheek and neckline contours for a sharp boxed look.",
    "male",
  ],
  [
    "stubble",
    "Designer Stubble",
    129,
    20,
    "Beard",
    "A balanced short-beard length with precise edging.",
    "male",
  ],
  [
    "hotshave",
    "Hot Towel Shave",
    249,
    30,
    "Beard",
    "A traditional warm-towel prep and close shave.",
    "male",
  ],
  [
    "beardtrim",
    "Beard Trim",
    99,
    15,
    "Beard",
    "A quick, even trim to keep your beard sharp.",
    "male",
  ],
  [
    "faceclean",
    "Basic Face Clean-up",
    199,
    25,
    "Face",
    "A simple cleanse and freshen-up for your skin.",
    "all",
  ],
  [
    "facial",
    "Glow Face Clean-up",
    349,
    40,
    "Face",
    "A deeper clean, gentle exfoliation, and hydration.",
    "all",
  ],
  [
    "threading",
    "Brow & Upper-Lip Threading",
    149,
    20,
    "Threading",
    "Careful, precise threading with a quick comfort check.",
    "female",
  ],
  [
    "browdesign",
    "Brow Shape & Design",
    199,
    25,
    "Threading",
    "A consultation-led brow tidy shaped to your preference.",
    "female",
  ],
  [
    "waxing",
    "Underarm Wax",
    249,
    25,
    "Waxing",
    "A hygienic, single-use applicator service with aftercare.",
    "female",
  ],
  [
    "fullarmswax",
    "Full Arms Wax",
    499,
    45,
    "Waxing",
    "Gentle salon waxing with a patch-test and skin check.",
    "female",
  ],
  [
    "manicure",
    "Classic Manicure",
    399,
    40,
    "Nails",
    "Nail shaping, cuticle care, moisturising and polish.",
    "female",
  ],
  [
    "pedicure",
    "Relaxing Pedicure",
    499,
    50,
    "Nails",
    "A warm soak, nail care and a relaxing foot massage.",
    "female",
  ],
  [
    "nailart",
    "Gel Nails & Nail Art",
    799,
    75,
    "Nails",
    "A gel finish with simple nail art; extensions priced separately.",
    "female",
  ],
  [
    "nailextensions",
    "Nail Extensions",
    1299,
    100,
    "Nails",
    "Custom-length extensions with a shape and finish consultation.",
    "female",
  ],
  [
    "blowdry",
    "Wash, Cut & Blow-dry",
    699,
    60,
    "Hair",
    "A tailored haircut finished with a salon blow-dry.",
    "female",
  ],
  [
    "layercut",
    "Layered Haircut & Styling",
    599,
    60,
    "Hair",
    "Face-framing layers and a styled finish for your hair texture.",
    "female",
  ],
  [
    "wolfcut",
    "Wolf Cut & Texture",
    699,
    65,
    "Hair",
    "A modern, textured shag shaped to your hair density and styling routine.",
    "female",
  ],
  [
    "butterflycut",
    "Butterfly Layers",
    799,
    70,
    "Hair",
    "Soft face-framing layers with a longer, flowing shape.",
    "female",
  ],
  [
    "curtainfringe",
    "Curtain Fringe & Restyle",
    499,
    45,
    "Hair",
    "A fringe and shape refresh tailored to your face and hair texture.",
    "female",
  ],
  [
    "haircolor",
    "Hair Colour Consultation & Root Touch-up",
    899,
    75,
    "Hair",
    "Shade consultation and root touch-up; longer colour services quoted in shop.",
    "female",
  ],
  [
    "keratincare",
    "Hair Repair & Scalp Ritual",
    699,
    60,
    "Spa",
    "A restorative scalp and hair-care ritual with product consultation.",
    "female",
  ],
  [
    "deepcleanse",
    "Deep Cleanse Facial",
    699,
    60,
    "Face",
    "A skin-type consultation, cleanse, gentle exfoliation and hydration.",
    "female",
  ],
  [
    "cleanup",
    "Express Face Clean-up",
    299,
    30,
    "Face",
    "A quick cleanse and fresh finish for any customer.",
    "all",
  ],
  [
    "makeup",
    "Soft Glam Makeup",
    1499,
    90,
    "Makeup",
    "A polished occasion look with a shade and style consultation.",
    "female",
  ],
  [
    "bridaltrial",
    "Bridal / Event Look Trial",
    1999,
    120,
    "Bridal & Events",
    "A planned look trial; final event packages are confirmed with the salon.",
    "female",
  ],
  [
    "partyhair",
    "Party Hair Styling",
    899,
    60,
    "Bridal & Events",
    "A special-occasion style tailored to your outfit and hair.",
    "female",
  ],
  [
    "bodypolish",
    "Body Polish & Hydration",
    999,
    75,
    "Spa",
    "A gentle body exfoliation and moisturising ritual.",
    "female",
  ],
  [
    "headmassage",
    "Head Massage",
    199,
    20,
    "Care",
    "A quiet scalp massage to unwind between errands.",
    "all",
  ],
  [
    "cutbeard",
    "Cut + Beard Shape",
    399,
    50,
    "Combos",
    "A fresh haircut and a clean beard finish.",
    "male",
  ],
  [
    "grooming",
    "Full Grooming Combo",
    499,
    70,
    "Combos",
    "Haircut, beard shape, and a basic face clean-up.",
    "male",
  ],
  [
    "mens_keratin",
    "Men's Keratin Smooth & Frizz Control",
    1199,
    75,
    "Hair",
    "Sleek keratin discipline for unruly waves with heat protection.",
    "male",
  ],
  [
    "mens_charcoal_facial",
    "Charcoal Detox & Pore Facial",
    599,
    45,
    "Face",
    "Activated charcoal deep cleanse, blackhead steam & cooling mask.",
    "male",
  ],
  [
    "mens_detan",
    "Men's De-Tan & Brightening Ritual",
    349,
    30,
    "Face",
    "Vitamin-C & kojic de-tan pack for face and neck recovery.",
    "male",
  ],
  [
    "mens_scalp_ritual",
    "Moroccan Oil Scalp & Steam Spa",
    549,
    40,
    "Spa",
    "Warm argan oil infusion, mist dome & neck-shoulder pressure relief.",
    "male",
  ],
  [
    "mens_pedicure",
    "Men's Executive Foot Spa & Pedicure",
    549,
    45,
    "Care",
    "Heel smoothing, nail groom, sea-salt scrub & reflexology massage.",
    "male",
  ],
  [
    "mens_groom_vip",
    "Royal Groom VIP Lounge Package",
    1499,
    105,
    "Combos",
    "Signature fade, hot-towel royal beard sculpt, charcoal facial & scalp massage.",
    "male",
  ],
  [
    "womens_hydrafacial",
    "Hydra-Glow Radiance Facial",
    1499,
    60,
    "Face",
    "Multi-step aqua-peel hydration, hyaluronic boost & sculpting massage.",
    "female",
  ],
  [
    "womens_balayage",
    "Global Balayage & Gloss Finish",
    2999,
    150,
    "Hair",
    "Hand-painted dimensional colour with bond-builder silk gloss.",
    "female",
  ],
  [
    "womens_keratin",
    "Silk Keratin & Botox Hair Therapy",
    2499,
    120,
    "Spa",
    "Mirror-shine frizz control treatment for smooth, flowing hair.",
    "female",
  ],
  [
    "womens_spapedi",
    "Rose Quartz Spa Pedicure",
    699,
    55,
    "Nails",
    "Warm rose-petal soak, heel buffing, sugar scrub & long-wear polish.",
    "female",
  ],
  [
    "womens_ricawax",
    "Rica Roll-On Satin Body Wax",
    1299,
    75,
    "Waxing",
    "Low-pain Italian liposoluble wax with soothing azulene oil finish.",
    "female",
  ],
  [
    "womens_bridal_lounge",
    "Signature Bridal & HD Glam Package",
    4999,
    150,
    "Bridal & Events",
    "HD airbrush base, custom hair updo, lash styling & dupatta drape.",
    "female",
  ],
].map(([id, name, price, duration, category, description, audience]) => ({
  id,
  name,
  price,
  duration,
  category,
  description,
  audience,
}));

function servicePhotoFor(id, category, audience) {
  if (audience === "male") {
    if (category === "Beard") return "/assets/images/mens-beard-shave.jpg";
    if (["Face", "Spa", "Care"].includes(category)) return "/assets/images/mens-facial-spa.jpg";
    return "/assets/images/mens-fade-haircut.jpg";
  }
  if (audience === "female") {
    if (category === "Nails") return "/assets/images/womens-nails-pedicure.jpg";
    if (["Makeup", "Bridal & Events"].includes(category)) return "/assets/images/womens-bridal-makeup.jpg";
    if (["Face", "Threading", "Waxing"].includes(category)) return "/assets/images/womens-facial-glow.jpg";
    return "/assets/images/womens-hair-styling.jpg";
  }
  if (category === "Face") return "/assets/images/womens-facial-glow.jpg";
  if (["Spa", "Care"].includes(category)) return "/assets/images/mens-facial-spa.jpg";
  return "/assets/images/salon-lounge-cover.jpg";
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('customer','owner','barber')),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    email_lc TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    gender TEXT NOT NULL DEFAULT '',
    barber_preference TEXT NOT NULL DEFAULT 'any',
    location TEXT NOT NULL DEFAULT '',
    region TEXT NOT NULL DEFAULT '',
    employee_id TEXT,
    owner_id TEXT REFERENCES users(id),
    active INTEGER NOT NULL DEFAULT 1,
    profile_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users(email_lc);
  CREATE UNIQUE INDEX IF NOT EXISTS users_employee_id_unique ON users(employee_id) WHERE employee_id IS NOT NULL;
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
  CREATE TABLE IF NOT EXISTS catalog_services (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price INTEGER NOT NULL,
    duration INTEGER NOT NULL, description TEXT NOT NULL, audience TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS shops (
    id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id),
    name TEXT NOT NULL, city TEXT NOT NULL, area TEXT NOT NULL, region TEXT NOT NULL,
    address TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', description TEXT NOT NULL,
    photo TEXT NOT NULL DEFAULT '', work_photos_json TEXT NOT NULL DEFAULT '[]',
    lat REAL, lng REAL, open TEXT NOT NULL DEFAULT 'Hours vary',
    open_time TEXT NOT NULL DEFAULT '09:00', close_time TEXT NOT NULL DEFAULT '20:30',
    closed_days_json TEXT NOT NULL DEFAULT '[]',
    tag TEXT NOT NULL DEFAULT 'Owner registered', created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS shops_owner ON shops(owner_id);
  CREATE INDEX IF NOT EXISTS shops_region_city ON shops(region, city);
  CREATE TABLE IF NOT EXISTS custom_services (
    id TEXT PRIMARY KEY, shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    owner_id TEXT NOT NULL REFERENCES users(id), name TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL, duration INTEGER NOT NULL, description TEXT NOT NULL,
    audience TEXT NOT NULL CHECK (audience IN ('male','female','all'))
  );
  CREATE TABLE IF NOT EXISTS shop_services (
    shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    service_id TEXT NOT NULL, price INTEGER NOT NULL,
    PRIMARY KEY (shop_id, service_id)
  );
  CREATE TABLE IF NOT EXISTS barber_shops (
    shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    barber_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (shop_id, barber_id)
  );
  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY, shop_id TEXT NOT NULL REFERENCES shops(id),
    customer_id TEXT NOT NULL REFERENCES users(id), barber_id TEXT NOT NULL REFERENCES users(id),
    service_id TEXT NOT NULL, services_json TEXT NOT NULL DEFAULT '[]',
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    date TEXT NOT NULL, time TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
    payment_status TEXT NOT NULL CHECK (payment_status IN ('unpaid','recorded','included')),
    payment_method TEXT NOT NULL DEFAULT 'at_salon',
    payment_ref TEXT NOT NULL DEFAULT '',
    subtotal INTEGER NOT NULL DEFAULT 0,
    discount_amount INTEGER NOT NULL DEFAULT 0,
    promo_code TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL, membership_benefit TEXT, note TEXT NOT NULL DEFAULT '',
    checkin_code TEXT NOT NULL DEFAULT '', checked_in_at TEXT,
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS appointment_slot_unique
    ON appointments(shop_id, barber_id, date, time) WHERE status <> 'cancelled';
  CREATE INDEX IF NOT EXISTS appointments_customer ON appointments(customer_id, date);
  CREATE TABLE IF NOT EXISTS memberships (
    id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES users(id),
    shop_id TEXT NOT NULL REFERENCES shops(id), status TEXT NOT NULL CHECK (status IN ('pending','active','cancelled')),
    plan_price INTEGER NOT NULL DEFAULT 499, payment_status TEXT NOT NULL DEFAULT 'demo_unpaid',
    requested_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS promotions (
    id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id),
    shop_id TEXT NOT NULL REFERENCES shops(id), name TEXT NOT NULL, discount INTEGER NOT NULL,
    code TEXT NOT NULL DEFAULT '', min_spend INTEGER NOT NULL DEFAULT 0,
    ends TEXT NOT NULL DEFAULT '', description TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    barber_id TEXT NOT NULL REFERENCES users(id),
    customer_id TEXT NOT NULL REFERENCES users(id),
    appointment_id TEXT NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    hygiene_rating INTEGER NOT NULL DEFAULT 5 CHECK (hygiene_rating BETWEEN 1 AND 5),
    punctuality_rating INTEGER NOT NULL DEFAULT 5 CHECK (punctuality_rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reviews_shop ON reviews(shop_id, created_at DESC);
  CREATE TABLE IF NOT EXISTS favorites (
    customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (customer_id, shop_id)
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'info',
    booking_id TEXT NOT NULL DEFAULT '',
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS notifications_user ON notifications(user_id, created_at DESC);
  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS password_resets_user ON password_resets(user_id, created_at DESC);
  CREATE TABLE IF NOT EXISTS email_outbox (
    id TEXT PRIMARY KEY,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    kind TEXT NOT NULL,
    status TEXT NOT NULL,
    error_message TEXT NOT NULL DEFAULT '',
    preview_text TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS owner_settings (
    owner_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    incentive_amount INTEGER NOT NULL DEFAULT 2500, incentive_target INTEGER NOT NULL DEFAULT 20,
    commission_rate INTEGER NOT NULL DEFAULT 3
  );
  CREATE TABLE IF NOT EXISTS payroll (
    barber_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    month TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (barber_id, month)
  );
  CREATE TABLE IF NOT EXISTS community_directory (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    area TEXT NOT NULL,
    city TEXT NOT NULL,
    region TEXT NOT NULL,
    pincode TEXT NOT NULL,
    address TEXT NOT NULL,
    lat REAL,
    lng REAL,
    audience TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all','male','female')),
    type_label TEXT NOT NULL DEFAULT 'Unisex Salon & Parlour',
    photo TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    open_hours TEXT NOT NULL DEFAULT '09:30–20:30',
    submitted_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS community_dir_pin ON community_directory(pincode, region);
  CREATE TABLE IF NOT EXISTS community_ratings (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    voter_key TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS comm_ratings_listing ON community_ratings(listing_id);
  CREATE UNIQUE INDEX IF NOT EXISTS comm_ratings_voter ON community_ratings(listing_id, voter_key);
  CREATE TABLE IF NOT EXISTS community_reports (
    id TEXT PRIMARY KEY,
    target_type TEXT NOT NULL CHECK (target_type IN ('listing','rating')),
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    reporter_key TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','auto_hidden','resolved','resolved_hidden','restored','dismissed')),
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS comm_reports_unique ON community_reports(target_type, target_id, reporter_key);
  CREATE TABLE IF NOT EXISTS razorpay_orders (
    id TEXT PRIMARY KEY,
    appointment_id TEXT NOT NULL DEFAULT '',
    booking_payload TEXT NOT NULL DEFAULT '{}',
    customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    amount_paise INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created','paid','failed')),
    payment_id TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

function ensureColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

ensureColumn("shops", "open_time", "TEXT NOT NULL DEFAULT '09:00'");
ensureColumn("shops", "close_time", "TEXT NOT NULL DEFAULT '20:30'");
ensureColumn("shops", "closed_days_json", "TEXT NOT NULL DEFAULT '[]'");
ensureColumn("shops", "directory_id", "TEXT NOT NULL DEFAULT ''");
ensureColumn("shops", "pincode", "TEXT NOT NULL DEFAULT ''");
ensureColumn("shops", "claim_status", "TEXT NOT NULL DEFAULT 'verified'");
ensureColumn("shops", "claim_proof", "TEXT NOT NULL DEFAULT ''");
ensureColumn("promotions", "code", "TEXT NOT NULL DEFAULT ''");
ensureColumn("promotions", "min_spend", "INTEGER NOT NULL DEFAULT 0");
ensureColumn("community_directory", "hidden", "INTEGER NOT NULL DEFAULT 0");
ensureColumn("community_ratings", "hidden", "INTEGER NOT NULL DEFAULT 0");
ensureColumn("razorpay_orders", "appointment_id", "TEXT NOT NULL DEFAULT ''");
ensureColumn("razorpay_orders", "booking_payload", "TEXT NOT NULL DEFAULT '{}'");

(() => {
  const apptSchema = db
    .prepare(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='appointments'",
    )
    .get();
  if (apptSchema && !apptSchema.sql.includes("in_progress")) {
    db.exec("PRAGMA foreign_keys = OFF; BEGIN;");
    try {
      db.exec(`
        CREATE TABLE appointments_v2 (
          id TEXT PRIMARY KEY, shop_id TEXT NOT NULL REFERENCES shops(id),
          customer_id TEXT NOT NULL REFERENCES users(id), barber_id TEXT NOT NULL REFERENCES users(id),
          service_id TEXT NOT NULL, services_json TEXT NOT NULL DEFAULT '[]',
          duration_minutes INTEGER NOT NULL DEFAULT 30,
          date TEXT NOT NULL, time TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
          payment_status TEXT NOT NULL CHECK (payment_status IN ('unpaid','recorded','included')),
          payment_method TEXT NOT NULL DEFAULT 'at_salon',
          payment_ref TEXT NOT NULL DEFAULT '',
          subtotal INTEGER NOT NULL DEFAULT 0,
          discount_amount INTEGER NOT NULL DEFAULT 0,
          promo_code TEXT NOT NULL DEFAULT '',
          price INTEGER NOT NULL, membership_benefit TEXT, note TEXT NOT NULL DEFAULT '',
          checkin_code TEXT NOT NULL DEFAULT '', checked_in_at TEXT,
          created_at TEXT NOT NULL
        );
        INSERT INTO appointments_v2 (id,shop_id,customer_id,barber_id,service_id,services_json,duration_minutes,date,time,status,payment_status,price,subtotal,membership_benefit,note,created_at)
        SELECT id,shop_id,customer_id,barber_id,service_id,'[]',30,date,time,status,payment_status,price,price,membership_benefit,note,created_at FROM appointments;
        DROP TABLE appointments;
        ALTER TABLE appointments_v2 RENAME TO appointments;
        CREATE UNIQUE INDEX IF NOT EXISTS appointment_slot_unique
          ON appointments(shop_id, barber_id, date, time) WHERE status <> 'cancelled';
        CREATE INDEX IF NOT EXISTS appointments_customer ON appointments(customer_id, date);
      `);
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    } finally {
      db.exec("PRAGMA foreign_keys = ON;");
    }
  } else {
    ensureColumn("appointments", "services_json", "TEXT NOT NULL DEFAULT '[]'");
    ensureColumn("appointments", "duration_minutes", "INTEGER NOT NULL DEFAULT 30");
    ensureColumn("appointments", "payment_method", "TEXT NOT NULL DEFAULT 'at_salon'");
    ensureColumn("appointments", "payment_ref", "TEXT NOT NULL DEFAULT ''");
    ensureColumn("appointments", "subtotal", "INTEGER NOT NULL DEFAULT 0");
    ensureColumn("appointments", "discount_amount", "INTEGER NOT NULL DEFAULT 0");
    ensureColumn("appointments", "promo_code", "TEXT NOT NULL DEFAULT ''");
    ensureColumn("appointments", "checkin_code", "TEXT NOT NULL DEFAULT ''");
    ensureColumn("appointments", "checked_in_at", "TEXT");
  }
  ensureColumn("appointments", "guest_count", "INTEGER NOT NULL DEFAULT 1");
  ensureColumn("appointments", "group_label", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("shops", "checkin_secret", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "arrived_at", "TEXT");
  ensureColumn("appointments", "arrival_method", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "eta_delay_minutes", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "on_my_way_at", "TEXT");
  ensureColumn("appointments", "hold_until", "TEXT");
  ensureColumn("appointments", "hold_minutes", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "completed_at", "TEXT");
  ensureColumn("appointments", "actual_minutes", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "no_show", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "is_walkin", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "walkin_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "walkin_phone", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "style_note", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "bumped_from_time", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "late_recovery_status", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "loyalty_points_awarded", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "loyalty_discount_used", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "happy_hour_discount", "INTEGER NOT NULL DEFAULT 0");

  ensureColumn("shops", "happy_hour_enabled", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("shops", "happy_hour_discount", "INTEGER NOT NULL DEFAULT 20");
  ensureColumn("shops", "happy_hour_days", "TEXT NOT NULL DEFAULT '[\"tue\",\"wed\",\"thu\"]'");
  ensureColumn("shops", "happy_hour_start", "TEXT NOT NULL DEFAULT '12:00'");
  ensureColumn("shops", "happy_hour_end", "TEXT NOT NULL DEFAULT '16:00'");

  ensureColumn("users", "delay_buffer_minutes", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("users", "delay_buffer_date", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("users", "loyalty_points", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("users", "photo", "TEXT NOT NULL DEFAULT ''");

  ensureColumn("owner_settings", "billing_plan", "TEXT NOT NULL DEFAULT 'per_booking'");
  ensureColumn("owner_settings", "credit_limit", "INTEGER NOT NULL DEFAULT 500");
  ensureColumn("owner_settings", "pro_paid_until", "TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE TABLE IF NOT EXISTS commission_ledger (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      shop_id TEXT NOT NULL DEFAULT '',
      appointment_id TEXT NOT NULL DEFAULT '',
      entry_type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS ledger_owner ON commission_ledger(owner_id, created_at DESC);
  `);

  ensureColumn("shops", "hygiene_verified_at", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("shops", "hygiene_checklist_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn("shops", "peak_token_enabled", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("shops", "peak_token_amount", "INTEGER NOT NULL DEFAULT 50");
  ensureColumn("shops", "home_visit_enabled", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("shops", "home_visit_fee", "INTEGER NOT NULL DEFAULT 299");
  ensureColumn("shops", "tier_pricing_enabled", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("shops", "tier_surcharge_specialist", "INTEGER NOT NULL DEFAULT 100");
  ensureColumn("shops", "audience", "TEXT NOT NULL DEFAULT 'unisex'");

  db.exec(`
    CREATE TABLE IF NOT EXISTS deleted_shop_logs (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      shop_name TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      reasons_json TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      deleted_at TEXT NOT NULL
    );
  `);

  ensureColumn("users", "referral_code", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("users", "referred_by", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("users", "referral_rewarded", "INTEGER NOT NULL DEFAULT 0");

  ensureColumn("appointments", "split_group_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "reference_photo", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "reference_label", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "tip_amount", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "is_home_visit", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "home_address", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "travel_fee", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "peak_token_amount", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "tier_surcharge", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "pack_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "is_custom_cut", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn("appointments", "custom_price_status", "TEXT NOT NULL DEFAULT ''");
  ensureColumn("appointments", "custom_quote_note", "TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE TABLE IF NOT EXISTS portfolio_posts (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
      barber_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      appointment_id TEXT NOT NULL DEFAULT '',
      service_id TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      before_photo TEXT NOT NULL DEFAULT '',
      after_photo TEXT NOT NULL DEFAULT '',
      hide_face INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS portfolio_shop ON portfolio_posts(shop_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS visit_packs (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      service_id TEXT NOT NULL,
      title TEXT NOT NULL,
      total_visits INTEGER NOT NULL DEFAULT 5,
      remaining_visits INTEGER NOT NULL DEFAULT 5,
      price INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      purchased_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS packs_customer ON visit_packs(customer_id, shop_id);

    CREATE TABLE IF NOT EXISTS verified_payment_proofs (
      payment_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      purpose TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
})();

const insertCatalog = db.prepare(`
  INSERT OR IGNORE INTO catalog_services (id,name,category,price,duration,description,audience)
  VALUES (?,?,?,?,?,?,?)
`);
for (const service of CATALOG) {
  insertCatalog.run(
    service.id,
    service.name,
    service.category,
    service.price,
    service.duration,
    service.description,
    service.audience,
  );
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const nowIso = () => new Date().toISOString();
const randomId = (prefix) => `${prefix}-${crypto.randomUUID()}`;
const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");
const sqlUser = db.prepare("SELECT * FROM users WHERE id = ?");
const catalogById = db.prepare("SELECT * FROM catalog_services WHERE id = ?");
const authFailures = new Map();
const apiRateLimits = new Map();
const gzipCache = new Map();
const dummyPasswordRecord = passwordRecord("not-a-real-user-password");
const sseClients = new Map();
let customMailTransport = null;

function setMailTransport(fn) {
  customMailTransport = typeof fn === "function" ? fn : null;
}

function getSmtpConfig() {
  syncEnvFromDisk();
  const user = String(process.env.GMAIL_USER || "").trim();
  const pass = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  const host = String(process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const fromName = String(process.env.GMAIL_FROM_NAME || "Fade Masters").trim();
  const brevoKey = String(process.env.BREVO_API_KEY || "").trim();
  const webhookUrl = String(process.env.GMAIL_WEBHOOK_URL || "").trim();
  const webhookToken = String(process.env.GMAIL_WEBHOOK_TOKEN || "").trim();
  const configured = Boolean(
    (brevoKey && user) ||
      webhookUrl ||
      (user && pass),
  );
  return { user, pass, host, port, fromName, brevoKey, webhookUrl, webhookToken, configured };
}

function isMailerConfigured() {
  return Boolean(customMailTransport) || getSmtpConfig().configured;
}

const escapeEmailHtml = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]),
  );

const sanitizeHeader = (v) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

const wrapBase64 = (str) =>
  Buffer.from(String(str ?? ""), "utf8")
    .toString("base64")
    .replace(/(.{1,76})/g, "$1\r\n")
    .trimEnd();

function sendSmtpMail({ host, port, user, pass, fromName, to, subject, text, html }) {
  return new Promise((resolve, reject) => {
    const cleanTo = sanitizeHeader(to);
    const cleanFrom = sanitizeHeader(user);
    const cleanFromName = sanitizeHeader(fromName || "Fade Masters");
    const cleanSubject = sanitizeHeader(subject);
    const encodedSubject = `=?UTF-8?B?${Buffer.from(cleanSubject, "utf8").toString("base64")}?=`;
    const boundary = `fm_${crypto.randomBytes(12).toString("hex")}`;
    const messageId = `<${crypto.randomUUID()}@fademasters.local>`;

    const mimeLines = [
      `From: "${cleanFromName.replace(/"/g, "")}" <${cleanFrom}>`,
      `To: <${cleanTo}>`,
      `Subject: ${encodedSubject}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: ${messageId}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrapBase64(text),
      "",
      `--${boundary}`,
      "Content-Type: text/html; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrapBase64(html),
      "",
      `--${boundary}--`,
    ];

    const dotStuffed = mimeLines
      .map((line) => (line.startsWith(".") ? `.${line}` : line))
      .join("\r\n");

    const useStartTls = Number(port) === 587;
    let activeSocket = useStartTls
      ? net.connect({ host, port })
      : tls.connect({ host, port, servername: host });
    activeSocket.setTimeout(9000);

    let buffer = "";
    let step = 0;
    let settled = false;
    const authPayload = Buffer.from(`\u0000${cleanFrom}\u0000${pass}`, "utf8").toString("base64");

    const fail = (err) => {
      if (settled) return;
      settled = true;
      try {
        activeSocket.destroy();
      } catch {}
      reject(err);
    };

    const done = () => {
      if (settled) return;
      settled = true;
      try {
        activeSocket.end();
      } catch {}
      resolve();
    };

    const attachHandlers = (sock) => {
      sock.on("timeout", () => fail(new Error("SMTP connection timed out (Render Free Tier blocks ports 465/587; use BREVO_API_KEY or GMAIL_WEBHOOK_URL).")));
      sock.on("error", fail);
      sock.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        while (buffer.includes("\r\n")) {
          const idx = buffer.indexOf("\r\n");
          const line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          const match = line.match(/^(\d{3})([ -])(.*)$/);
          if (!match) continue;
          if (match[2] === "-") continue;
          const code = Number(match[1]);

          if (step === 0) {
            if (code !== 220) return fail(new Error(`SMTP greeting error: ${line}`));
            step = useStartTls ? 10 : 1;
            sock.write("EHLO fademasters.local\r\n");
          } else if (step === 10) {
            if (code !== 250) return fail(new Error(`SMTP EHLO error: ${line}`));
            step = 11;
            sock.write("STARTTLS\r\n");
          } else if (step === 11) {
            if (code !== 220) return fail(new Error(`SMTP STARTTLS error: ${line}`));
            step = 1;
            buffer = "";
            sock.removeAllListeners("data");
            sock.removeAllListeners("timeout");
            sock.removeAllListeners("error");
            activeSocket = tls.connect({ socket: sock, servername: host });
            activeSocket.setTimeout(9000);
            attachHandlers(activeSocket);
            activeSocket.write("EHLO fademasters.local\r\n");
          } else if (step === 1) {
            if (code !== 250) return fail(new Error(`SMTP EHLO error: ${line}`));
            step = 2;
            sock.write(`AUTH PLAIN ${authPayload}\r\n`);
          } else if (step === 2) {
            if (code !== 235) return fail(new Error(`Gmail SMTP auth failed: ${line}`));
            step = 3;
            sock.write(`MAIL FROM:<${cleanFrom}>\r\n`);
          } else if (step === 3) {
            if (code !== 250) return fail(new Error(`SMTP MAIL FROM error: ${line}`));
            step = 4;
            sock.write(`RCPT TO:<${cleanTo}>\r\n`);
          } else if (step === 4) {
            if (code !== 250 && code !== 251) return fail(new Error(`SMTP RCPT TO error: ${line}`));
            step = 5;
            sock.write("DATA\r\n");
          } else if (step === 5) {
            if (code !== 354) return fail(new Error(`SMTP DATA error: ${line}`));
            step = 6;
            sock.write(`${dotStuffed}\r\n.\r\n`);
          } else if (step === 6) {
            if (code !== 250) return fail(new Error(`SMTP send error: ${line}`));
            step = 7;
            sock.write("QUIT\r\n");
            done();
          }
        }
      });
    };

    attachHandlers(activeSocket);
  });
}

function wrapEmailHtml(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f7f9;font-family:'Segoe UI',Inter,Arial,sans-serif;color:#111827;">
    <div style="max-width:540px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:#111827;color:#f8fafc;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#e8c668;">Fade Masters · India</div>
        <h1 style="margin:6px 0 0;font-size:21px;font-weight:600;font-family:Georgia,serif;">${escapeEmailHtml(title)}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;">${bodyHtml}</div>
      <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
        Sent automatically by Fade Masters. Please do not reply with your password.
      </div>
    </div>
  </body></html>`;
}

async function sendBrevoMail({ brevoKey, user, fromName, to, subject, text, html }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "api-key": brevoKey,
    },
    body: JSON.stringify({
      sender: { name: fromName || "Fade Masters", email: user },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Brevo API error (${res.status}): ${errText.slice(0, 160)}`);
  }
}

async function sendWebhookMail({ webhookUrl, webhookToken, fromName, to, subject, text, html }) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    body: JSON.stringify({
      token: webhookToken,
      fromName: fromName || "Fade Masters",
      to,
      subject,
      text,
      html,
    }),
    signal: AbortSignal.timeout(9000),
  });
  const rawBody = await res.text().catch(() => "");
  if (!res.ok) {
    throw new Error(`Gmail webhook error (${res.status}): ${rawBody.slice(0, 160)}`);
  }
  const trimmed = rawBody.trim();
  if (trimmed) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.ok === false || parsed.error || parsed.status === "error")) {
        throw new Error(`Gmail webhook rejected send: ${String(parsed.error || parsed.message || trimmed).slice(0, 160)}`);
      }
    } catch (parseErr) {
      if (parseErr instanceof SyntaxError) {
        if (/<!doctype|<html|ServiceLogin|Authorization is required|Script function not found|TypeError:|Exception:/i.test(trimmed)) {
          throw new Error(`Gmail webhook returned HTML/script error instead of sending: ${trimmed.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160)}`);
        }
      } else {
        throw parseErr;
      }
    }
  }
}

function configuredMailDrivers(cfg = getSmtpConfig()) {
  const drivers = [];
  if (cfg.brevoKey && cfg.user) {
    drivers.push({ name: "brevo", run: (msg) => sendBrevoMail({ ...cfg, ...msg }) });
  }
  if (cfg.webhookUrl) {
    drivers.push({ name: "webhook", run: (msg) => sendWebhookMail({ ...cfg, ...msg }) });
  }
  if (cfg.user && cfg.pass) {
    drivers.push({ name: "smtp", run: (msg) => sendSmtpMail({ ...cfg, ...msg }) });
  }
  return drivers;
}

async function deliverEmail({ to, subject, kind, text, html, sensitive = false }) {
  const id = randomId("mail");
  const cleanTo = sanitizeHeader(to);
  const cfg = getSmtpConfig();
  const preview = sensitive ? "[Sensitive credentials omitted from outbox log]" : text.slice(0, 300);

  if (!cleanTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
    db.prepare(
      "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
    ).run(id, String(to || ""), subject, kind, "failed", "Recipient email address is missing or invalid.", preview, nowIso());
    return { status: "failed", configured: cfg.configured || Boolean(customMailTransport), error: "Recipient email address is missing or invalid." };
  }

  if (customMailTransport) {
    try {
      await customMailTransport({ to: cleanTo, subject, kind, text, html });
      db.prepare(
        "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
      ).run(id, cleanTo, subject, kind, "sent", "", preview, nowIso());
      return { status: "sent", configured: true };
    } catch (err) {
      db.prepare(
        "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
      ).run(id, cleanTo, subject, kind, "failed", String(err.message || err), preview, nowIso());
      return { status: "failed", configured: true, error: err.message };
    }
  }

  const drivers = configuredMailDrivers(cfg);
  if (!drivers.length) {
    db.prepare(
      "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
    ).run(id, cleanTo, subject, kind, "preview_only", "", preview, nowIso());
    if (!sensitive) {
      console.log(`[Fade Masters Mail Preview] To: ${cleanTo} | Subject: ${subject}\n${text}\n`);
    } else {
      console.log(`[Fade Masters Mail Preview] To: ${cleanTo} | Subject: ${subject} (${kind})`);
    }
    return { status: "preview_only", configured: false };
  }

  const errors = [];
  for (const driver of drivers) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        await driver.run({ to: cleanTo, subject, text, html });
        db.prepare(
          "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
        ).run(id, cleanTo, subject, kind, "sent", "", preview, nowIso());
        return { status: "sent", configured: true, driver: driver.name };
      } catch (err) {
        const msg = String(err?.message || err);
        if (attempt === 0 && /429|5\d\d|timed out|ECONNRESET|ETIMEDOUT|EAI_AGAIN/i.test(msg)) {
          await new Promise((resolve) => setTimeout(resolve, 450));
          continue;
        }
        errors.push(`${driver.name}: ${msg}`);
        break;
      }
    }
  }

  const summaryErr = errors.join(" | ").slice(0, 400);
  console.error(`[Fade Masters Mail Error] To: ${cleanTo} (${kind}) ->`, summaryErr);
  db.prepare(
    "INSERT INTO email_outbox (id,to_email,subject,kind,status,error_message,preview_text,created_at) VALUES (?,?,?,?,?,?,?,?)",
  ).run(id, cleanTo, subject, kind, "failed", summaryErr, preview, nowIso());
  return { status: "failed", configured: true, error: summaryErr };
}

async function sendWelcomeEmail(account) {
  const roleTitle = account.role === "owner" ? "Shop Partner" : "Customer";
  const text = `Hi ${account.name},\n\nWelcome to Fade Masters! Your ${roleTitle} account (${account.email}) has been created successfully.\n\nSign in anytime to manage your bookings or shop listings.\n\n— Fade Masters Team`;
  const html = wrapEmailHtml(
    "Welcome to Fade Masters",
    `<p>Hi <strong>${escapeEmailHtml(account.name)}</strong>,</p>
     <p>Your <strong>${escapeEmailHtml(roleTitle)}</strong> account (<code>${escapeEmailHtml(account.email)}</code>) is now active.</p>
     <p>${
       account.role === "owner"
         ? "Sign in to register your salon, configure opening hours, add your barber team, and publish promo codes."
         : "Explore nearby salons, bundle multiple grooming services, and track appointments in real time."
     }</p>`,
  );
  return deliverEmail({
    to: account.email,
    subject: "Welcome to Fade Masters — Account Created",
    kind: "welcome",
    text,
    html,
  });
}

async function sendBarberInviteEmail({ barber, shopName, temporaryPassword }) {
  const text = `Hi ${barber.name},\n\nYou have been added to ${shopName} on Fade Masters.\n\nEmployee ID: ${barber.employeeId}\nPersonal Email: ${barber.email}\nTemporary Password: ${temporaryPassword}\n\nSign in under "Barber team login" using your Employee ID or email, and change your password after logging in.\n\n— ${shopName} via Fade Masters`;
  const html = wrapEmailHtml(
    `Welcome to ${shopName}`,
    `<p>Hi <strong>${escapeEmailHtml(barber.name)}</strong>,</p>
     <p>Your shop owner has created your Fade Masters barber account for <strong>${escapeEmailHtml(shopName)}</strong>.</p>
     <div style="margin:16px 0;padding:14px 16px;border:1px solid #d7e2cf;border-radius:10px;background:#f5f8f2;">
       <div><strong>Employee ID:</strong> <code>${escapeEmailHtml(barber.employeeId)}</code></div>
       <div><strong>Email:</strong> ${escapeEmailHtml(barber.email)}</div>
       <div><strong>Temporary Password:</strong> <code>${escapeEmailHtml(temporaryPassword)}</code></div>
     </div>
     <p>Use <strong>Barber team login</strong> to sign in, then update your password from the account menu.</p>`,
  );
  return deliverEmail({
    to: barber.email,
    subject: `Your Fade Masters Barber Login — ${shopName}`,
    kind: "barber_invite",
    text,
    html,
    sensitive: true,
  });
}

async function sendPasswordResetEmail(account, otp) {
  const text = `Hi ${account.name},\n\nYour Fade Masters password reset code is: ${otp}\n\nThis 6-digit code expires in 15 minutes. If you did not request a reset, ignore this email.\n\n— Fade Masters Security`;
  const html = wrapEmailHtml(
    "Password Reset Code",
    `<p>Hi <strong>${escapeEmailHtml(account.name)}</strong>,</p>
     <p>Use this 6-digit verification code to reset your Fade Masters password (valid for <strong>15 minutes</strong>):</p>
     <div style="margin:18px 0;padding:14px 20px;border-radius:10px;background:#edf2e8;color:#164030;font-size:26px;font-weight:700;letter-spacing:0.24em;text-align:center;">
       ${escapeEmailHtml(otp)}
     </div>
     <p style="color:#6c7267;font-size:12px;">If you did not request this reset, you can safely ignore this message.</p>`,
  );
  return deliverEmail({
    to: account.email,
    subject: "Fade Masters — Your 6-digit Password Reset Code",
    kind: "password_reset",
    text,
    html,
    sensitive: true,
  });
}

async function sendPasswordChangedEmail(account) {
  const text = `Hi ${account.name},\n\nYour Fade Masters password was just updated. If this wasn't you, reset your password immediately.\n\n— Fade Masters Security`;
  const html = wrapEmailHtml(
    "Password Updated",
    `<p>Hi <strong>${escapeEmailHtml(account.name)}</strong>,</p>
     <p>Your Fade Masters account password was successfully changed. Existing sessions were signed out for security.</p>`,
  );
  return deliverEmail({
    to: account.email,
    subject: "Fade Masters — Password Changed Confirmation",
    kind: "password_changed",
    text,
    html,
  });
}

function bookingEmailContext(appointmentId) {
  const appt = db.prepare("SELECT * FROM appointments WHERE id=?").get(appointmentId);
  if (!appt) return null;
  const shop = db.prepare("SELECT * FROM shops WHERE id=?").get(appt.shop_id);
  const customer = sqlUser.get(appt.customer_id);
  const barber = sqlUser.get(appt.barber_id);
  const owner = shop ? sqlUser.get(shop.owner_id) : null;
  const ids = parseJsonArray(appt.services_json);
  const serviceList = (ids.length ? ids : [appt.service_id])
    .map((sid) => serviceRecord(sid, appt.shop_id) || catalogById.get(sid))
    .filter(Boolean);
  const servicesLabel = serviceList.map((s) => s.name).join(" + ") || appt.service_id;
  return { appt, shop, customer, barber, owner, servicesLabel };
}

async function sendBookingCreatedEmails(appointmentId) {
  const ctx = bookingEmailContext(appointmentId);
  if (!ctx || !ctx.customer || !ctx.shop || !ctx.barber) {
    return { status: "skipped", customerStatus: "skipped", barberStatus: "skipped", ownerStatus: "skipped" };
  }
  const { appt, shop, customer, owner, servicesLabel } = ctx;
  const groupRows = appt.split_group_id
    ? db
        .prepare("SELECT * FROM appointments WHERE split_group_id=? ORDER BY created_at ASC, rowid ASC")
        .all(appt.split_group_id)
    : [appt];

  const barberEntries = [];
  const seenBarberIds = new Set();
  for (const row of groupRows) {
    if (seenBarberIds.has(row.barber_id)) continue;
    const bUser = sqlUser.get(row.barber_id);
    if (bUser) {
      seenBarberIds.add(row.barber_id);
      barberEntries.push({ appt: row, barber: bUser });
    }
  }
  const barberNamesLabel = barberEntries.map((e) => e.barber.name).join(" & ") || ctx.barber.name;
  const barberEmailsSet = new Set(
    barberEntries.map((e) => String(e.barber.email || "").trim().toLowerCase()).filter(Boolean),
  );

  const pauseMs = (ms) =>
    customMailTransport ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));

  const custText = `Hi ${customer.name},\n\nYour appointment request at ${shop.name} is recorded.\n\nServices: ${servicesLabel}\nStylist: ${barberNamesLabel}\nDate & Time: ${appt.date} at ${appt.time}\nTotal: ₹${appt.price}\nYour Check-in PIN: ${appt.checkin_code}\n\nShare this 4-digit PIN when you arrive at the studio chair.\n\n— ${shop.name} via Fade Masters`;
  const custHtml = wrapEmailHtml(
    `Booking Requested · ${shop.name}`,
    `<p>Hi <strong>${escapeEmailHtml(customer.name)}</strong>,</p>
     <p>We received your booking request at <strong>${escapeEmailHtml(shop.name)}</strong> (${escapeEmailHtml(shop.area)}, ${escapeEmailHtml(shop.city)}).</p>
     <div style="margin:14px 0;padding:14px 16px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;">
       <div><strong>Services:</strong> ${escapeEmailHtml(servicesLabel)}</div>
       <div><strong>Stylist:</strong> ${escapeEmailHtml(barberNamesLabel)}</div>
       <div><strong>Date &amp; Time:</strong> ${escapeEmailHtml(appt.date)} at ${escapeEmailHtml(appt.time)} (${Number(appt.duration_minutes) || 30} min)</div>
       <div><strong>Estimated Total:</strong> ₹${Number(appt.price) || 0}</div>
     </div>
     <div style="margin:14px 0;padding:12px 16px;border-radius:10px;background:#fef7e0;color:#111827;text-align:center;">
       <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#7c5e10;">Your 4-Digit Chair Check-in PIN</div>
       <strong style="font-size:26px;letter-spacing:0.25em;">${escapeEmailHtml(appt.checkin_code)}</strong>
     </div>`,
  );

  const custRes = await deliverEmail({
    to: customer.email,
    subject: `Booking & Check-in PIN (${appt.checkin_code}) — ${shop.name}`,
    kind: "booking_created",
    text: custText,
    html: custHtml,
    sensitive: true,
  });

  const barberResults = [];
  for (const { appt: bAppt, barber: bUser } of barberEntries) {
    await pauseMs(250);
    const amountLabel = bAppt.is_custom_cut ? "Custom Quote Pending" : `₹${bAppt.price}`;
    const barberText = `Hi ${bUser.name},\n\nNew booking request at ${shop.name}:\nCustomer: ${customer.name}\nServices: ${servicesLabel}\nDate & Time: ${bAppt.date} at ${bAppt.time}\nAmount: ${amountLabel}\n\nOpen your Barber Desk on Fade Masters to confirm this visit.`;
    const barberHtml = wrapEmailHtml(
      "New Client Booking Request",
      `<p>Hi <strong>${escapeEmailHtml(bUser.name)}</strong>,</p>
       <p><strong>${escapeEmailHtml(customer.name)}</strong> requested <strong>${escapeEmailHtml(servicesLabel)}</strong> on <strong>${escapeEmailHtml(bAppt.date)}</strong> at <strong>${escapeEmailHtml(bAppt.time)}</strong> (${escapeEmailHtml(amountLabel)}).</p>
       <p>Sign in to your Barber Desk to approve this slot.</p>`,
    );
    barberResults.push(
      await deliverEmail({
        to: bUser.email,
        subject: `New Booking: ${customer.name} · ${bAppt.date} ${bAppt.time}`,
        kind: "booking_alert",
        text: barberText,
        html: barberHtml,
      }),
    );
  }

  const ownerEmail = String(owner?.email || "").trim();
  const shouldEmailOwner = Boolean(owner && ownerEmail && !barberEmailsSet.has(ownerEmail.toLowerCase()));
  let ownerRes = { status: "skipped" };
  if (shouldEmailOwner) {
    await pauseMs(250);
    ownerRes = await deliverEmail({
      to: owner.email,
      subject: `[${shop.name}] New Booking: ${customer.name} (${appt.date} ${appt.time})`,
      kind: "booking_owner_alert",
      text: `Hi ${owner.name},\n\n${customer.name} booked ${servicesLabel} with ${barberNamesLabel} at ${shop.name} on ${appt.date} at ${appt.time} (₹${appt.price}).`,
      html: wrapEmailHtml(
        `New Booking · ${shop.name}`,
        `<p><strong>${escapeEmailHtml(customer.name)}</strong> booked <strong>${escapeEmailHtml(servicesLabel)}</strong> with <strong>${escapeEmailHtml(barberNamesLabel)}</strong> on ${escapeEmailHtml(appt.date)} at ${escapeEmailHtml(appt.time)} (₹${Number(appt.price) || 0}).</p>`,
      ),
    });
  }

  const primaryBarberRes = barberResults[0] || { status: "skipped" };
  return {
    ...custRes,
    customerStatus: custRes.status,
    barberStatus: primaryBarberRes.status,
    barberStatuses: barberResults.map((r) => r.status),
    barberError: barberResults.find((r) => r.error)?.error || "",
    ownerStatus: ownerRes.status,
  };
}

async function sendBookingStatusEmail(appointmentId, status) {
  const ctx = bookingEmailContext(appointmentId);
  if (!ctx || !ctx.customer || !ctx.shop || !ctx.barber) return;
  const { appt, shop, customer, barber, servicesLabel } = ctx;
  if (status === "confirmed" || status === "quote_accepted") {
    const tasks = [
      deliverEmail({
        to: customer.email,
        subject: `Confirmed: ${shop.name} on ${appt.date} at ${appt.time}`,
        kind: "booking_confirmed",
        text: `Hi ${customer.name},\n\nYour visit at ${shop.name} is confirmed for ${appt.date} at ${appt.time} with ${barber.name}.\nAddress: ${shop.address}\nCheck-in PIN: ${appt.checkin_code}\n\n— ${shop.name} via Fade Masters`,
        html: wrapEmailHtml(
          `Booking Confirmed · ${shop.name}`,
          `<p>Hi <strong>${escapeEmailHtml(customer.name)}</strong>, your chair is locked!</p>
           <p><strong>${escapeEmailHtml(servicesLabel)}</strong> with <strong>${escapeEmailHtml(barber.name)}</strong> on <strong>${escapeEmailHtml(appt.date)}</strong> at <strong>${escapeEmailHtml(appt.time)}</strong>.</p>
           <p><strong>Studio address:</strong> ${escapeEmailHtml(shop.address)}</p>
           <div style="margin:12px 0;padding:12px;border-radius:10px;background:#fef7e0;text-align:center;">
             <div style="font-size:11px;color:#7c5e10;">CHECK-IN PIN</div>
             <strong style="font-size:24px;letter-spacing:0.22em;">${escapeEmailHtml(appt.checkin_code)}</strong>
           </div>`,
        ),
        sensitive: true,
      }),
    ];
    if (status === "quote_accepted") {
      tasks.push(
        deliverEmail({
          to: barber.email,
          subject: `Quote Accepted (₹${appt.price}): ${customer.name} · ${appt.date} ${appt.time}`,
          kind: "booking_alert",
          text: `Hi ${barber.name},\n\n${customer.name} accepted your ₹${appt.price} custom cut quote at ${shop.name} for ${appt.date} at ${appt.time}. The appointment is now confirmed.`,
          html: wrapEmailHtml(
            "Custom Price Quote Accepted",
            `<p>Hi <strong>${escapeEmailHtml(barber.name)}</strong>,</p>
             <p><strong>${escapeEmailHtml(customer.name)}</strong> accepted your <strong>₹${Number(appt.price) || 0}</strong> custom cut quote for <strong>${escapeEmailHtml(appt.date)}</strong> at <strong>${escapeEmailHtml(appt.time)}</strong>. The slot is confirmed.</p>`,
          ),
        }),
      );
    }
    await Promise.all(tasks);
  } else if (status === "completed") {
    await deliverEmail({
      to: customer.email,
      subject: `Thank you for visiting ${shop.name}`,
      kind: "booking_completed",
      text: `Hi ${customer.name},\n\nThank you for visiting ${shop.name} (${servicesLabel}, ₹${appt.price}). View your GST invoice and leave a review in My Bookings.\n\n— Fade Masters`,
      html: wrapEmailHtml(
        `Visit Complete · ${shop.name}`,
        `<p>Hi <strong>${escapeEmailHtml(customer.name)}</strong>, thanks for grooming with <strong>${escapeEmailHtml(barber.name)}</strong>.</p>
         <p>Total billed: <strong>₹${Number(appt.price) || 0}</strong>. Open <strong>My Bookings</strong> to view your printable GST invoice or leave a verified rating.</p>`,
      ),
    });
  } else if (status === "cancelled_by_customer") {
    await deliverEmail({
      to: barber.email,
      subject: `Booking Cancelled: ${customer.name} (${appt.date} ${appt.time})`,
      kind: "booking_cancelled",
      text: `Hi ${barber.name},\n\n${customer.name} cancelled their ${servicesLabel} booking for ${appt.date} at ${appt.time}. Your slot is open again.`,
      html: wrapEmailHtml(
        "Booking Cancelled by Customer",
        `<p><strong>${escapeEmailHtml(customer.name)}</strong> cancelled ${escapeEmailHtml(servicesLabel)} for ${escapeEmailHtml(appt.date)} at ${escapeEmailHtml(appt.time)}. Your slot is open again.</p>`,
      ),
    });
  } else if (status === "cancelled_by_shop") {
    await deliverEmail({
      to: customer.email,
      subject: `Booking Update from ${shop.name}`,
      kind: "booking_cancelled",
      text: `Hi ${customer.name},\n\n${shop.name} had to cancel your ${appt.date} ${appt.time} slot. Please book another time on Fade Masters.`,
      html: wrapEmailHtml(
        "Appointment Cancelled",
        `<p>Hi <strong>${escapeEmailHtml(customer.name)}</strong>, <strong>${escapeEmailHtml(shop.name)}</strong> could not accommodate ${escapeEmailHtml(appt.date)} at ${escapeEmailHtml(appt.time)}. Explore another free slot anytime.</p>`,
      ),
    });
  } else if (status === "rescheduled") {
    await deliverEmail({
      to: barber.email,
      subject: `Rescheduled: ${customer.name} -> ${appt.date} ${appt.time}`,
      kind: "booking_rescheduled",
      text: `Hi ${barber.name},\n\n${customer.name} moved their ${servicesLabel} appointment to ${appt.date} at ${appt.time}. Please confirm on your Barber Desk.`,
      html: wrapEmailHtml(
        "Appointment Rescheduled",
        `<p><strong>${escapeEmailHtml(customer.name)}</strong> rescheduled ${escapeEmailHtml(servicesLabel)} to <strong>${escapeEmailHtml(appt.date)}</strong> at <strong>${escapeEmailHtml(appt.time)}</strong>.</p>`,
      ),
    });
  }
}

function addSseClient(userId, res) {
  if (!sseClients.has(userId)) sseClients.set(userId, new Set());
  sseClients.get(userId).add(res);
}

function removeSseClient(userId, res) {
  const set = sseClients.get(userId);
  if (!set) return;
  set.delete(res);
  if (!set.size) sseClients.delete(userId);
}

function emitEvent(userIds, event, payload = {}) {
  const data = JSON.stringify(payload);
  for (const userId of new Set(userIds.filter(Boolean))) {
    const clients = sseClients.get(userId);
    if (!clients) continue;
    for (const res of clients) {
      try {
        res.write(`event: ${event}\ndata: ${data}\n\n`);
      } catch {
        removeSseClient(userId, res);
      }
    }
  }
}

function pushNotification(userId, { title, body, kind = "info", bookingId = "" }) {
  if (!userId) return null;
  const id = randomId("notif");
  const createdAt = nowIso();
  db.prepare(
    "INSERT INTO notifications (id,user_id,title,body,kind,booking_id,read,created_at) VALUES (?,?,?,?,?,?,0,?)",
  ).run(id, userId, title, body, kind, bookingId, createdAt);
  const item = { id, title, body, kind, bookingId, read: false, createdAt };
  emitEvent([userId], "notification", item);
  return item;
}

const timeToMinutes = (hhmm) => {
  const [h, m] = String(hhmm || "00:00")
    .split(":")
    .map(Number);
  return h * 60 + m;
};

const minutesToTime = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

function parseJsonArray(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function shopRatingStats(shopId) {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS count, AVG(rating) AS avg FROM reviews WHERE shop_id=?",
    )
    .get(shopId);
  return {
    rating: row && row.count > 0 ? Number(row.avg).toFixed(1) : "New",
    reviews: row ? Number(row.count) : 0,
  };
}

function barberRatingStats(barberId) {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS count, AVG(rating) AS avg FROM reviews WHERE barber_id=?",
    )
    .get(barberId);
  return {
    rating: row && row.count > 0 ? Number(row.avg).toFixed(1) : "New",
    reviews: row ? Number(row.count) : 0,
  };
}

function isValidTimeSlot(hhmm) {
  return /^(?:0[8-9]|1[0-9]|2[0-1]):(?:00|30)$/.test(String(hhmm || ""));
}

const formatTime12h = (hhmm) => {
  const [h, m] = String(hhmm || "09:00").split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hr = h % 12 || 12;
  return `${hr}:${String(m || 0).padStart(2, "0")} ${ampm}`;
};

function computeAvailableSlots(shopRow, barberRow, date, durationMinutes = 30) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) return [];
  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  if (date < localToday) return [];
  const closedDays = parseJsonArray(shopRow.closed_days_json);
  const dayName = new Date(`${date}T12:00:00`)
    .toLocaleDateString("en-US", { weekday: "short" })
    .toLowerCase();
  if (closedDays.map((d) => String(d).toLowerCase()).includes(dayName)) return [];

  const profile = JSON.parse(barberRow.profile_json || "{}");
  const offDates = Array.isArray(profile.offDates) ? profile.offDates : [];
  if (offDates.includes(date)) return [];

  const shopOpen = timeToMinutes(shopRow.open_time || "09:00");
  const shopClose = timeToMinutes(shopRow.close_time || "20:30");
  const shiftStart = profile.shiftStart
    ? timeToMinutes(profile.shiftStart)
    : shopOpen;
  const shiftEnd = profile.shiftEnd ? timeToMinutes(profile.shiftEnd) : shopClose;
  const startMin = Math.max(shopOpen, shiftStart, 8 * 60);
  const endMin = Math.min(shopClose, shiftEnd, 22 * 60);
  const duration = Math.max(15, Math.min(480, Number(durationMinutes) || 30));

  const hasBreak =
    /^\d{2}:\d{2}$/.test(String(profile.breakStart || "")) &&
    /^\d{2}:\d{2}$/.test(String(profile.breakEnd || "")) &&
    timeToMinutes(profile.breakStart) < timeToMinutes(profile.breakEnd);
  const breakStartMin = hasBreak ? timeToMinutes(profile.breakStart) : -1;
  const breakEndMin = hasBreak ? timeToMinutes(profile.breakEnd) : -1;

  const existing = db
    .prepare(
      "SELECT id, time, duration_minutes FROM appointments WHERE shop_id=? AND barber_id=? AND date=? AND status<>'cancelled'",
    )
    .all(shopRow.id, barberRow.id, date)
    .map((row) => {
      const s = timeToMinutes(row.time);
      return {
        id: row.id,
        start: s,
        end: s + Math.max(30, Number(row.duration_minutes) || 30),
      };
    });

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const slots = [];
  for (let t = startMin; t + duration <= endMin; t += 30) {
    if (date === localToday && t <= nowMinutes + 15) continue;
    const candidateEnd = t + duration;
    if (hasBreak && t < breakEndMin && candidateEnd > breakStartMin) continue;
    const overlaps = existing.some(
      (item) => t < item.end && candidateEnd > item.start,
    );
    if (!overlaps) slots.push(minutesToTime(t));
  }
  return slots;
}

function shopAvailabilitySummary(shopRow) {
  const barbers = db
    .prepare(
      `SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id
       WHERE bs.shop_id=? AND u.role='barber' AND u.active=1`,
    )
    .all(shopRow.id);
  if (!barbers.length) {
    return {
      nextSlotLabel: "No stylists active",
      nextSlotDate: "",
      nextSlotTime: "",
      waitMinutes: null,
      freeStylistsNow: 0,
    };
  }
  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const tmrDateObj = new Date(now.getTime() + 86400000 - now.getTimezoneOffset() * 60000);
  const localTomorrow = tmrDateObj.toISOString().slice(0, 10);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const todayMap = barbers.map((b) => computeAvailableSlots(shopRow, b, localToday, 30));
  const todayEarliest = todayMap
    .map((slots) => slots[0])
    .filter(Boolean)
    .sort()[0];
  if (todayEarliest) {
    const earliestMin = timeToMinutes(todayEarliest);
    const waitMinutes = Math.max(0, earliestMin - nowMin);
    const freeStylistsNow = todayMap.filter(
      (slots) => slots[0] && timeToMinutes(slots[0]) <= earliestMin + 30,
    ).length;
    return {
      nextSlotLabel: `Today ${formatTime12h(todayEarliest)}`,
      nextSlotDate: localToday,
      nextSlotTime: todayEarliest,
      waitMinutes,
      freeStylistsNow,
    };
  }

  const tmrMap = barbers.map((b) => computeAvailableSlots(shopRow, b, localTomorrow, 30));
  const tmrEarliest = tmrMap
    .map((slots) => slots[0])
    .filter(Boolean)
    .sort()[0];
  if (tmrEarliest) {
    return {
      nextSlotLabel: `Tomorrow ${formatTime12h(tmrEarliest)}`,
      nextSlotDate: localTomorrow,
      nextSlotTime: tmrEarliest,
      waitMinutes: null,
      freeStylistsNow: tmrMap.filter((s) => s[0] === tmrEarliest).length,
    };
  }
  return {
    nextSlotLabel: "Check calendar slots",
    nextSlotDate: "",
    nextSlotTime: "",
    waitMinutes: null,
    freeStylistsNow: 0,
  };
}

function fuzzyMatchScore(haystack, query) {
  const h = String(haystack || "").toLowerCase();
  const q = String(query || "")
    .trim()
    .toLowerCase();
  if (!q) return 1;
  if (h.includes(q)) return 3;
  const tokens = q.split(/\s+/).filter(Boolean);
  let score = 0;
  for (const token of tokens) {
    if (h.includes(token)) {
      score += 2;
      continue;
    }
    if (token.length >= 4) {
      const words = h.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
      for (const word of words) {
        if (Math.abs(word.length - token.length) > 2) continue;
        let diff = 0;
        const maxLen = Math.max(word.length, token.length);
        for (let i = 0; i < maxLen; i += 1) {
          if (word[i] !== token[i]) diff += 1;
          if (diff > 2) break;
        }
        if (diff <= 2) {
          score += 1;
          break;
        }
      }
    }
  }
  return score;
}

function requireText(value, label, max = 160, minimum = 1) {
  if (typeof value !== "string")
    throw new HttpError(400, `${label} is required.`);
  const clean = value.trim();
  if (clean.length < minimum || clean.length > max)
    throw new HttpError(400, `${label} must be ${minimum}-${max} characters.`);
  return clean;
}

function optionalText(value, label, max = 500) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string" || value.trim().length > max)
    throw new HttpError(400, `${label} is too long.`);
  return value.trim();
}

function validEmail(value) {
  const email = requireText(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new HttpError(400, "Enter a valid email address.");
  return email;
}

function validPassword(value) {
  if (typeof value !== "string" || value.length < 10 || value.length > 200) {
    throw new HttpError(400, "Password must be at least 10 characters.");
  }
  return value;
}

function passwordRecord(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return { salt: salt.toString("hex"), hash: hash.toString("hex") };
}

function verifyPassword(password, saltHex, hashHex) {
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(
    String(password || ""),
    Buffer.from(saltHex, "hex"),
    expected.length,
  );
  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
}

function ensureReferralCode(row) {
  if (!row?.id) return "";
  if (row.referral_code) return row.referral_code;
  const cleanName = String(row.name || "FM").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 4) || "FM";
  const code = `${cleanName}${crypto.randomInt(1000, 9999)}`;
  db.prepare("UPDATE users SET referral_code=? WHERE id=?").run(code, row.id);
  row.referral_code = code;
  return code;
}

function createUser({
  id = null,
  role,
  name,
  email,
  password,
  phone = "",
  gender = "",
  preferredBarberGender = "any",
  location = "",
  region = "",
  employeeId = null,
  ownerId = null,
  referredBy = "",
  profile = {},
}) {
  const record = passwordRecord(validPassword(password));
  const userId = id || randomId(role);
  const cleanName = String(name || "FM").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 4) || "FM";
  const referralCode = `${cleanName}${crypto.randomInt(1000, 9999)}`;
  db.prepare(
    `
    INSERT INTO users (id,role,name,email,email_lc,phone,password_salt,password_hash,gender,barber_preference,location,region,employee_id,owner_id,referral_code,referred_by,profile_json,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `,
  ).run(
    userId,
    role,
    name,
    email,
    email.toLowerCase(),
    phone,
    record.salt,
    record.hash,
    gender,
    preferredBarberGender,
    location,
    region,
    employeeId,
    ownerId,
    referralCode,
    referredBy || "",
    JSON.stringify(profile),
    nowIso(),
  );
  if (role === "owner")
    db.prepare("INSERT INTO owner_settings (owner_id) VALUES (?)").run(userId);
  return sqlUser.get(userId);
}

function userView(row) {
  const profile = JSON.parse(row.profile_json || "{}");
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    email: row.email,
    phone: row.phone,
    gender: row.gender,
    preferredBarberGender: row.barber_preference,
    location: row.location,
    state: row.region,
    employeeId: row.employee_id,
    ownerId: row.owner_id,
    active: Boolean(row.active),
    loyaltyPoints: Number(row.loyalty_points) || 0,
    referralCode: ensureReferralCode(row),
    delayBufferMinutes:
      row.delay_buffer_date === localTodayIso() ? Number(row.delay_buffer_minutes) || 0 : 0,
    ...profile,
    photo: row.photo || profile.photo || "",
  };
}

function parseCookies(req) {
  const cookies = {};
  for (const item of String(req?.headers?.cookie || "").split(";")) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const index = trimmed.indexOf("=");
    if (index <= 0) continue;
    const key = trimmed.slice(0, index).trim();
    const rawVal = trimmed.slice(index + 1);
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function currentUser(req) {
  const cookies = parseCookies(req);
  const token = cookies.fm_session;
  if (!token) return null;
  const row = db
    .prepare(
      `
    SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id
    WHERE sessions.token_hash=? AND sessions.expires_at>? AND users.active=1
  `,
    )
    .get(sha256(token), Date.now());
  return row || null;
}

function requireRole(user, roles) {
  if (!user) throw new HttpError(401, "Please sign in to continue.");
  if (!roles.includes(user.role))
    throw new HttpError(403, "This account cannot perform that action.");
  return user;
}

function clientIp(req) {
  if (process.env.TRUST_PROXY === "1") {
    const parts = String(req?.headers?.["x-forwarded-for"] || "")
      .split(",")
      .map((part) => part.trim())
      .filter((part) => net.isIP(part) !== 0);
    if (parts.length) return parts[0].slice(0, 64);
  }
  return req?.socket?.remoteAddress || "unknown";
}

function isSecureRequest(req) {
  if (process.env.COOKIE_SECURE === "1" || process.env.NODE_ENV === "production") {
    return true;
  }
  if (process.env.TRUST_PROXY === "1") {
    const proto = String(req?.headers?.["x-forwarded-proto"] || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    if (proto === "https") return true;
  }
  return false;
}

function isDemoSeedAllowed() {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_SEED === "1";
}

function boundedMapSet(bucket, key, value, maxSize) {
  if (!bucket.has(key)) {
    while (bucket.size >= maxSize) {
      const oldestKey = bucket.keys().next().value;
      if (oldestKey === undefined) break;
      bucket.delete(oldestKey);
    }
  }
  bucket.set(key, value);
}

function enforceRateLimit(bucket, key, maxHits, windowMs, message) {
  const now = Date.now();
  const record = bucket.get(key);
  if (!record || now - record.startedAt >= windowMs) {
    boundedMapSet(bucket, key, { startedAt: now, count: 1 }, 5000);
    return;
  }
  if (record.count >= maxHits) {
    throw new HttpError(429, message);
  }
  record.count += 1;
}

function authAttemptKey(req, identifier) {
  return `${clientIp(req)}:${identifier.toLowerCase()}`;
}

function checkAuthRateLimit(key) {
  const now = Date.now();
  const record = authFailures.get(key);
  if (record && now - record.startedAt < 15 * 60 * 1000 && record.count >= 8) {
    throw new HttpError(
      429,
      "Too many sign-in attempts. Try again in 15 minutes.",
    );
  }
  if (record && now - record.startedAt >= 15 * 60 * 1000)
    authFailures.delete(key);
}

function recordAuthFailure(key) {
  const now = Date.now();
  const record = authFailures.get(key);
  if (!record || now - record.startedAt >= 15 * 60 * 1000) {
    boundedMapSet(authFailures, key, { startedAt: now, count: 1 }, 5000);
  } else {
    record.count += 1;
  }
}

function transaction(action) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = action();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    if (String(error.message).includes("UNIQUE constraint failed"))
      throw new HttpError(
        409,
        "That email, employee ID, or appointment slot is already in use.",
      );
    throw error;
  }
}

function audienceFor(service) {
  if (["male", "female", "all"].includes(service.audience))
    return service.audience;
  const id = String(service.id || "");
  const category = String(service.category || "").toLowerCase();
  if (
    [
      "haircut",
      "fade",
      "taper",
      "texturedcrop",
      "frenchcrop",
      "buzz",
      "pompadour",
      "colour",
      "beardshape",
      "boxedbeard",
      "stubble",
      "hotshave",
      "beardtrim",
      "cutbeard",
      "grooming",
      "mens_keratin",
      "mens_charcoal_facial",
      "mens_detan",
      "mens_scalp_ritual",
      "mens_pedicure",
      "mens_groom_vip",
    ].includes(id) ||
    category === "beard"
  )
    return "male";
  if (
    [
      "layercut",
      "wolfcut",
      "butterflycut",
      "curtainfringe",
      "blowdry",
      "haircolor",
      "threading",
      "browdesign",
      "waxing",
      "fullarmswax",
      "manicure",
      "pedicure",
      "nailart",
      "nailextensions",
      "deepcleanse",
      "makeup",
      "bridaltrial",
      "partyhair",
      "bodypolish",
      "womens_hydrafacial",
      "womens_balayage",
      "womens_keratin",
      "womens_spapedi",
      "womens_ricawax",
      "womens_bridal_lounge",
    ].includes(id) ||
    ["threading", "waxing", "nails", "makeup", "bridal"].includes(category)
  )
    return "female";
  return "all";
}

function serviceRecord(serviceId, shopId) {
  const base = catalogById.get(serviceId);
  if (base) {
    const assigned = db
      .prepare(
        "SELECT price FROM shop_services WHERE shop_id=? AND service_id=?",
      )
      .get(shopId, serviceId);
    if (!assigned) return null;
    return { ...base, price: assigned.price };
  }
  const custom = db
    .prepare(
      `
    SELECT custom_services.*, shop_services.price AS assigned_price
    FROM custom_services JOIN shop_services ON shop_services.service_id=custom_services.id
    WHERE custom_services.id=? AND custom_services.shop_id=? AND shop_services.shop_id=?
  `,
    )
    .get(serviceId, shopId, shopId);
  return custom ? { ...custom, price: custom.assigned_price } : null;
}

function shopServices(shopId) {
  return db
    .prepare(
      `
    SELECT ss.service_id AS id, ss.price, c.name, c.category, c.duration, c.description, c.audience
    FROM shop_services ss JOIN catalog_services c ON c.id=ss.service_id WHERE ss.shop_id=?
    UNION ALL
    SELECT cs.id, ss.price, cs.name, cs.category, cs.duration, cs.description, cs.audience
    FROM shop_services ss JOIN custom_services cs ON cs.id=ss.service_id WHERE ss.shop_id=?
  `,
    )
    .all(shopId, shopId);
}

function seedDemoMarketplace() {
  const demoOwnerId = "owner-demo-showcase";
  const randSecret = () => `${crypto.randomBytes(12).toString("hex")}A1!`;
  if (!sqlUser.get(demoOwnerId)) {
    createUser({
      id: demoOwnerId,
      role: "owner",
      name: "Noir Studio Group",
      email: `partner-${crypto.randomBytes(4).toString("hex")}@sample-fademasters.local`,
      password: randSecret(),
      location: "Bengaluru",
      region: "Karnataka",
    });
  }
  const createDemoBarber = (id, name, employeeId, specialty, gender, tier, photo) => {
    if (sqlUser.get(id)) return;
    createUser({
      id,
      role: "barber",
      name,
      email: `${id}@sample-fademasters.local`,
      password: randSecret(),
      gender,
      employeeId,
      ownerId: demoOwnerId,
      profile: {
        specialty,
        tier,
        base: 24000,
        commission: 4000,
        photo,
        shiftStart: "09:00",
        shiftEnd: "21:00",
        breakStart: "13:30",
        breakEnd: "14:00",
        offDates: [],
        duties: "Walk-in & booked studio sessions",
      },
    });
  };
  createDemoBarber("barber-demo-aarav", "Aarav Rao", "FM-DEMO-101", "Skin fades, royal beard sculpt", "male", "specialist", "/assets/images/mens-fade-haircut.jpg");
  createDemoBarber("barber-demo-kabir", "Kabir Mehta", "FM-DEMO-102", "Charcoal facials, keratin & scalp spa", "male", "regular", "/assets/images/mens-facial-spa.jpg");
  createDemoBarber("barber-demo-meera", "Meera Nair", "FM-DEMO-201", "Butterfly layers, balayage & silk keratin", "female", "specialist", "/assets/images/womens-hair-styling.jpg");
  createDemoBarber("barber-demo-zoya", "Zoya Khan", "FM-DEMO-202", "Hydra-glow facials, bridal glam & gel nails", "female", "specialist", "/assets/images/womens-bridal-makeup.jpg");

  const upsertShop = (s) => {
    db.prepare(
      `INSERT OR IGNORE INTO shops (id,owner_id,name,city,area,region,address,phone,description,photo,work_photos_json,lat,lng,open,open_time,close_time,closed_days_json,tag,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(
      s.id,
      demoOwnerId,
      s.name,
      s.city,
      s.area,
      s.region,
      s.address,
      s.phone,
      s.description,
      s.photo,
      JSON.stringify(s.workPhotos),
      s.lat,
      s.lng,
      "09:00–21:00 · Daily",
      "09:00",
      "21:00",
      "[]",
      "Sample studio",
      nowIso(),
    );
    const insSvc = db.prepare("INSERT OR IGNORE INTO shop_services (shop_id,service_id,price) VALUES (?,?,?)");
    for (const sid of s.services) {
      const cat = catalogById.get(sid);
      if (cat) insSvc.run(s.id, sid, cat.price);
    }
    const insBar = db.prepare("INSERT OR IGNORE INTO barber_shops (shop_id,barber_id) VALUES (?,?)");
    for (const bid of s.barbers) insBar.run(s.id, bid);
  };

  upsertShop({
    id: "shop-demo-apex",
    name: "Apex Noir — Men's Grooming Club",
    city: "Bengaluru",
    area: "Indiranagar",
    region: "Karnataka",
    address: "100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru",
    phone: "+91 80 4120 7788",
    description: "Noir & gold flagship men's grooming club offering zero-gap skin fades, eucalyptus hot-towel beard rituals, charcoal detox facials, and scalp spa suites.",
    photo: "/assets/images/mens-fade-haircut.jpg",
    workPhotos: ["/assets/images/mens-beard-shave.jpg", "/assets/images/mens-facial-spa.jpg", "/assets/images/salon-lounge-cover.jpg"],
    lat: 12.9784,
    lng: 77.6408,
    services: [
      "fade", "taper", "texturedcrop", "beardshape", "hotshave",
      "mens_keratin", "mens_charcoal_facial", "mens_detan", "mens_scalp_ritual", "mens_pedicure", "mens_groom_vip", "headmassage",
    ],
    barbers: ["barber-demo-aarav", "barber-demo-kabir"],
  });

  upsertShop({
    id: "shop-demo-aurum",
    name: "Aurum Luxe — Women's & Unisex Atelier",
    city: "Mumbai",
    area: "Bandra West",
    region: "Maharashtra",
    address: "16th Road, Pali Hill, Bandra West, Mumbai",
    phone: "+91 22 2600 9911",
    description: "Sunlit designer salon with private women's beauty suites, hydra-glow facial rooms, rose-quartz spa pedicures, balayage bar, and bridal HD glam.",
    photo: "/assets/images/womens-hair-styling.jpg",
    workPhotos: ["/assets/images/womens-facial-glow.jpg", "/assets/images/womens-nails-pedicure.jpg", "/assets/images/womens-bridal-makeup.jpg"],
    lat: 19.0607,
    lng: 72.8305,
    services: [
      "layercut", "butterflycut", "blowdry", "threading", "manicure", "nailart", "bridaltrial",
      "womens_hydrafacial", "womens_balayage", "womens_keratin", "womens_spapedi", "womens_ricawax", "womens_bridal_lounge", "cleanup",
    ],
    barbers: ["barber-demo-meera", "barber-demo-zoya"],
  });

  db.prepare(
    "INSERT OR IGNORE INTO promotions (id,owner_id,shop_id,name,discount,code,min_spend,ends,description) VALUES (?,?,?,?,?,?,?,?,?)",
  ).run("promo-demo-noir", demoOwnerId, "shop-demo-apex", "Men's Lounge Welcome", 20, "NOIR20", 300, "", "20% off Men's fades, facials & groom combos above ₹300");
  db.prepare(
    "INSERT OR IGNORE INTO promotions (id,owner_id,shop_id,name,discount,code,min_spend,ends,description) VALUES (?,?,?,?,?,?,?,?,?)",
  ).run("promo-demo-glow", demoOwnerId, "shop-demo-aurum", "Aurum Glow Special", 25, "GLOW25", 500, "", "25% off Hydra-Glow facials, keratin & spa pedicure above ₹500");

  const custId = "cust-demo-reviewer";
  if (!sqlUser.get(custId)) {
    createUser({
      id: custId,
      role: "customer",
      name: "Ananya Verma",
      email: "reviewer@sample-fademasters.local",
      password: randSecret(),
      gender: "nonbinary",
      location: "Bengaluru",
      region: "Karnataka",
    });
  }
  const pastDay = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  db.prepare(
    `INSERT OR IGNORE INTO appointments (id,shop_id,customer_id,barber_id,service_id,services_json,duration_minutes,date,time,status,payment_status,payment_method,subtotal,discount_amount,promo_code,price,note,checkin_code,created_at)
     VALUES (?,?,?,?,?,?,45,?,?,'completed','recorded','at_salon',349,0,'',349,'Sample review visit','1234',?)`,
  ).run("visit-demo-1", "shop-demo-apex", custId, "barber-demo-aarav", "fade", '["fade"]', pastDay, "11:00", nowIso());
  db.prepare(
    `INSERT OR IGNORE INTO reviews (id,shop_id,barber_id,customer_id,appointment_id,rating,hygiene_rating,punctuality_rating,comment,tags_json,created_at)
     VALUES (?,?,?,?,?,5,5,5,?,?,?)`,
  ).run("rev-demo-1", "shop-demo-apex", "barber-demo-aarav", custId, "visit-demo-1", "Ultra-clean charcoal suite, hot towel finish and sharp zero fade.", '["Clean tools","Great fade","On time"]', nowIso());

  db.prepare(
    `INSERT OR IGNORE INTO appointments (id,shop_id,customer_id,barber_id,service_id,services_json,duration_minutes,date,time,status,payment_status,payment_method,subtotal,discount_amount,promo_code,price,note,checkin_code,created_at)
     VALUES (?,?,?,?,?,?,60,?,?,'completed','recorded','upi_intent',1499,0,'',1499,'Sample review visit','5678',?)`,
  ).run("visit-demo-2", "shop-demo-aurum", custId, "barber-demo-meera", "womens_hydrafacial", '["womens_hydrafacial"]', pastDay, "15:00", nowIso());
  db.prepare(
    `INSERT OR IGNORE INTO reviews (id,shop_id,barber_id,customer_id,appointment_id,rating,hygiene_rating,punctuality_rating,comment,tags_json,created_at)
     VALUES (?,?,?,?,?,5,5,5,?,?,?)`,
  ).run("rev-demo-2", "shop-demo-aurum", "barber-demo-meera", custId, "visit-demo-2", "Private women's wing felt serene and the hydra-glow facial was spotless.", '["Clean tools","Friendly staff","On time"]', nowIso());
}

function shopView(row) {
  const serviceRows = shopServices(row.id);
  const staff = db
    .prepare(
      "SELECT barber_id FROM barber_shops WHERE shop_id=? ORDER BY barber_id",
    )
    .all(row.id)
    .map((item) => item.barber_id);
  const priceMap = Object.fromEntries(
    serviceRows.map((service) => [service.id, service.price]),
  );
  const ratingStats = shopRatingStats(row.id);
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    city: row.city,
    area: row.area,
    region: row.region,
    address: row.address,
    phone: row.phone,
    description: row.description,
    photo: row.photo,
    workPhotos: JSON.parse(row.work_photos_json || "[]"),
    lat: row.lat,
    lng: row.lng,
    open: row.open,
    openTime: row.open_time || "09:00",
    closeTime: row.close_time || "20:30",
    closedDays: parseJsonArray(row.closed_days_json),
    audience: ["male", "female", "unisex"].includes(row.audience) ? row.audience : "unisex",
    tag: row.tag,
    directoryId: row.directory_id || "",
    pincode: row.pincode || "",
    claimStatus: row.claim_status || "verified",
    claimProof: row.claim_proof || "",
    rating: ratingStats.rating,
    reviews: ratingStats.reviews,
    isDemo: row.tag === "Sample studio",
    availability: shopAvailabilitySummary(row),
    happyHour: {
      enabled: Boolean(row.happy_hour_enabled),
      discount: Number(row.happy_hour_discount) || 20,
      days: parseJsonArray(row.happy_hour_days),
      start: row.happy_hour_start || "12:00",
      end: row.happy_hour_end || "16:00",
    },
    hygieneVerifiedAt: row.hygiene_verified_at || "",
    hygieneVerifiedToday: String(row.hygiene_verified_at || "").slice(0, 10) === localTodayIso(),
    hygieneChecklist: parseJsonArray(row.hygiene_checklist_json),
    pricingRules: {
      tierPricingEnabled: Boolean(row.tier_pricing_enabled),
      tierSurchargeSpecialist: Number(row.tier_surcharge_specialist ?? 100),
      peakTokenEnabled: Boolean(row.peak_token_enabled),
      peakTokenAmount: Number(row.peak_token_amount ?? 50),
      homeVisitEnabled: Boolean(row.home_visit_enabled),
      homeVisitFee: Number(row.home_visit_fee ?? 299),
    },
    services: serviceRows.map((service) => service.id),
    servicePrices: priceMap,
    barberIds: staff,
  };
}

function publicBarberView(row) {
  const full = userView(row);
  return {
    id: full.id,
    role: "barber",
    name: full.name,
    gender: full.gender,
    location: full.location,
    state: full.state,
    ownerId: full.ownerId,
    active: full.active,
    delayBufferMinutes: full.delayBufferMinutes,
    specialty: full.specialty || "",
    tier: full.tier || "regular",
    initials: full.initials || "",
    photo: full.photo || "",
    workPhotos: Array.isArray(full.workPhotos) ? full.workPhotos : [],
    duties: full.duties || "",
    shiftStart: full.shiftStart || "",
    shiftEnd: full.shiftEnd || "",
    breakStart: full.breakStart || "",
    breakEnd: full.breakEnd || "",
  };
}

function barberRows(viewer = null) {
  return db
    .prepare(
      "SELECT * FROM users WHERE role='barber' AND active=1 ORDER BY name",
    )
    .all()
    .map((row) => {
      const canSeePrivate =
        viewer &&
        ((viewer.role === "owner" && row.owner_id === viewer.id) ||
          (viewer.role === "barber" && row.id === viewer.id));
      const barber = canSeePrivate ? userView(row) : publicBarberView(row);
      const shops = db
        .prepare(
          "SELECT shop_id FROM barber_shops WHERE barber_id=? ORDER BY shop_id",
        )
        .all(row.id);
      const stats = barberRatingStats(row.id);
      return {
        ...barber,
        rating: stats.rating,
        reviews: stats.reviews,
        shopId: shops[0]?.shop_id || "",
        shopIds: shops.map((item) => item.shop_id),
      };
    });
}

function audienceAllows(customer, service) {
  const audience = audienceFor(service);
  return (
    audience === "all" ||
    customer.gender === "nonbinary" ||
    customer.gender === "unspecified" ||
    customer.gender === audience
  );
}

function appointmentRows(user) {
  let rows;
  if (!user) return [];
  if (user.role === "customer") {
    rows = db
      .prepare(
        `
      SELECT a.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
             r.id AS review_id, r.rating AS review_rating
      FROM appointments a
      JOIN users u ON u.id=a.customer_id
      LEFT JOIN reviews r ON r.appointment_id=a.id
      WHERE a.customer_id=? ORDER BY a.date,a.time
    `,
      )
      .all(user.id);
  } else if (user.role === "barber") {
    rows = db
      .prepare(
        `
      SELECT a.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
             r.id AS review_id, r.rating AS review_rating
      FROM appointments a
      JOIN users u ON u.id=a.customer_id
      LEFT JOIN reviews r ON r.appointment_id=a.id
      WHERE a.barber_id=? ORDER BY a.date,a.time
    `,
      )
      .all(user.id);
  } else {
    rows = db
      .prepare(
        `
      SELECT a.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
             r.id AS review_id, r.rating AS review_rating
      FROM appointments a
      JOIN users u ON u.id=a.customer_id
      JOIN shops s ON s.id=a.shop_id
      LEFT JOIN reviews r ON r.appointment_id=a.id
      WHERE s.owner_id=? ORDER BY a.date,a.time
    `,
      )
      .all(user.id);
  }
  return rows.map((row) => {
    const serviceIds = parseJsonArray(row.services_json);
    const displayCustomer =
      row.is_walkin && row.walkin_name ? row.walkin_name : row.customer_name;
    const displayPhone =
      row.is_walkin && row.walkin_phone ? row.walkin_phone : row.customer_phone || "";
    const custProfile = (() => {
      try {
        const custUser = db.prepare("SELECT profile_json FROM users WHERE id=?").get(row.customer_id);
        return JSON.parse(custUser?.profile_json || "{}");
      } catch {
        return {};
      }
    })();
    const lastStyleForBarber = custProfile?.styleNotes?.[row.barber_id]?.note || "";
    return {
      id: row.id,
      shopId: row.shop_id,
      serviceId: row.service_id,
      serviceIds: serviceIds.length ? serviceIds : [row.service_id],
      durationMinutes: Number(row.duration_minutes) || 30,
      guestCount: Number(row.guest_count) || 1,
      groupLabel: row.group_label || "",
      barberId: row.barber_id,
      customer: displayCustomer,
      customerPhone: user.role === "barber" || user.role === "owner" ? displayPhone : "",
      email: row.is_walkin ? "walkin@salon.local" : row.customer_email,
      date: row.date,
      time: row.time,
      status: row.status,
      paymentStatus:
        row.payment_status === "recorded" ? "paid" : row.payment_status,
      paymentMethod: row.payment_method || "at_salon",
      paymentRef: row.payment_ref || "",
      subtotal: Number(row.subtotal) || Number(row.price),
      discountAmount: Number(row.discount_amount) || 0,
      promoCode: row.promo_code || "",
      price: row.price,
      membershipBenefit: row.membership_benefit,
      note: row.note,
      checkinCode:
        user.role === "customer" ? row.checkin_code || "" : "",
      hasCheckinCode: Boolean(row.checkin_code),
      checkedInAt: row.checked_in_at || "",
      arrivedAt: row.arrived_at || "",
      arrivalMethod: row.arrival_method || "",
      etaDelayMinutes: Number(row.eta_delay_minutes) || 0,
      onMyWayAt: row.on_my_way_at || "",
      holdUntil: row.hold_until || "",
      holdMinutes: Number(row.hold_minutes) || 0,
      completedAt: row.completed_at || "",
      actualMinutes: Number(row.actual_minutes) || 0,
      noShow: Boolean(row.no_show),
      isWalkin: Boolean(row.is_walkin),
      styleNote: row.style_note || "",
      lastStyleNote: lastStyleForBarber,
      bumpedFromTime: row.bumped_from_time || "",
      lateRecoveryStatus: row.late_recovery_status || "",
      loyaltyPointsAwarded: Number(row.loyalty_points_awarded) || 0,
      loyaltyDiscountUsed: Number(row.loyalty_discount_used) || 0,
      happyHourDiscount: Number(row.happy_hour_discount) || 0,
      splitGroupId: row.split_group_id || "",
      referencePhoto: row.reference_photo || "",
      referenceLabel: row.reference_label || "",
      tipAmount: Number(row.tip_amount) || 0,
      isHomeVisit: Boolean(row.is_home_visit),
      homeAddress: row.home_address || "",
      travelFee: Number(row.travel_fee) || 0,
      peakTokenAmount: Number(row.peak_token_amount) || 0,
      tierSurcharge: Number(row.tier_surcharge) || 0,
      packId: row.pack_id || "",
      isCustomCut: Boolean(row.is_custom_cut),
      customPriceStatus: row.custom_price_status || "",
      customQuoteNote: row.custom_quote_note || "",
      queueInfo:
        user.role === "customer" && row.status === "confirmed"
          ? computeLiveQueueForAppointment(row)
          : null,
      reviewed: Boolean(row.review_id),
      reviewRating: row.review_rating || null,
    };
  });
}

function localTodayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function ensureShopCheckinSecret(shopRow) {
  if (!shopRow?.id) return "";
  if (shopRow.checkin_secret) return shopRow.checkin_secret;
  const secret = crypto.randomBytes(12).toString("hex");
  db.prepare("UPDATE shops SET checkin_secret=? WHERE id=?").run(secret, shopRow.id);
  shopRow.checkin_secret = secret;
  return secret;
}

function dailyShopDeskCode(shopRow, dateStr = localTodayIso()) {
  const secret = ensureShopCheckinSecret(shopRow);
  const hex = crypto.createHmac("sha256", secret).update(`desk:${dateStr}`).digest("hex");
  return String((parseInt(hex.slice(0, 8), 16) % 9000) + 1000);
}

function shopQrToken(shopRow) {
  const secret = ensureShopCheckinSecret(shopRow);
  return crypto.createHmac("sha256", secret).update(`qr-v1:${shopRow.id}`).digest("hex").slice(0, 16);
}

function computeBarberServiceStats() {
  const rows = db
    .prepare(
      `
      SELECT a.barber_id, a.service_id, a.shop_id, a.actual_minutes, a.guest_count, a.duration_minutes
      FROM appointments a
      WHERE a.status='completed' AND a.actual_minutes >= 3 AND a.actual_minutes <= 240
    `,
    )
    .all();

  const grouped = new Map();
  const byBarberOverall = new Map();
  for (const r of rows) {
    const perGuest = Math.max(
      3,
      Math.round(Number(r.actual_minutes) / Math.max(1, Number(r.guest_count) || 1)),
    );
    const key = `${r.barber_id}::${r.service_id}`;
    if (!grouped.has(key)) grouped.set(key, { barberId: r.barber_id, serviceId: r.service_id, samples: [] });
    grouped.get(key).samples.push(perGuest);

    if (!byBarberOverall.has(r.barber_id)) byBarberOverall.set(r.barber_id, { deltas: [], samples: [] });
    const listedPerGuest = Math.max(
      10,
      Math.round((Number(r.duration_minutes) || 30) / Math.max(1, Number(r.guest_count) || 1)),
    );
    byBarberOverall.get(r.barber_id).deltas.push(perGuest - listedPerGuest);
    byBarberOverall.get(r.barber_id).samples.push(perGuest);
  }

  const byBarberService = {};
  for (const [key, entry] of grouped.entries()) {
    if (entry.samples.length < 3) continue;
    const avgMinutes = Math.round(
      entry.samples.reduce((sum, n) => sum + n, 0) / entry.samples.length,
    );
    const catSvc = catalogById.get(entry.serviceId);
    const listed = Number(catSvc?.duration) || 30;
    const speedTag =
      avgMinutes <= Math.round(listed * 0.8)
        ? "express"
        : avgMinutes >= Math.round(listed * 1.15)
          ? "detail"
          : "ontime";
    byBarberService[key] = {
      barberId: entry.barberId,
      serviceId: entry.serviceId,
      avgMinutes,
      listedMinutes: listed,
      sampleCount: entry.samples.length,
      speedTag,
    };
  }

  const barberSummary = {};
  for (const [barberId, info] of byBarberOverall.entries()) {
    if (info.samples.length < 3) continue;
    const avgDelta = Math.round(
      info.deltas.reduce((s, d) => s + d, 0) / info.deltas.length,
    );
    const avgMinutes = Math.round(
      info.samples.reduce((s, m) => s + m, 0) / info.samples.length,
    );
    barberSummary[barberId] = {
      avgMinutes,
      avgDelta,
      sampleCount: info.samples.length,
      speedTag: avgDelta <= -4 ? "express" : avgDelta >= 4 ? "detail" : "ontime",
    };
  }
  return { byBarberService, barberSummary };
}

function computeLiveQueueForAppointment(row) {
  const sameDayRows = db
    .prepare(
      `
      SELECT id, time, duration_minutes, status, checked_in_at, service_id, guest_count
      FROM appointments
      WHERE barber_id=? AND date=? AND id<>? AND status IN ('pending','confirmed','in_progress')
      ORDER BY time ASC
    `,
    )
    .all(row.barber_id, row.date, row.id);

  const ahead = sameDayRows.filter(
    (other) => other.status === "in_progress" || String(other.time) < String(row.time),
  );
  const inChair = sameDayRows.find((other) => other.status === "in_progress") || null;
  let estimatedWaitMinutes = 0;
  let deltaMinutes = 0;

  const barberRow = sqlUser.get(row.barber_id);
  const barberBuffer =
    barberRow && barberRow.delay_buffer_date === row.date
      ? Math.max(0, Number(barberRow.delay_buffer_minutes) || 0)
      : 0;

  if (inChair && inChair.checked_in_at) {
    const startMs = Date.parse(inChair.checked_in_at);
    const durMins = Math.max(15, Number(inChair.duration_minutes) || 30);
    const elapsedMins = Math.max(0, Math.round((Date.now() - startMs) / 60000));
    const remaining = Math.max(2, durMins - elapsedMins);
    estimatedWaitMinutes = remaining + barberBuffer;
    const scheduledEndMin = timeToMinutes(inChair.time) + durMins;
    const estFinishMin =
      new Date(startMs + durMins * 60000).getHours() * 60 +
      new Date(startMs + durMins * 60000).getMinutes();
    if (Number.isFinite(scheduledEndMin) && Number.isFinite(estFinishMin)) {
      deltaMinutes = estFinishMin - scheduledEndMin + barberBuffer;
    }
  } else if (barberBuffer > 0) {
    estimatedWaitMinutes = barberBuffer;
    deltaMinutes = barberBuffer;
  }
  return {
    aheadCount: ahead.length,
    inChair: Boolean(inChair),
    estimatedWaitMinutes,
    deltaMinutes,
    barberBufferMinutes: barberBuffer,
  };
}

function happyHourMatch(shopRow, date, time) {
  if (!shopRow || !shopRow.happy_hour_enabled) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) return null;
  const days = parseJsonArray(shopRow.happy_hour_days).map((d) => String(d).toLowerCase().slice(0, 3));
  const dayName = new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
  if (days.length && !days.includes(dayName)) return null;
  const start = shopRow.happy_hour_start || "12:00";
  const end = shopRow.happy_hour_end || "16:00";
  if (String(time) < start || String(time) >= end) return null;
  const discount = Math.min(80, Math.max(5, Number(shopRow.happy_hour_discount) || 20));
  return { discount, start, end };
}

function findNextQueueSlot(shopId, barberId, date, minStartMin = 540) {
  const taken = new Set(
    db
      .prepare(
        "SELECT time FROM appointments WHERE shop_id=? AND barber_id=? AND date=? AND status<>'cancelled'",
      )
      .all(shopId, barberId, date)
      .map((r) => String(r.time)),
  );
  const start = Math.max(8 * 60, Math.ceil(minStartMin / 5) * 5);
  for (let m = start; m <= 23 * 60 + 45; m += 5) {
    const candidate = minutesToTime(m);
    if (!taken.has(candidate)) return candidate;
  }
  return minutesToTime(Math.min(23 * 60 + 55, start));
}

function computeOwnerBilling(ownerId) {
  if (!ownerId) return null;
  const settings = db.prepare("SELECT * FROM owner_settings WHERE owner_id=?").get(ownerId) || {};
  const today = localTodayIso();
  const proPaidUntil = settings.pro_paid_until || "";
  const billingPlan =
    settings.billing_plan === "monthly_pro" && proPaidUntil >= today
      ? "monthly_pro"
      : "per_booking";
  const rate = billingPlan === "monthly_pro" ? 0 : Math.min(5, Math.max(1, Number(settings.commission_rate) || 3));
  const creditLimit = Math.max(100, Math.min(10000, Number(settings.credit_limit) || 500));
  const ledger = db
    .prepare("SELECT * FROM commission_ledger WHERE owner_id=? ORDER BY created_at DESC LIMIT 60")
    .all(ownerId)
    .map((entry) => ({
      id: entry.id,
      shopId: entry.shop_id,
      appointmentId: entry.appointment_id,
      entryType: entry.entry_type,
      amount: Number(entry.amount) || 0,
      note: entry.note,
      createdAt: entry.created_at,
    }));
  let cashCommissionOwed = 0;
  let onlinePayoutCredit = 0;
  let settledAmount = 0;
  let netBalanceDue = 0;
  for (const row of ledger) {
    if (row.entryType === "cash_fee") cashCommissionOwed += row.amount;
    else if (row.entryType === "online_credit") onlinePayoutCredit += Math.abs(row.amount);
    else if (row.entryType === "settlement") settledAmount += Math.abs(row.amount);
    if (row.entryType !== "pro_subscription") netBalanceDue += row.amount;
  }
  const integrityRow = db
    .prepare(
      `
      SELECT
        SUM(CASE WHEN a.arrived_at IS NOT NULL OR a.checked_in_at IS NOT NULL THEN 1 ELSE 0 END) AS total_arrived,
        SUM(CASE WHEN (a.arrived_at IS NOT NULL OR a.checked_in_at IS NOT NULL) AND a.status='cancelled' THEN 1 ELSE 0 END) AS post_arrival_cancelled
      FROM appointments a JOIN shops s ON s.id=a.shop_id
      WHERE s.owner_id=?
    `,
    )
    .get(ownerId);
  const totalArrived = Number(integrityRow?.total_arrived) || 0;
  const postArrivalCancelled = Number(integrityRow?.post_arrival_cancelled) || 0;
  const integrityRate = totalArrived
    ? Math.max(0, Math.round(((totalArrived - postArrivalCancelled) / totalArrived) * 100))
    : 100;
  return {
    billingPlan,
    rate,
    creditLimit,
    proPaidUntil,
    cashCommissionOwed,
    onlinePayoutCredit,
    settledAmount,
    netBalanceDue,
    payAtSalonPaused: billingPlan === "per_booking" && netBalanceDue > creditLimit,
    integrityStats: {
      totalArrived,
      postArrivalCancelled,
      integrityRate,
      alert: postArrivalCancelled >= 2 && postArrivalCancelled / Math.max(1, totalArrived) >= 0.25,
    },
    ledger,
  };
}

function recordCompletionEffects(appointment, shop) {
  if (!appointment || !shop) return;
  const billing = computeOwnerBilling(shop.owner_id);
  if (billing && billing.billingPlan === "per_booking" && !appointment.membership_benefit) {
    const existingLedger = db
      .prepare(
        "SELECT id FROM commission_ledger WHERE appointment_id=? AND entry_type IN ('cash_fee','online_credit')",
      )
      .get(appointment.id);
    if (!existingLedger && Number(appointment.price) > 0) {
      const fee = Math.max(1, Math.round((Number(appointment.price) * billing.rate) / 100));
      if (appointment.payment_method === "razorpay" && appointment.payment_status === "recorded") {
        const netCredit = Math.max(0, Number(appointment.price) - fee);
        db.prepare(
          "INSERT INTO commission_ledger (id,owner_id,shop_id,appointment_id,entry_type,amount,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
        ).run(
          randomId("led"),
          shop.owner_id,
          shop.id,
          appointment.id,
          "online_credit",
          -netCredit,
          `Online payout credit (₹${appointment.price} - ₹${fee} fee)`,
          nowIso(),
        );
      } else {
        db.prepare(
          "INSERT INTO commission_ledger (id,owner_id,shop_id,appointment_id,entry_type,amount,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
        ).run(
          randomId("led"),
          shop.owner_id,
          shop.id,
          appointment.id,
          "cash_fee",
          fee,
          `Pay-at-shop ${billing.rate}% commission on ₹${appointment.price}`,
          nowIso(),
        );
      }
    }
  }
  if (
    !appointment.is_walkin &&
    !appointment.loyalty_points_awarded &&
    (appointment.arrived_at || appointment.checked_in_at)
  ) {
    const pts = 20;
    db.prepare("UPDATE users SET loyalty_points = COALESCE(loyalty_points, 0) + ? WHERE id=?").run(
      pts,
      appointment.customer_id,
    );
    db.prepare("UPDATE appointments SET loyalty_points_awarded=? WHERE id=?").run(
      pts,
      appointment.id,
    );
    pushNotification(appointment.customer_id, {
      title: `Earned +${pts} Loyalty Points!`,
      body: `Verified visit at ${shop.name} completed. Reach 100 points to save ₹50 on any booking.`,
      kind: "loyalty",
      bookingId: appointment.id,
    });
    const cust = sqlUser.get(appointment.customer_id);
    if (cust && cust.referred_by && !cust.referral_rewarded) {
      db.prepare("UPDATE users SET referral_rewarded=1, loyalty_points = COALESCE(loyalty_points, 0) + 100 WHERE id=?").run(cust.id);
      db.prepare("UPDATE users SET loyalty_points = COALESCE(loyalty_points, 0) + 100 WHERE id=?").run(cust.referred_by);
      pushNotification(cust.id, {
        title: "Referral Bonus Unlocked (+₹50)!",
        body: "First verified salon visit complete — you earned +100 bonus loyalty points (₹50 value)!",
        kind: "loyalty",
        bookingId: appointment.id,
      });
      pushNotification(cust.referred_by, {
        title: "Friend Completed First Visit (+₹50)!",
        body: `${cust.name} completed their verified salon visit — you both earned +100 loyalty points (₹50)!`,
        kind: "loyalty",
        bookingId: appointment.id,
      });
    }
  }
}

function computeShopQueueInsights(shops) {
  const today = localTodayIso();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const dayName = now.toLocaleDateString("en-US", { weekday: "short" }).toLowerCase();
  const activeToday = db
    .prepare(
      "SELECT shop_id, barber_id, time, duration_minutes, status, checked_in_at FROM appointments WHERE date=? AND status IN ('confirmed','in_progress') ORDER BY time ASC",
    )
    .all(today);
  const insights = {};
  for (const shop of shops) {
    const closedDays = (shop.closedDays || []).map((d) => String(d).toLowerCase());
    const openMin = timeToMinutes(shop.openTime || "09:00");
    const closeMin = timeToMinutes(shop.closeTime || "20:30");
    const openNow = !closedDays.includes(dayName) && nowMin >= openMin && nowMin < closeMin;
    if (!openNow) {
      insights[shop.id] = { status: "closed", waitMinutes: null, label: "Closed now" };
      continue;
    }
    const shopAppts = activeToday.filter((a) => a.shop_id === shop.id);
    const busyBarberIds = new Set(shopAppts.filter((a) => a.status === "in_progress").map((a) => a.barber_id));
    const totalBarbers = (shop.barberIds || []).length;
    if (totalBarbers > 0 && busyBarberIds.size < totalBarbers) {
      const nextUpcoming = shopAppts.find((a) => a.status === "confirmed" && Math.abs(timeToMinutes(a.time) - nowMin) <= 10);
      if (!nextUpcoming) {
        insights[shop.id] = { status: "free_now", waitMinutes: 0, label: "Chair free now" };
        continue;
      }
    }
    const inChair = shopAppts.find((a) => a.status === "in_progress");
    let waitMins = 15;
    if (inChair?.checked_in_at) {
      const elapsed = Math.max(0, Math.round((Date.now() - Date.parse(inChair.checked_in_at)) / 60000));
      waitMins = Math.max(4, (Number(inChair.duration_minutes) || 25) - elapsed);
    }
    insights[shop.id] = { status: "wait", waitMinutes: waitMins, label: `Next chair ~${waitMins}m` };
  }
  return insights;
}

function computeEodRegister(ownerId, dateStr = localTodayIso()) {
  if (!ownerId) return null;
  const rows = db
    .prepare(
      `
      SELECT a.*, u.name AS barber_name
      FROM appointments a
      JOIN shops s ON s.id=a.shop_id
      JOIN users u ON u.id=a.barber_id
      WHERE s.owner_id=? AND a.date=? AND a.status='completed'
    `,
    )
    .all(ownerId, dateStr);
  let completedCount = 0;
  let walkinCount = 0;
  let cashCollected = 0;
  let onlineCollected = 0;
  let tipsTotal = 0;
  const byBarber = new Map();
  for (const r of rows) {
    completedCount += 1;
    if (r.is_walkin) walkinCount += 1;
    const amt = Number(r.price) || 0;
    const tip = Number(r.tip_amount) || 0;
    tipsTotal += tip;
    if (r.payment_method === "razorpay" || r.payment_method === "upi_intent") onlineCollected += amt;
    else if (!r.membership_benefit && r.payment_method !== "pack") cashCollected += amt;
    if (!byBarber.has(r.barber_id)) {
      byBarber.set(r.barber_id, { barberId: r.barber_id, name: r.barber_name, barberName: r.barber_name, visits: 0, cuts: 0, revenue: 0, tips: 0 });
    }
    const b = byBarber.get(r.barber_id);
    b.visits += 1;
    b.cuts += 1;
    b.revenue += amt;
    b.tips += tip;
  }
  const billing = computeOwnerBilling(ownerId);
  const feeToday = billing && billing.billingPlan === "per_booking"
    ? Math.round(((cashCollected + onlineCollected) * billing.rate) / 100)
    : 0;
  return {
    date: dateStr,
    completedCount,
    totalBookings: completedCount,
    walkinCount,
    cashCollected,
    onlineCollected,
    tipsTotal,
    commissionToday: feeToday,
    platformFeesToday: feeToday,
    netToShop: cashCollected + onlineCollected - feeToday,
    byBarber: [...byBarber.values()],
  };
}

function stateFor(user) {
  const shops = db
    .prepare("SELECT * FROM shops ORDER BY created_at DESC")
    .all()
    .map(shopView);
  const visibleShopIds = new Set(shops.map((shop) => shop.id));
  const staff = barberRows(user);
  const shopStaff = Object.fromEntries(
    shops.map((shop) => [shop.id, shop.barberIds]),
  );
  let memberships = [];
  let promotions = [];
  let owners = [];
  let payrollPaid = {};
  let ownerSettings = {};
  let commissionRate = 3;
  let customServices = [];
  if (!user || user?.role === "customer") {
    if (user?.role === "customer") {
      memberships = db
        .prepare(
          `
      SELECT m.*, u.name AS customer_name, u.email AS customer_email FROM memberships m
      JOIN users u ON u.id=m.customer_id WHERE m.customer_id=? ORDER BY m.requested_at DESC
    `,
        )
        .all(user.id)
        .map((m) => ({
          id: m.id,
          email: m.customer_email,
          customer: m.customer_name,
          shopId: m.shop_id,
          requestedAt: m.requested_at,
          status: m.status,
          price: m.plan_price,
          paymentStatus: m.payment_status,
        }));
    }
    promotions = db
      .prepare("SELECT * FROM promotions ORDER BY rowid DESC")
      .all()
      .map((p) => ({
        id: p.id,
        ownerId: p.owner_id,
        shopId: p.shop_id,
        name: p.name,
        discount: p.discount,
        code: p.code || "",
        minSpend: Number(p.min_spend) || 0,
        ends: p.ends,
        description: p.description,
      }));
  } else if (user?.role === "owner") {
    memberships = db
      .prepare(
        `
      SELECT m.*, u.name AS customer_name, u.email AS customer_email FROM memberships m
      JOIN users u ON u.id=m.customer_id JOIN shops s ON s.id=m.shop_id
      WHERE s.owner_id=? ORDER BY m.requested_at DESC
    `,
      )
      .all(user.id)
      .map((m) => ({
        id: m.id,
        email: m.customer_email,
        customer: m.customer_name,
        shopId: m.shop_id,
        requestedAt: m.requested_at,
        status: m.status,
        price: m.plan_price,
        paymentStatus: m.payment_status,
      }));
    promotions = db
      .prepare("SELECT * FROM promotions WHERE owner_id=? ORDER BY rowid DESC")
      .all(user.id)
      .map((p) => ({
        id: p.id,
        ownerId: p.owner_id,
        shopId: p.shop_id,
        name: p.name,
        discount: p.discount,
        code: p.code || "",
        minSpend: Number(p.min_spend) || 0,
        ends: p.ends,
        description: p.description,
      }));
    const settings =
      db
        .prepare("SELECT * FROM owner_settings WHERE owner_id=?")
        .get(user.id) || {};
    ownerSettings[user.id] = {
      amount: settings.incentive_amount || 2500,
      target: settings.incentive_target || 20,
    };
    commissionRate = settings.commission_rate || 3;
    owners = [
      {
        id: user.id,
        name: user.name,
        email: user.email,
        shopIds: shops
          .filter((shop) => shop.ownerId === user.id)
          .map((shop) => shop.id),
      },
    ];
    const month = new Date().toISOString().slice(0, 7);
    payrollPaid = Object.fromEntries(
      db
        .prepare(
          `
      SELECT p.barber_id,p.paid FROM payroll p JOIN users b ON b.id=p.barber_id
      WHERE b.owner_id=? AND p.month=?
    `,
        )
        .all(user.id, month)
        .map((p) => [p.barber_id, Boolean(p.paid)]),
    );
  } else if (user?.role === "barber") {
    const row = db.prepare("SELECT * FROM users WHERE id=?").get(user.id);
    if (row?.owner_id) {
      const settings =
        db
          .prepare("SELECT * FROM owner_settings WHERE owner_id=?")
          .get(row.owner_id) || {};
      ownerSettings[row.owner_id] = {
        amount: settings.incentive_amount || 2500,
        target: settings.incentive_target || 20,
      };
    }
  }
  customServices = db
    .prepare("SELECT * FROM custom_services ORDER BY name")
    .all()
    .filter((service) => visibleShopIds.has(service.shop_id))
    .map((service) => ({
      id: service.id,
      shopId: service.shop_id,
      ownerId: service.owner_id,
      name: service.name,
      category: service.category,
      price: service.price,
      duration: service.duration,
      description: service.description,
      audience: service.audience,
      photo: servicePhotoFor(service.id, service.category, service.audience),
    }));
  const customer =
    user?.role === "customer"
      ? userView(user)
      : {
          id: "",
          name: "",
          email: "",
          phone: "",
          gender: "",
          preferredBarberGender: "any",
          location: "",
          state: "",
          photo: "",
        };
  const allCatalog = db
    .prepare("SELECT * FROM catalog_services ORDER BY category,name")
    .all();
  const commissionSummary =
    user?.role === "owner"
      ? (() => {
          const totals = db
            .prepare(
              `
      SELECT COUNT(*) AS count, COALESCE(SUM(a.price),0) AS gross FROM appointments a
      JOIN shops s ON s.id=a.shop_id WHERE s.owner_id=? AND (a.status='completed' OR a.payment_status='recorded') AND a.membership_benefit IS NULL
    `,
            )
            .get(user.id);
          return {
            bookings: totals.count,
            gross: totals.gross,
            rate: commissionRate,
            estimate: Math.round((totals.gross * commissionRate) / 100),
          };
        })()
      : null;
  const reviews = db
    .prepare(
      `
    SELECT r.*, u.name AS customer_name
    FROM reviews r JOIN users u ON u.id=r.customer_id
    ORDER BY r.created_at DESC LIMIT 200
  `,
    )
    .all()
    .map((r) => ({
      id: r.id,
      shopId: r.shop_id,
      barberId: r.barber_id,
      appointmentId: user?.role === "owner" ? r.appointment_id : "",
      customerName: r.customer_name,
      rating: r.rating,
      hygieneRating: r.hygiene_rating,
      punctualityRating: r.punctuality_rating,
      comment: r.comment,
      tags: parseJsonArray(r.tags_json),
      createdAt: r.created_at,
    }));
  const favorites =
    user?.role === "customer"
      ? db
          .prepare("SELECT shop_id FROM favorites WHERE customer_id=?")
          .all(user.id)
          .map((row) => row.shop_id)
      : [];
  const notifications = user
    ? db
        .prepare(
          "SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 40",
        )
        .all(user.id)
        .map((n) => ({
          id: n.id,
          title: n.title,
          body: n.body,
          kind: n.kind,
          bookingId: n.booking_id,
          read: Boolean(n.read),
          createdAt: n.created_at,
        }))
    : [];
  const { byBarberService, barberSummary } = computeBarberServiceStats();
  const shopQueueInsights = computeShopQueueInsights(shops);
  const ownerBilling = user?.role === "owner" ? computeOwnerBilling(user.id) : null;
  const eodRegister = user?.role === "owner" ? computeEodRegister(user.id) : null;
  const portfolioPosts = db
    .prepare(
      `
      SELECT p.*, u.name AS barber_name
      FROM portfolio_posts p
      JOIN users u ON u.id=p.barber_id
      ORDER BY p.created_at DESC LIMIT 60
    `,
    )
    .all()
    .map((p) => ({
      id: p.id,
      shopId: p.shop_id,
      barberId: p.barber_id,
      barberName: p.barber_name,
      appointmentId: p.appointment_id,
      serviceId: p.service_id,
      caption: p.caption,
      beforePhoto: p.before_photo,
      afterPhoto: p.after_photo,
      hideFace: Boolean(p.hide_face),
      createdAt: p.created_at,
    }));
  const visitPacks = user
    ? (user.role === "customer"
        ? db.prepare("SELECT * FROM visit_packs WHERE customer_id=? ORDER BY purchased_at DESC").all(user.id)
        : user.role === "owner"
          ? db
              .prepare("SELECT vp.*, u.name AS customer_name FROM visit_packs vp JOIN shops s ON s.id=vp.shop_id JOIN users u ON u.id=vp.customer_id WHERE s.owner_id=? ORDER BY vp.purchased_at DESC LIMIT 40")
              .all(user.id)
          : []
      ).map((pk) => {
        const pkSvc = serviceRecord(pk.service_id, pk.shop_id);
        const pkShop = shops.find((s) => s.id === pk.shop_id);
        return {
          id: pk.id,
          shopId: pk.shop_id,
          shopName: pkShop?.name || "Partner Studio",
          customerId: pk.customer_id,
          customerName: pk.customer_name || "",
          serviceId: pk.service_id,
          serviceName: pkSvc?.name || pk.title || "Grooming Visit",
          title: pk.title,
          totalVisits: Number(pk.total_visits) || 5,
          remainingVisits: Number(pk.remaining_visits) || 0,
          price: Number(pk.price) || 0,
          status: pk.status,
          purchasedAt: pk.purchased_at,
        };
      })
    : [];

  let overdueNudge = null;
  let overdueClients = [];
  if (user?.role === "customer") {
    const hasFuture = db
      .prepare("SELECT 1 FROM appointments WHERE customer_id=? AND status IN ('pending','confirmed','in_progress') LIMIT 1")
      .get(user.id);
    if (!hasFuture) {
      const lastDone = db
        .prepare("SELECT shop_id, barber_id, service_id, date FROM appointments WHERE customer_id=? AND status='completed' ORDER BY date DESC LIMIT 1")
        .get(user.id);
      if (lastDone) {
        const days = Math.floor((Date.now() - Date.parse(`${lastDone.date}T12:00:00`)) / 86400000);
        if (days >= 25) {
          const nudgeShop = shops.find((s) => s.id === lastDone.shop_id);
          const nudgeSvc = serviceRecord(lastDone.service_id, lastDone.shop_id);
          overdueNudge = {
            daysSinceLast: days,
            daysSince: days,
            shopId: lastDone.shop_id,
            shopName: nudgeShop?.name || "your salon",
            barberId: lastDone.barber_id,
            serviceId: lastDone.service_id,
            serviceName: nudgeSvc?.name || "trim",
          };
        }
      }
    }
  } else if (user && (user.role === "barber" || user.role === "owner")) {
    const cutoff = new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10);
    overdueClients = db
      .prepare(
        user.role === "barber"
          ? `
            SELECT u.id AS customer_id, u.name, u.phone, MAX(a.date) AS last_date
            FROM appointments a JOIN users u ON u.id=a.customer_id
            WHERE a.barber_id=? AND a.status='completed' AND a.is_walkin=0
            GROUP BY u.id HAVING MAX(a.date) <= ?
            ORDER BY last_date DESC LIMIT 12
          `
          : `
            SELECT u.id AS customer_id, u.name, u.phone, MAX(a.date) AS last_date
            FROM appointments a JOIN users u ON u.id=a.customer_id JOIN shops s ON s.id=a.shop_id
            WHERE s.owner_id=? AND a.status='completed' AND a.is_walkin=0
            GROUP BY u.id HAVING MAX(a.date) <= ?
            ORDER BY last_date DESC LIMIT 12
          `,
      )
      .all(user.id, cutoff)
      .map((c) => {
        const days = Math.max(25, Math.floor((Date.now() - Date.parse(`${c.last_date}T12:00:00`)) / 86400000));
        return {
          customerId: c.customer_id,
          name: c.name,
          customerName: c.name,
          phone: c.phone || "",
          customerPhone: c.phone || "",
          lastDate: c.last_date,
          serviceName: "haircut / trim",
          daysSinceLast: days,
          daysSince: days,
        };
      });
  }

  const shopBillingStatus = {};
  for (const s of shops) {
    const b = computeOwnerBilling(s.ownerId);
    shopBillingStatus[s.id] = {
      payAtSalonPaused: Boolean(b?.payAtSalonPaused),
      billingPlan: b?.billingPlan || "per_booking",
    };
  }
  const shopCheckinCodes = {};
  if (user && (user.role === "owner" || user.role === "barber")) {
    const rawShops =
      user.role === "owner"
        ? db.prepare("SELECT id, checkin_secret FROM shops WHERE owner_id=?").all(user.id)
        : db
            .prepare(
              "SELECT s.id, s.checkin_secret FROM shops s JOIN barber_shops bs ON bs.shop_id=s.id WHERE bs.barber_id=?",
            )
            .all(user.id);
    for (const s of rawShops) {
      shopCheckinCodes[s.id] = {
        deskCode: dailyShopDeskCode(s),
        qrToken: shopQrToken(s),
      };
    }
  }
  return {
    state: {
      appointments: appointmentRows(user),
      customers: user?.role === "customer" ? [customer] : [],
      customer,
      owners,
      shops,
      shopOverrides: {},
      payrollPaid,
      memberships,
      reviews,
      favorites,
      notifications,
      selectedCity: customer.location || "",
      selectedState: customer.state || "All India",
      barbers: staff,
      promotions,
      shopStaff,
      ownerSettings,
      customServices,
      commissionRate,
      incentivePlan: 2500,
      incentiveTarget: 20,
      commissionSummary,
      ownerBilling,
      eodRegister,
      portfolioPosts,
      visitPacks,
      overdueNudge,
      overdueClients,
      shopBillingStatus,
      shopQueueInsights,
      barberServiceStats: byBarberService,
      barberSpeedSummary: barberSummary,
      shopCheckinCodes,
    },
    catalog: allCatalog.map((row) => ({
      id: row.id,
      name: row.name,
      price: row.price,
      duration: row.duration,
      category: row.category,
      description: row.description,
      audience: row.audience,
      photo: servicePhotoFor(row.id, row.category, row.audience),
    })),
  };
}

function getRazorpayConfig() {
  syncEnvFromDisk();
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  return { keyId, keySecret, enabled: Boolean(keyId && keySecret) };
}

function getAdminKey() {
  syncEnvFromDisk();
  return String(process.env.ADMIN_KEY || "").trim();
}

function hasValidAdminKey(req) {
  const configured = getAdminKey();
  if (!configured) return false;
  const headerKey = String(req?.headers?.["x-admin-key"] || "").trim();
  const authHeader = String(req?.headers?.authorization || "");
  const bearerKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const supplied = headerKey || bearerKey;
  if (!supplied) return false;
  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(configured, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireAdminKey(req) {
  const configured = getAdminKey();
  if (!configured) {
    throw new HttpError(503, "ADMIN_KEY is not configured on the server.");
  }
  if (!hasValidAdminKey(req)) {
    throw new HttpError(403, "Invalid administrator credentials.");
  }
}

async function createRazorpayOrderApi({ amountPaise, receipt, notes }) {
  const rz = getRazorpayConfig();
  if (!rz.enabled) {
    throw new HttpError(503, "Online payments are not configured yet. Please choose Pay at salon.");
  }
  const auth = Buffer.from(`${rz.keyId}:${rz.keySecret}`).toString("base64");
  return fetchExternalJson("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes,
    }),
    timeoutMs: 12000,
  });
}

function verifyRazorpaySignature(orderId, paymentId, signature, keySecret) {
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(String(signature || "").trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyAndConsumeRazorpayProof(user, body, expectedPaise, purpose) {
  const rz = getRazorpayConfig();
  const orderId = String(body?.razorpayOrderId || "").trim();
  const paymentId = String(body?.razorpayPaymentId || "").trim();
  const signature = String(body?.razorpaySignature || "").trim();
  if (!orderId || !paymentId || !signature) return false;
  if (!rz.enabled) {
    throw new HttpError(503, "Online payments are not configured.");
  }
  if (!verifyRazorpaySignature(orderId, paymentId, signature, rz.keySecret)) {
    throw new HttpError(400, "Payment signature verification failed.");
  }
  const existingProof = db
    .prepare("SELECT payment_id FROM verified_payment_proofs WHERE payment_id=?")
    .get(paymentId);
  if (existingProof) {
    throw new HttpError(409, "This payment receipt has already been applied.");
  }
  const orderRow = db
    .prepare("SELECT * FROM razorpay_orders WHERE id=?")
    .get(orderId);
  if (orderRow) {
    if (orderRow.customer_id !== user.id || orderRow.status !== "created") {
      throw new HttpError(400, "Payment order is invalid or already redeemed.");
    }
    if (Number(orderRow.amount_paise) < expectedPaise) {
      throw new HttpError(400, "Payment amount is less than the required charge.");
    }
    db.prepare("UPDATE razorpay_orders SET status='paid', payment_id=? WHERE id=?").run(
      paymentId,
      orderId,
    );
  }
  db.prepare(
    "INSERT INTO verified_payment_proofs (payment_id,user_id,purpose,amount_paise,created_at) VALUES (?,?,?,?,?)",
  ).run(paymentId, user.id, purpose, expectedPaise, nowIso());
  return true;
}

function computeOwnerEmailDiagnostics(owner) {
  if (!owner?.id) return null;
  const drivers = configuredMailDrivers().map((d) => d.name);
  const teamEmails = db
    .prepare("SELECT email_lc FROM users WHERE role='barber' AND owner_id=?")
    .all(owner.id)
    .map((r) => String(r.email_lc || "").trim())
    .filter(Boolean);
  const allowedTargets = [...new Set([String(owner.email_lc || "").trim(), ...teamEmails].filter(Boolean))];
  let recentOutbox = [];
  if (allowedTargets.length) {
    const placeholders = allowedTargets.map(() => "?").join(",");
    recentOutbox = db
      .prepare(
        `SELECT id, to_email, subject, kind, status, error_message, created_at FROM email_outbox WHERE lower(to_email) IN (${placeholders}) ORDER BY created_at DESC LIMIT 20`,
      )
      .all(...allowedTargets)
      .map((row) => ({
        id: row.id,
        toEmail: row.to_email,
        subject: row.subject,
        kind: row.kind,
        status: row.status,
        errorMessage: row.error_message || "",
        createdAt: row.created_at,
      }));
  }
  return {
    configured: isMailerConfigured(),
    drivers,
    recentOutbox,
  };
}

function bootstrap(user) {
  const rz = getRazorpayConfig();
  return {
    authenticated: Boolean(user),
    user: user ? userView(user) : null,
    placesEnabled: Boolean(process.env.GOOGLE_MAPS_API_KEY),
    emailConfigured: isMailerConfigured(),
    ...(user?.role === "owner" ? { emailDrivers: configuredMailDrivers().map((d) => d.name) } : {}),
    demoSeedEnabled: isDemoSeedAllowed(),
    razorpayEnabled: rz.enabled,
    razorpayKeyId: rz.enabled ? rz.keyId : "",
    ...stateFor(user),
  };
}

function validateGender(gender, allowEmpty = false) {
  const value = gender === undefined || gender === null ? "" : String(gender);
  if (
    (allowEmpty && value === "") ||
    ["male", "female", "nonbinary", "unspecified"].includes(value)
  )
    return value;
  throw new HttpError(400, "Choose a valid gender option.");
}

function cleanImage(value, label) {
  const image = optionalText(value, label, 2048);
  if (!image) return "";
  if (/^\/(uploads|assets\/images)\/[a-zA-Z0-9._-]+$/.test(image)) return image;
  let url;
  try {
    url = new URL(image);
  } catch {
    throw new HttpError(400, `${label} must be a valid HTTPS URL or uploaded image.`);
  }
  if (url.protocol !== "https:")
    throw new HttpError(400, `${label} must use HTTPS.`);
  return url.href;
}

function cleanCustomerPhoto(value, label = "Profile photo") {
  const image = optionalText(value, label, 500);
  if (!image) return "";
  if (/^\/uploads\/[a-zA-Z0-9._-]+$/.test(image)) return image;
  if (/^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(image)) {
    return image;
  }
  let url;
  try {
    url = new URL(image);
  } catch {
    throw new HttpError(400, `${label} must be a valid HTTPS image URL or uploaded photo.`);
  }
  if (url.protocol !== "https:")
    throw new HttpError(400, `${label} must use HTTPS or an uploaded image.`);
  if (url.href.length > 500)
    throw new HttpError(400, `${label} is too long.`);
  return url.href;
}

function cleanShop(body, ownerId, newShop = false) {
  const id = requireText(body.id, "Shop ID", 80);
  if (newShop && !/^shop-[a-zA-Z0-9-]{5,75}$/.test(id))
    throw new HttpError(400, "Invalid shop ID.");
  const region = requireText(body.region, "State / Union Territory", 80);
  if (!INDIA_REGIONS.has(region))
    throw new HttpError(400, "Choose a valid Indian state or union territory.");
  const lat =
    body.lat === undefined || body.lat === null || body.lat === ""
      ? null
      : Number(body.lat);
  const lng =
    body.lng === undefined || body.lng === null || body.lng === ""
      ? null
      : Number(body.lng);
  if (
    (lat === null) !== (lng === null) ||
    (lat !== null &&
      (!Number.isFinite(lat) ||
        Math.abs(lat) > 90 ||
        !Number.isFinite(lng) ||
        Math.abs(lng) > 180))
  ) {
    throw new HttpError(
      400,
      "Map coordinates must be a valid latitude and longitude.",
    );
  }
  const workPhotos = Array.isArray(body.workPhotos)
    ? body.workPhotos.slice(0, 20).map((photo) => {
        if (typeof photo === "string")
          return cleanImage(photo, "Gallery image");
        return {
          url: cleanImage(photo?.url, "Gallery image"),
          caption: optionalText(photo?.caption, "Gallery caption", 120),
        };
      })
    : [];
  const openTime = /^\d{2}:\d{2}$/.test(String(body.openTime || ""))
    ? String(body.openTime)
    : "09:00";
  const closeTime = /^\d{2}:\d{2}$/.test(String(body.closeTime || ""))
    ? String(body.closeTime)
    : "20:30";
  const validDays = new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
  const closedDays = Array.isArray(body.closedDays)
    ? [
        ...new Set(
          body.closedDays
            .map((d) => String(d).trim().toLowerCase().slice(0, 3))
            .filter((d) => validDays.has(d)),
        ),
      ]
    : [];
  return {
    id,
    ownerId,
    name: requireText(body.name, "Shop name", 120, 2),
    city: requireText(body.city, "City", 100),
    area: requireText(body.area, "District / neighborhood", 120),
    region,
    address: requireText(body.address, "Address", 300),
    pincode: /^\d{6}$/.test(String(body.pincode || "").trim())
      ? String(body.pincode).trim()
      : "",
    directoryId: optionalText(body.directoryId, "Directory ID", 140),
    claimProof: optionalText(body.claimProof, "Verification proof", 200),
    phone: optionalText(body.phone, "Phone", 40),
    description: requireText(body.description, "Shop description", 500, 2),
    photo: cleanImage(body.photo, "Shop photo"),
    workPhotos,
    lat,
    lng,
    open: optionalText(body.open, "Hours", 80) || `${openTime}–${closeTime}`,
    openTime,
    closeTime,
    closedDays,
    audience: ["male", "female", "unisex"].includes(String(body.audience || "").toLowerCase())
      ? String(body.audience).toLowerCase()
      : "unisex",
  };
}

function normalizePhone10(phone) {
  const digits = String(phone || "").split(/[;,/]/)[0].replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : "";
}

function resolveDirectoryPhone(directoryId) {
  if (!directoryId) return "";
  const comm = db.prepare("SELECT phone FROM community_directory WHERE id=?").get(directoryId);
  if (comm?.phone) return comm.phone;
  const curated = INDIA_DIRECTORY_LISTINGS.find((d) => d.id === directoryId);
  return curated?.phone || "";
}

function addOrUpdateShop(owner, body, creating) {
  const shop = cleanShop(body, owner.id, creating);
  const existing = db.prepare("SELECT * FROM shops WHERE id=?").get(shop.id);
  if (creating && existing)
    throw new HttpError(409, "That shop ID already exists.");
  if (!creating && (!existing || existing.owner_id !== owner.id))
    throw new HttpError(404, "Shop not found in your account.");
  if (creating) {
    let claimStatus = "verified";
    if (shop.directoryId) {
      const dupClaim = db.prepare("SELECT id FROM shops WHERE directory_id=?").get(shop.directoryId);
      if (dupClaim) {
        throw new HttpError(409, "This salon listing has already been claimed by an owner.");
      }
      const listedPhone = normalizePhone10(resolveDirectoryPhone(shop.directoryId) || body.directoryPhone);
      const ownerPhone = normalizePhone10(shop.phone);
      if (listedPhone && ownerPhone && ownerPhone !== listedPhone && !shop.claimProof) {
        claimStatus = "pending_review";
      }
    }
    db.prepare(
      `
      INSERT INTO shops (id,owner_id,name,city,area,region,address,pincode,directory_id,claim_status,claim_proof,phone,description,photo,work_photos_json,lat,lng,open,open_time,close_time,closed_days_json,audience,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `,
    ).run(
      shop.id,
      owner.id,
      shop.name,
      shop.city,
      shop.area,
      shop.region,
      shop.address,
      shop.pincode,
      shop.directoryId,
      claimStatus,
      shop.claimProof,
      shop.phone,
      shop.description,
      shop.photo,
      JSON.stringify(shop.workPhotos),
      shop.lat,
      shop.lng,
      shop.open,
      shop.openTime,
      shop.closeTime,
      JSON.stringify(shop.closedDays),
      shop.audience,
      nowIso(),
    );
    shop.claimStatus = claimStatus;
  } else {
    db.prepare(
      `
      UPDATE shops SET name=?,city=?,area=?,region=?,address=?,pincode=?,directory_id=?,phone=?,description=?,photo=?,work_photos_json=?,lat=?,lng=?,open=?,open_time=?,close_time=?,closed_days_json=?,audience=? WHERE id=? AND owner_id=?
    `,
    ).run(
      shop.name,
      shop.city,
      shop.area,
      shop.region,
      shop.address,
      shop.pincode,
      shop.directoryId,
      shop.phone,
      shop.description,
      shop.photo,
      JSON.stringify(shop.workPhotos),
      shop.lat,
      shop.lng,
      shop.open,
      shop.openTime,
      shop.closeTime,
      JSON.stringify(shop.closedDays),
      shop.audience,
      shop.id,
      owner.id,
    );
  }
  if (Array.isArray(body.services))
    setShopServices(owner, shop.id, body.services, body.servicePrices || {});
  return shop;
}

function setShopServices(owner, shopId, ids, prices = {}) {
  if (
    !db
      .prepare("SELECT 1 FROM shops WHERE id=? AND owner_id=?")
      .get(shopId, owner.id)
  )
    throw new HttpError(404, "Shop not found in your account.");
  if (!Array.isArray(ids) || ids.length > 100)
    throw new HttpError(400, "Choose a valid service list.");
  const unique = [
    ...new Set(ids.map((id) => requireText(String(id), "Service ID", 100))),
  ];
  const insert = db.prepare(
    "INSERT INTO shop_services (shop_id,service_id,price) VALUES (?,?,?)",
  );
  db.prepare("DELETE FROM shop_services WHERE shop_id=?").run(shopId);
  for (const id of unique) {
    const base = catalogById.get(id);
    const custom = db
      .prepare(
        "SELECT * FROM custom_services WHERE id=? AND shop_id=? AND owner_id=?",
      )
      .get(id, shopId, owner.id);
    if (!base && !custom)
      throw new HttpError(
        400,
        "A selected service is not available in this shop's catalog.",
      );
    const defaultPrice = custom ? custom.price : base.price;
    const price = prices[id] === undefined ? defaultPrice : Number(prices[id]);
    if (!Number.isInteger(price) || price < 0 || price > 1000000)
      throw new HttpError(400, "Service prices must be whole rupee amounts.");
    insert.run(shopId, id, price);
  }
}

function createBarber(owner, shopId, body) {
  const shop = db
    .prepare("SELECT id FROM shops WHERE id=? AND owner_id=?")
    .get(shopId, owner.id);
  if (!shop) throw new HttpError(404, "Shop not found in your account.");
  const name = requireText(body.name, "Barber name", 120, 2);
  const email = validEmail(body.email);
  const employeeId = requireText(
    body.employeeId,
    "Employee ID",
    40,
  ).toUpperCase();
  const id = body.id
    ? requireText(body.id, "Barber ID", 100)
    : randomId("barber");
  if (db.prepare("SELECT id FROM users WHERE id=?").get(id))
    throw new HttpError(409, "That barber account already exists.");
  const tier = String(body.tier || "regular");
  if (!["intern", "regular", "specialist"].includes(tier))
    throw new HttpError(400, "Choose a valid barber tier.");
  const gender = validateGender(body.gender, true);
  const profile = {
    specialty: requireText(body.specialty, "Specialty", 160, 2),
    tier,
    initials: name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase(),
    base: Math.min(10000000, Math.max(0, Number(body.base) || 0)),
    commission: Math.min(10000000, Math.max(0, Number(body.commission) || 0)),
    rating: "New",
    active: true,
    shopId,
    shopIds: [shopId],
    photo: cleanImage(body.photo, "Barber photo"),
    workPhotos: body.workPhoto
      ? [cleanImage(body.workPhoto, "Work photo")]
      : [],
    duties:
      tier === "intern"
        ? "Assisted services, hygiene, practice cuts and supervised customer care."
        : tier === "specialist"
          ? "Advanced services, consultation and mentoring."
          : "Independent appointments and standard services.",
  };
  const user = createUser({
    id,
    role: "barber",
    name,
    email,
    password: body.password,
    phone: "",
    gender,
    employeeId,
    ownerId: owner.id,
    profile,
  });
  db.prepare("INSERT INTO barber_shops (shop_id,barber_id) VALUES (?,?)").run(
    shopId,
    user.id,
  );
  return userView(user);
}

function calculateBookingCheckout(customer, body) {
  const shop = db
    .prepare("SELECT * FROM shops WHERE id=?")
    .get(String(body.shopId || ""));
  if (!shop)
    throw new HttpError(404, "This shop is not registered on Fade Masters.");
  const barber = db
    .prepare(
      `
    SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id
    WHERE u.id=? AND bs.shop_id=? AND u.role='barber' AND u.active=1
  `,
    )
    .get(String(body.barberId || ""), shop.id);
  if (!barber)
    throw new HttpError(400, "Choose an active barber assigned to this shop.");
  const customerProfile = userView(customer);

  const isCustomCut = Boolean(body.isCustomCut);
  const rawServiceIds =
    Array.isArray(body.serviceIds) && body.serviceIds.length
      ? body.serviceIds
      : body.serviceId
        ? [body.serviceId]
        : [];
  const uniqueIds = [
    ...new Set(rawServiceIds.map((id) => String(id || "").trim()).filter(Boolean)),
  ].slice(0, 10);
  if (!uniqueIds.length && !isCustomCut)
    throw new HttpError(400, "Choose at least one service at this shop.");
  const selectedServices = uniqueIds.length
    ? uniqueIds.map((serviceId) => {
        const svc = serviceRecord(serviceId, shop.id);
        if (!svc)
          throw new HttpError(400, "Choose a service registered at this shop.");
        if (!audienceAllows(customerProfile, svc))
          throw new HttpError(
            403,
            "That service is not available for your saved profile.",
          );
        return svc;
      })
    : [
        {
          id: "custom-cut",
          name: optionalText(body.referenceLabel, "Custom style", 80) || "Custom Cut",
          price: 0,
          duration: 45,
          category: "Hair",
          description: "Custom style quoted by barber",
        },
      ];
  const primaryService = selectedServices[0];

  const date = requireText(String(body.date || ""), "Appointment date", 10);
  const time = requireText(String(body.time || ""), "Appointment time", 5);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < new Date().toISOString().slice(0, 10) ||
    !isValidTimeSlot(time)
  ) {
    throw new HttpError(
      400,
      "Choose a valid upcoming date and appointment time.",
    );
  }

  const rawGuestCount = Number(body.guestCount);
  const splitChair = Boolean(body.splitChair && rawGuestCount === 2 && body.secondBarberId && body.secondBarberId !== barber.id);
  const guestCount =
    Number.isFinite(rawGuestCount) && rawGuestCount >= 1
      ? Math.min(5, Math.max(1, Math.trunc(rawGuestCount)))
      : 1;
  const effectiveGuests = splitChair ? 1 : guestCount;
  const groupLabel = optionalText(body.groupLabel, "Group occasion", 60);

  const perGuestDuration = Math.max(
    15,
    selectedServices.reduce((sum, s) => sum + (Number(s.duration) || 30), 0),
  );
  const totalDuration = Math.min(480, Math.max(15, perGuestDuration * effectiveGuests));
  const freeSlots = computeAvailableSlots(shop, barber, date, totalDuration);
  if (!freeSlots.includes(time)) {
    throw new HttpError(
      409,
      "That slot does not fit the selected service duration or is unavailable.",
    );
  }
  let secondBarber = null;
  if (splitChair) {
    secondBarber = db
      .prepare(
        "SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id WHERE u.id=? AND bs.shop_id=? AND u.role='barber' AND u.active=1",
      )
      .get(String(body.secondBarberId), shop.id);
    if (!secondBarber) throw new HttpError(400, "Choose an active second barber for Split-Chair booking.");
    const secondSlots = computeAvailableSlots(shop, secondBarber, date, totalDuration);
    if (!secondSlots.includes(time)) {
      throw new HttpError(409, `${secondBarber.name} is not free at ${time} for Split-Chair booking.`);
    }
  }

  const membershipBenefit = body.membershipBenefit
    ? String(body.membershipBenefit)
    : null;
  if (membershipBenefit) {
    if (guestCount > 1)
      throw new HttpError(
        400,
        "Monthly membership benefits apply to 1 guest. Switch to paid checkout for Wedding Squad or group bookings.",
      );
    if (selectedServices.length > 1)
      throw new HttpError(
        400,
        "Monthly membership benefits apply to one eligible service per visit.",
      );
    const benefits =
      customer.gender === "female"
        ? ["layercut", "browdesign", "cleanup"]
        : customer.gender === "male"
          ? ["haircut", "beardshape", "faceclean"]
          : [];
    if (
      membershipBenefit !== primaryService.id ||
      !benefits.includes(primaryService.id)
    )
      throw new HttpError(400, "Invalid membership benefit.");
    if (
      !db
        .prepare(
          "SELECT id FROM memberships WHERE customer_id=? AND shop_id=? AND status='active'",
        )
        .get(customer.id, shop.id)
    )
      throw new HttpError(
        403,
        "An active membership at this shop is required for this benefit.",
      );
    const month = date.slice(0, 7);
    if (
      db
        .prepare(
          "SELECT id FROM appointments WHERE customer_id=? AND membership_benefit=? AND substr(date,1,7)=? AND status<>'cancelled'",
        )
        .get(customer.id, primaryService.id, month)
    )
      throw new HttpError(
        409,
        "This monthly membership benefit has already been used.",
      );
  }

  const packId = body.packId ? String(body.packId).trim() : "";
  let activePack = null;
  if (packId) {
    activePack = db
      .prepare("SELECT * FROM visit_packs WHERE id=? AND customer_id=? AND shop_id=? AND status='active' AND remaining_visits > 0")
      .get(packId, customer.id, shop.id);
    if (!activePack) throw new HttpError(400, "Prepaid visit pack is empty or invalid.");
    if (membershipBenefit) throw new HttpError(400, "Cannot combine Monthly Plan and Prepaid Pack in one visit.");
    if (!selectedServices.some((s) => s.id === activePack.service_id)) {
      throw new HttpError(400, `This prepaid pack applies to ${activePack.title}.`);
    }
  }

  const barberProfile = JSON.parse(barber.profile_json || "{}");
  const secondProfile = secondBarber ? JSON.parse(secondBarber.profile_json || "{}") : {};
  const specRate = !membershipBenefit && !activePack && shop.tier_pricing_enabled
    ? Math.max(0, Number(shop.tier_surcharge_specialist ?? 100))
    : 0;
  const seat1Surcharge = barberProfile.tier === "specialist" ? specRate : 0;
  const seat2Surcharge = secondBarber && secondProfile.tier === "specialist" ? specRate : 0;
  const tierSurcharge = splitChair && secondBarber ? seat1Surcharge + seat2Surcharge : seat1Surcharge * guestCount;
  const isHomeVisit = Boolean(body.isHomeVisit);
  const homeAddress = isHomeVisit ? requireText(body.homeAddress, "Home visit address", 240, 5) : "";
  const travelFee = isHomeVisit
    ? (() => {
        if (!shop.home_visit_enabled) throw new HttpError(400, "This studio does not offer Home Visits.");
        return Math.max(0, Number(shop.home_visit_fee ?? 299));
      })()
    : 0;
  const peakDay = ["sat", "sun"].includes(
    new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }).toLowerCase(),
  );
  const peakHour = time >= "17:00" && time <= "21:00";
  const peakTokenAmount =
    shop.peak_token_enabled && (peakDay || peakHour)
      ? Math.max(20, Math.min(500, Number(shop.peak_token_amount ?? 50)))
      : 0;

  const perGuestSubtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  if (isCustomCut) {
    const hasPhoto = Boolean(String(body.referencePhoto || "").trim());
    const hasDesc = Boolean(String(body.referenceLabel || "").trim() || String(body.note || "").trim());
    if (!hasPhoto && !hasDesc) {
      throw new HttpError(400, "Upload a cut reference photo or describe your custom look first.");
    }
    if (membershipBenefit || activePack || splitChair) {
      throw new HttpError(400, "Custom-quoted cuts cannot be combined with memberships, prepaid passes, or Split-Chair booking.");
    }
  }
  const subtotal = isCustomCut ? 0 : perGuestSubtotal * guestCount + tierSurcharge + travelFee;
  const groupDiscount = !isCustomCut && !membershipBenefit && !activePack && guestCount >= 3 ? Math.round(subtotal * 0.1) : 0;
  let requestedPromoCode = "";
  let promoCode = groupDiscount ? `SQUAD${guestCount}` : "";
  let promoDiscount = 0;
  const hh = !isCustomCut && !membershipBenefit && !activePack ? happyHourMatch(shop, date, time) : null;
  const happyHourDiscount = hh
    ? Math.round(((subtotal - groupDiscount) * hh.discount) / 100)
    : 0;
  if (!isCustomCut && !membershipBenefit && !activePack && !happyHourDiscount && body.promoCode) {
    const requestedCode = String(body.promoCode).trim().toUpperCase();
    const promo = db
      .prepare(
        "SELECT * FROM promotions WHERE shop_id=? AND upper(code)=? ORDER BY rowid DESC LIMIT 1",
      )
      .get(shop.id, requestedCode);
    const today = new Date().toISOString().slice(0, 10);
    if (!promo || (promo.ends && promo.ends < today)) {
      throw new HttpError(400, "Promo code is invalid or expired for this shop.");
    }
    if (subtotal < (Number(promo.min_spend) || 0)) {
      throw new HttpError(
        400,
        `Minimum spend of ₹${promo.min_spend} required for ${promo.code}.`,
      );
    }
    requestedPromoCode = promo.code;
    promoCode = groupDiscount ? `${promo.code}+SQUAD` : promo.code;
    promoDiscount = Math.round(((subtotal - groupDiscount) * promo.discount) / 100);
  } else if (hh) {
    promoCode = groupDiscount ? `HAPPYHOUR${hh.discount}+SQUAD` : `HAPPYHOUR${hh.discount}`;
  }
  const availablePoints = Number(customer.loyalty_points) || 0;
  const priceBeforeLoyalty = Math.max(0, subtotal - groupDiscount - promoDiscount - happyHourDiscount);
  const loyaltyDiscountUsed =
    !isCustomCut && !membershipBenefit && !activePack && body.useLoyaltyReward && availablePoints >= 100 && priceBeforeLoyalty > 0
      ? Math.min(50, priceBeforeLoyalty)
      : 0;
  const discountAmount = groupDiscount + promoDiscount + happyHourDiscount + loyaltyDiscountUsed;

  const finalPrice =
    isCustomCut || membershipBenefit || activePack ? 0 : Math.max(0, subtotal - discountAmount);

  return {
    shop,
    barber,
    secondBarber,
    splitChair,
    selectedServices,
    primaryService,
    date,
    time,
    guestCount,
    groupLabel,
    totalDuration,
    membershipBenefit,
    packId: activePack?.id || "",
    tierSurcharge: isCustomCut ? 0 : tierSurcharge,
    isHomeVisit,
    homeAddress,
    travelFee: isCustomCut ? 0 : travelFee,
    peakTokenAmount,
    isCustomCut,
    subtotal,
    requestedPromoCode,
    promoCode,
    discountAmount,
    happyHourDiscount,
    loyaltyDiscountUsed,
    finalPrice,
  };
}

function createAppointment(customer, body, paymentOverride = null) {
  const {
    shop,
    barber,
    secondBarber,
    splitChair,
    selectedServices,
    primaryService,
    date,
    time,
    guestCount,
    groupLabel,
    totalDuration,
    membershipBenefit,
    packId,
    tierSurcharge,
    isHomeVisit,
    homeAddress,
    travelFee,
    peakTokenAmount,
    isCustomCut,
    subtotal,
    promoCode,
    discountAmount,
    happyHourDiscount,
    loyaltyDiscountUsed,
    finalPrice,
  } = calculateBookingCheckout(customer, body);

  const id = randomId("visit");
  const splitGroupId = splitChair && secondBarber ? randomId("split") : "";
  const paymentMethod = paymentOverride?.method
    ? paymentOverride.method
    : membershipBenefit
      ? "membership"
      : packId
        ? "pack"
        : ["at_salon", "upi_intent"].includes(body.paymentMethod)
          ? body.paymentMethod
          : "at_salon";
  if (!paymentOverride && !membershipBenefit && !packId && paymentMethod === "at_salon") {
    const ownerBilling = computeOwnerBilling(shop.owner_id);
    if (ownerBilling?.payAtSalonPaused) {
      throw new HttpError(
        400,
        "Pay at salon is paused for this studio while platform commission exceeds credit limit. Please pay online.",
      );
    }
  }
  const paymentStatus = paymentOverride?.status
    ? paymentOverride.status
    : membershipBenefit || packId
      ? "included"
      : "unpaid";
  const paymentRef = paymentOverride?.ref
    ? String(paymentOverride.ref)
    : paymentMethod === "upi_intent"
      ? optionalText(body.paymentRef, "Payment reference", 60) ||
        `UPI-DEMO-${Date.now().toString().slice(-6)}`
      : "";
  const checkinCode = String(Math.floor(1000 + Math.random() * 9000));
  const note = optionalText(body.note, "Appointment note", 500);
  const referencePhoto = body.referencePhoto ? cleanImage(body.referencePhoto, "Reference look photo") : "";
  const referenceLabel = optionalText(body.referenceLabel, "Reference style label", 80);

  const customPriceStatus = isCustomCut ? "awaiting_quote" : "";
  const insertStmt = db.prepare(
    `
    INSERT INTO appointments (id,shop_id,customer_id,barber_id,service_id,services_json,duration_minutes,guest_count,group_label,date,time,status,payment_status,payment_method,payment_ref,subtotal,discount_amount,promo_code,price,membership_benefit,note,checkin_code,happy_hour_discount,loyalty_discount_used,split_group_id,reference_photo,reference_label,is_home_visit,home_address,travel_fee,peak_token_amount,tier_surcharge,pack_id,is_custom_cut,custom_price_status,custom_quote_note,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,'pending',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `,
  );

  if (splitChair && secondBarber) {
    const halfSubtotal = Math.round(subtotal / 2);
    const halfDiscount = Math.round(discountAmount / 2);
    const halfPrice = Math.max(0, halfSubtotal - halfDiscount);
    const id2 = randomId("visit");
    const pin2 = String(Math.floor(1000 + Math.random() * 9000));
    const bar1Spec = JSON.parse(barber.profile_json || "{}").tier === "specialist" && !membershipBenefit && !packId && shop.tier_pricing_enabled
      ? Math.max(0, Number(shop.tier_surcharge_specialist ?? 100))
      : 0;
    const bar2Spec = JSON.parse(secondBarber.profile_json || "{}").tier === "specialist" && !membershipBenefit && !packId && shop.tier_pricing_enabled
      ? Math.max(0, Number(shop.tier_surcharge_specialist ?? 100))
      : 0;
    insertStmt.run(
      id, shop.id, customer.id, barber.id, primaryService.id, JSON.stringify(selectedServices.map((s) => s.id)),
      totalDuration, 1, groupLabel || "Split-Chair Express (Seat 1)", date, time,
      paymentStatus, paymentMethod, paymentRef, halfSubtotal, halfDiscount, promoCode, halfPrice,
      membershipBenefit, note, checkinCode, Math.round(happyHourDiscount / 2), Math.round(loyaltyDiscountUsed / 2),
      splitGroupId, referencePhoto, referenceLabel, isHomeVisit ? 1 : 0, homeAddress, travelFee, peakTokenAmount, bar1Spec, packId, 0, "", "", nowIso(),
    );
    insertStmt.run(
      id2, shop.id, customer.id, secondBarber.id, primaryService.id, JSON.stringify(selectedServices.map((s) => s.id)),
      totalDuration, 1, groupLabel || "Split-Chair Express (Seat 2)", date, time,
      paymentStatus, paymentMethod, paymentRef, subtotal - halfSubtotal, discountAmount - halfDiscount, promoCode, Math.max(0, finalPrice - halfPrice),
      null, note, pin2, happyHourDiscount - Math.round(happyHourDiscount / 2), loyaltyDiscountUsed - Math.round(loyaltyDiscountUsed / 2),
      splitGroupId, referencePhoto, referenceLabel, isHomeVisit ? 1 : 0, homeAddress, 0, 0, bar2Spec, "", 0, "", "", nowIso(),
    );
    pushNotification(secondBarber.id, {
      title: "Split-Chair partner booking",
      body: `${customer.name} booked twin simultaneous chairs with ${barber.name} & you at ${time}.`,
      kind: "booking",
      bookingId: id2,
    });
  } else {
    insertStmt.run(
      id, shop.id, customer.id, barber.id, primaryService.id, JSON.stringify(selectedServices.map((s) => s.id)),
      totalDuration, guestCount, groupLabel, date, time,
      paymentStatus, paymentMethod, paymentRef, subtotal, discountAmount, promoCode, finalPrice,
      membershipBenefit, note, checkinCode, happyHourDiscount, loyaltyDiscountUsed,
      "", referencePhoto, referenceLabel, isHomeVisit ? 1 : 0, homeAddress, travelFee, peakTokenAmount, tierSurcharge, packId, isCustomCut ? 1 : 0, customPriceStatus, "", nowIso(),
    );
  }
  if (packId) {
    db.prepare(
      "UPDATE visit_packs SET remaining_visits = MAX(0, remaining_visits - 1), status = CASE WHEN remaining_visits - 1 <= 0 THEN 'completed' ELSE 'active' END WHERE id=?",
    ).run(packId);
  }
  if (loyaltyDiscountUsed > 0) {
    db.prepare(
      "UPDATE users SET loyalty_points = MAX(0, COALESCE(loyalty_points, 0) - 100) WHERE id=?",
    ).run(customer.id);
  }

  const summaryNames = isCustomCut
    ? `Custom Cut (${referenceLabel || "Photo Look"})`
    : selectedServices.map((s) => s.name).join(" + ");
  const groupCopy =
    guestCount > 1
      ? ` (${guestCount} guests${groupLabel ? ` · ${groupLabel}` : ""})`
      : "";
  pushNotification(barber.id, {
    title: isCustomCut
      ? "📸 New Custom Cut Quote Request"
      : guestCount > 1
        ? `New ${guestCount}-guest group request`
        : "New booking request",
    body: isCustomCut
      ? `${customer.name} uploaded a custom style request on ${date} at ${time}. Review photo & send your price quote.`
      : `${customer.name} requested ${summaryNames}${groupCopy} on ${date} at ${time}.`,
    kind: "booking",
    bookingId: id,
  });
  pushNotification(shop.owner_id, {
    title: `New request at ${shop.name}`,
    body: `${customer.name} booked ${summaryNames}${groupCopy} with ${barber.name} (${date} · ${time}).`,
    kind: "booking",
    bookingId: id,
  });
  emitEvent([customer.id, barber.id, shop.owner_id], "booking.created", {
    id,
    shopId: shop.id,
    barberId: barber.id,
  });
  return id;
}

function syncCustomer(user, snapshot) {
  const profile = snapshot.customer || {};
  const name = requireText(profile.name, "Name", 120, 2);
  const phone = optionalText(profile.phone, "Phone", 40);
  const gender = validateGender(profile.gender, true);
  const preference = ["any", "male", "female", "nonbinary"].includes(
    profile.preferredBarberGender,
  )
    ? profile.preferredBarberGender
    : "any";
  const location = optionalText(profile.location, "City", 100);
  const region =
    profile.state && INDIA_REGIONS.has(profile.state)
      ? profile.state
      : user.region;
  const photo =
    profile.photo === undefined
      ? user.photo || ""
      : cleanCustomerPhoto(profile.photo, "Profile photo");
  db.prepare(
    "UPDATE users SET name=?,phone=?,gender=?,barber_preference=?,location=?,region=?,photo=? WHERE id=?",
  ).run(
    name,
    phone,
    gender,
    preference,
    location,
    region,
    photo,
    user.id,
  );
  const existing = new Map(
    db
      .prepare(
        "SELECT id,status,payment_status,membership_benefit FROM appointments WHERE customer_id=?",
      )
      .all(user.id)
      .map((row) => [row.id, row]),
  );
  const appointments = Array.isArray(snapshot.appointments)
    ? snapshot.appointments
    : [];
  for (const appointment of appointments) {
    const prior = existing.get(appointment.id);
    if (prior) {
      if (
        appointment.status === "cancelled" &&
        prior.status !== "cancelled" &&
        prior.status !== "completed"
      ) {
        db.prepare(
          "UPDATE appointments SET status='cancelled' WHERE id=? AND customer_id=?",
        ).run(prior.id, user.id);
      }
      continue;
    }
    if (appointment.status !== "pending")
      throw new HttpError(
        400,
        "New customer appointments must begin as pending requests.",
      );
    createAppointment(user, appointment);
  }
  const existingMemberships = new Set(
    db
      .prepare("SELECT id FROM memberships WHERE customer_id=?")
      .all(user.id)
      .map((row) => row.id),
  );
  for (const membership of Array.isArray(snapshot.memberships)
    ? snapshot.memberships
    : []) {
    if (existingMemberships.has(membership.id)) continue;
    const shopId = String(membership.shopId || "");
    const shop = db.prepare("SELECT id FROM shops WHERE id=?").get(shopId);
    if (!shop)
      throw new HttpError(
        404,
        "Choose a Fade Masters-registered shop for membership.",
      );
    const benefits =
      user.gender === "female"
        ? ["layercut", "browdesign", "cleanup"]
        : user.gender === "male"
          ? ["haircut", "beardshape", "faceclean"]
          : [];
    if (
      !benefits.length ||
      !benefits.every((id) => {
        const service = serviceRecord(id, shopId);
        return service && audienceAllows(userView(user), service);
      })
    )
      throw new HttpError(
        400,
        "This shop does not offer all membership facilities matching your profile.",
      );
    db.prepare(
      "INSERT INTO memberships (id,customer_id,shop_id,status,plan_price,payment_status,requested_at) VALUES (?,?,?,'pending',499,'demo_unpaid',?)",
    ).run(randomId("member"), user.id, shop.id, nowIso());
  }
}

function syncBarber(user, snapshot) {
  const prior = new Map(
    db
      .prepare(
        "SELECT id,status,payment_status FROM appointments WHERE barber_id=?",
      )
      .all(user.id)
      .map((row) => [row.id, row]),
  );
  for (const appointment of Array.isArray(snapshot.appointments)
    ? snapshot.appointments
    : []) {
    const old = prior.get(appointment.id);
    if (!old || appointment.status === old.status) continue;
    if (
      old.status === "pending" &&
      ["confirmed", "cancelled"].includes(appointment.status)
    ) {
      db.prepare(
        "UPDATE appointments SET status=? WHERE id=? AND barber_id=?",
      ).run(appointment.status, old.id, user.id);
    } else if (
      old.status === "confirmed" &&
      appointment.status === "completed"
    ) {
      db.prepare(
        "UPDATE appointments SET status='completed' WHERE id=? AND barber_id=?",
      ).run(old.id, user.id);
    } else {
      throw new HttpError(
        403,
        "That appointment status change is not allowed.",
      );
    }
    if (
      appointment.paymentStatus === "paid" &&
      old.payment_status === "unpaid" &&
      appointment.status === "completed"
    ) {
      db.prepare(
        "UPDATE appointments SET payment_status='recorded' WHERE id=? AND barber_id=?",
      ).run(old.id, user.id);
    }
  }
}

function syncOwner(user, snapshot) {
  const incomingShops = Array.isArray(snapshot.shops) ? snapshot.shops : [];
  const incomingById = new Map(
    incomingShops.map((shop) => [String(shop.id), shop]),
  );
  for (const [id, item] of incomingById) {
    const old = db
      .prepare("SELECT id FROM shops WHERE id=? AND owner_id=?")
      .get(id, user.id);
    const exists = db.prepare("SELECT id FROM shops WHERE id=?").get(id);
    if (old) addOrUpdateShop(user, item, false);
    else if (!exists && item.ownerId === user.id)
      addOrUpdateShop(user, item, true);
  }

  const shopIds = new Set(
    db
      .prepare("SELECT id FROM shops WHERE owner_id=?")
      .all(user.id)
      .map((row) => row.id),
  );
  const customInput = Array.isArray(snapshot.customServices)
    ? snapshot.customServices
    : [];
  const customIds = new Set();
  for (const service of customInput) {
    const shopId = String(service.shopId || "");
    if (!shopIds.has(shopId)) continue;
    const id = requireText(String(service.id || ""), "Service ID", 100);
    const name = requireText(service.name, "Service name", 120, 2);
    const category = requireText(service.category, "Service category", 60);
    const audience = ["male", "female", "all"].includes(service.audience)
      ? service.audience
      : "all";
    const price = Number(service.price);
    const duration = Number(service.duration);
    if (
      !Number.isInteger(price) ||
      price < 0 ||
      price > 1000000 ||
      !Number.isInteger(duration) ||
      duration < 5 ||
      duration > 240
    )
      throw new HttpError(400, "Custom service price or duration is invalid.");
    const existing = db
      .prepare("SELECT owner_id,shop_id FROM custom_services WHERE id=?")
      .get(id);
    if (
      existing &&
      (existing.owner_id !== user.id || existing.shop_id !== shopId)
    )
      throw new HttpError(403, "Cannot edit another shop's service.");
    if (!existing && !/^custom-[a-zA-Z0-9-]{5,90}$/.test(id))
      throw new HttpError(400, "Invalid custom service ID.");
    db.prepare(
      `
      INSERT INTO custom_services (id,shop_id,owner_id,name,category,price,duration,description,audience)
      VALUES (?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,duration=excluded.duration,description=excluded.description,audience=excluded.audience
    `,
    ).run(
      id,
      shopId,
      user.id,
      name,
      category,
      price,
      duration,
      optionalText(service.description, "Service description", 500),
      audience,
    );
    customIds.add(id);
  }

  for (const id of shopIds) {
    const incoming = incomingById.get(id);
    if (!incoming) continue;
    setShopServices(
      user,
      id,
      Array.isArray(incoming.services) ? incoming.services : [],
      incoming.servicePrices || {},
    );
  }

  const incomingBarbers = Array.isArray(snapshot.barbers)
    ? snapshot.barbers
    : [];
  for (const barber of incomingBarbers) {
    const barberId = String(barber.id || "");
    const current = db
      .prepare("SELECT * FROM users WHERE id=? AND role='barber'")
      .get(barberId);
    if (current && current.owner_id !== user.id) continue;
    if (!current && barber.ownerId === user.id) {
      const shopId = String(barber.shopId || "");
      if (!shopIds.has(shopId))
        throw new HttpError(
          403,
          "Assign a new barber to one of your own shops.",
        );
      createBarber(user, shopId, barber);
      continue;
    }
    if (!current) continue;
    const profile = JSON.parse(current.profile_json || "{}");
    const updated = {
      ...profile,
      specialty: requireText(
        barber.specialty || profile.specialty,
        "Specialty",
        160,
        2,
      ),
      tier: ["intern", "regular", "specialist"].includes(barber.tier)
        ? barber.tier
        : profile.tier,
      base: Math.min(10000000, Math.max(0, Number(barber.base) || 0)),
      commission: Math.min(
        10000000,
        Math.max(0, Number(barber.commission) || 0),
      ),
      initials: requireText(
        barber.initials || profile.initials || barber.name,
        "Initials",
        6,
      ),
      active: barber.active !== false,
      photo: cleanImage(barber.photo, "Barber photo"),
      workPhotos: Array.isArray(barber.workPhotos)
        ? barber.workPhotos.slice(0, 10).map((photo) =>
            typeof photo === "string"
              ? cleanImage(photo, "Work photo")
              : {
                  url: cleanImage(photo.url, "Work photo"),
                  caption: optionalText(photo.caption, "Work caption", 120),
                },
          )
        : [],
      duties: optionalText(barber.duties || profile.duties, "Duties", 240),
    };
    const email = validEmail(barber.email || current.email);
    db.prepare(
      "UPDATE users SET name=?,email=?,email_lc=?,gender=?,active=?,profile_json=? WHERE id=? AND owner_id=?",
    ).run(
      requireText(barber.name, "Barber name", 120, 2),
      email,
      email,
      validateGender(barber.gender, true),
      updated.active ? 1 : 0,
      JSON.stringify(updated),
      current.id,
      user.id,
    );
  }

  const staffInput =
    snapshot.shopStaff && typeof snapshot.shopStaff === "object"
      ? snapshot.shopStaff
      : {};
  for (const shopId of shopIds) {
    const row = incomingById.get(shopId);
    const desired = Array.isArray(staffInput[shopId])
      ? staffInput[shopId]
      : Array.isArray(row?.barberIds)
        ? row.barberIds
        : [];
    const allowed = desired.filter((barberId) => {
      const barber = db
        .prepare(
          "SELECT id FROM users WHERE id=? AND role='barber' AND owner_id=? AND active=1",
        )
        .get(String(barberId), user.id);
      return Boolean(barber);
    });
    db.prepare(
      "DELETE FROM barber_shops WHERE shop_id=? AND barber_id IN (SELECT id FROM users WHERE owner_id=?)",
    ).run(shopId, user.id);
    const link = db.prepare(
      "INSERT OR IGNORE INTO barber_shops (shop_id,barber_id) VALUES (?,?)",
    );
    for (const barberId of new Set(allowed)) link.run(shopId, barberId);
  }

  const settings = snapshot.ownerSettings?.[user.id] || {};
  const incentiveAmount = Math.min(
    10000000,
    Math.max(0, Math.round(Number(settings.amount) || 0)),
  );
  const incentiveTarget = Math.min(
    10000,
    Math.max(1, Math.round(Number(settings.target) || 20)),
  );
  db.prepare(
    `
    INSERT INTO owner_settings (owner_id,incentive_amount,incentive_target) VALUES (?,?,?)
    ON CONFLICT(owner_id) DO UPDATE SET incentive_amount=excluded.incentive_amount,incentive_target=excluded.incentive_target
  `,
  ).run(user.id, incentiveAmount, incentiveTarget);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const payroll =
    snapshot.payrollPaid && typeof snapshot.payrollPaid === "object"
      ? snapshot.payrollPaid
      : {};
  for (const [barberId, paid] of Object.entries(payroll)) {
    if (
      !db
        .prepare(
          "SELECT id FROM users WHERE id=? AND role='barber' AND owner_id=?",
        )
        .get(barberId, user.id)
    )
      continue;
    db.prepare(
      "INSERT INTO payroll (barber_id,month,paid) VALUES (?,?,?) ON CONFLICT(barber_id,month) DO UPDATE SET paid=excluded.paid",
    ).run(barberId, currentMonth, paid ? 1 : 0);
  }

  const incomingMemberships = Array.isArray(snapshot.memberships)
    ? snapshot.memberships
    : [];
  for (const membership of incomingMemberships) {
    if (!["active", "cancelled"].includes(membership.status)) continue;
    db.prepare(
      `
      UPDATE memberships SET status=? WHERE id=? AND status='pending'
      AND shop_id IN (SELECT id FROM shops WHERE owner_id=?)
    `,
    ).run(membership.status, membership.id, user.id);
  }

  const incomingPromotions = Array.isArray(snapshot.promotions)
    ? snapshot.promotions
    : [];
  const allowedPromotions = incomingPromotions.filter((promo) =>
    shopIds.has(String(promo.shopId || "")),
  );
  const existingPromotionIds = new Set(
    db
      .prepare("SELECT id FROM promotions WHERE owner_id=?")
      .all(user.id)
      .map((row) => row.id),
  );
  for (const promo of allowedPromotions) {
    const id = String(promo.id || "");
    if (existingPromotionIds.has(id)) continue;
    const code = optionalText(promo.code, "Promo code", 24)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const minSpend = Math.max(0, Math.min(100000, Number(promo.minSpend) || 0));
    db.prepare(
      "INSERT INTO promotions (id,owner_id,shop_id,name,discount,code,min_spend,ends,description) VALUES (?,?,?,?,?,?,?,?,?)",
    ).run(
      randomId("promo"),
      user.id,
      String(promo.shopId),
      requireText(promo.name, "Promotion name", 120, 2),
      Math.min(90, Math.max(1, Number(promo.discount) || 1)),
      code,
      minSpend,
      optionalText(promo.ends, "Promotion end date", 10),
      requireText(promo.description, "Promotion details", 300, 2),
    );
  }
}

function syncState(user, snapshot) {
  if (!snapshot || typeof snapshot !== "object")
    throw new HttpError(400, "Invalid app state.");
  transaction(() => {
    if (user.role === "customer") syncCustomer(user, snapshot);
    else if (user.role === "barber") syncBarber(user, snapshot);
    else syncOwner(user, snapshot);
  });
  return bootstrap(sqlUser.get(user.id));
}

function createSession(user, res, req = null) {
  db.prepare("DELETE FROM sessions WHERE expires_at<=?").run(Date.now());
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  db.prepare(
    "INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)",
  ).run(sha256(token), user.id, expiresAt, nowIso());
  const secure = isSecureRequest(req);
  res.setHeader(
    "Set-Cookie",
    `fm_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800${secure ? "; Secure" : ""}`,
  );
}

function clearSession(req, res) {
  const cookies = parseCookies(req);
  if (cookies.fm_session)
    db.prepare("DELETE FROM sessions WHERE token_hash=?").run(
      sha256(cookies.fm_session),
    );
  const secure = isSecureRequest(req);
  res.setHeader(
    "Set-Cookie",
    `fm_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`,
  );
}

async function readJson(req, maxBytes = 1024 * 1024) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes)
      throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request must contain valid JSON.");
  }
}

function sendJson(res, status, value) {
  const data = JSON.stringify(value);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(data),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(data);
}

function checkOrigin(req) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return;
  const origin = req.headers.origin;
  if (!origin) return;
  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    throw new HttpError(403, "Invalid request origin.");
  }
  const expectedHost =
    process.env.TRUST_PROXY === "1" && req.headers["x-forwarded-host"]
      ? String(req.headers["x-forwarded-host"]).split(",")[0].trim()
      : req.headers.host;
  if (parsed.host !== expectedHost) {
    throw new HttpError(403, "Cross-origin changes are not allowed.");
  }
}

async function placesSearch(url) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return { available: false, results: [] };
  const latitude = Number(url.searchParams.get("lat"));
  const longitude = Number(url.searchParams.get("lng"));
  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180
  ) {
    throw new HttpError(
      400,
      "Valid coordinates are required for nearby Google Places discovery.",
    );
  }
  const query = optionalText(
    url.searchParams.get("query") || "salon and barber shop",
    "Search query",
    120,
  );
  const response = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.rating,places.userRatingCount",
      },
      body: JSON.stringify({
        textQuery: query,
        locationBias: {
          circle: { center: { latitude, longitude }, radius: 15000 },
        },
        maxResultCount: 10,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok)
    throw new HttpError(
      502,
      "Google Places could not return nearby results. Check the server key and Places API access.",
    );
  const payload = await response.json();
  return {
    available: true,
    results: (payload.places || []).map((place) => ({
      id: place.id,
      name: place.displayName?.text || "Salon listing",
      address: place.formattedAddress || "",
      lat: place.location?.latitude ?? null,
      lng: place.location?.longitude ?? null,
      mapsUrl: place.googleMapsUri || "",
      rating: place.rating ?? null,
      reviewCount: place.userRatingCount ?? 0,
      source: "Google Places",
      bookable: false,
    })),
  };
}

async function fetchGooglePlacesAround(lat, lng, radiusKm = 15, locCtx = {}) {
  const key = String(process.env.GOOGLE_MAPS_API_KEY || "").trim();
  if (!key || !Number.isFinite(lat) || !Number.isFinite(lng)) return [];
  const cacheKey = `gplaces:${lat.toFixed(2)},${lng.toFixed(2)},${radiusKm}`;
  const cached = geoCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const queries = ["hair salon and barber shop", "ladies beauty parlour"];
  const radiusMeters = Math.min(25000, Math.max(3000, Math.round(radiusKm * 1000)));
  const responses = await Promise.all(
    queries.map((textQuery) =>
      fetchExternalJson("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.rating,places.userRatingCount,places.nationalPhoneNumber",
        },
        body: JSON.stringify({
          textQuery,
          locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: radiusMeters } },
          maxResultCount: 15,
        }),
        timeoutMs: 7000,
      }).catch(() => null),
    ),
  );

  const seen = new Set();
  const out = [];
  let idx = 0;
  for (const payload of responses) {
    for (const place of payload?.places || []) {
      const pLat = Number(place.location?.latitude);
      const pLng = Number(place.location?.longitude);
      if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) continue;
      const name = String(place.displayName?.text || "").trim();
      if (!name) continue;
      const dKm = distanceKm(lat, lng, pLat, pLng);
      if (dKm > radiusKm + 3) continue;
      const dedupe = `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}::${pLat.toFixed(3)}`;
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);
      const { audience, typeLabel } = classifyOsmListing({}, name);
      const { photo, fallbackPhoto } = osmPhotoUrls({}, audience, idx++);
      const addr = String(place.formattedAddress || "");
      const pinMatch = addr.match(/\b(\d{6})\b/);
      out.push({
        id: `gplace-${place.id}`,
        name,
        area: locCtx.area || locCtx.city || "Local area",
        city: locCtx.city || "India",
        region: locCtx.state || "India",
        pincode: pinMatch ? pinMatch[1] : locCtx.pincode || "",
        address: addr || `Near ${locCtx.area || locCtx.city || "your GPS location"}`,
        lat: pLat,
        lng: pLng,
        audience,
        typeLabel,
        photo,
        fallbackPhoto,
        phone: String(place.nationalPhoneNumber || "").trim(),
        open: "Local hours",
        distanceKm: dKm,
        registered: false,
        bookable: false,
        rating: Number.isFinite(Number(place.rating)) ? Number(place.rating) : null,
        ratingCount: Number(place.userRatingCount) || 0,
        source: "google_places",
        mapsUrl:
          place.googleMapsUri ||
          `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${pLat},${pLng}`)}`,
      });
    }
  }
  if (out.length > 0) {
    boundedMapSet(geoCache, cacheKey, { expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS, value: out }, 1000);
  }
  return out;
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const rad = (value) => (value * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

let customGeoFetcher = null;
function setGeoFetcher(fn) {
  customGeoFetcher = typeof fn === "function" ? fn : null;
}

const geoCache = new Map();
const DIRECTORY_CACHE_TTL_MS = 20 * 60 * 1000;

async function fetchExternalJson(url, options = {}) {
  if (customGeoFetcher) return customGeoFetcher(url, options);
  const appSite = String(process.env.APP_URL || "https://fade-masters.onrender.com").trim();
  const res = await fetch(url, {
    ...options,
    headers: {
      "User-Agent": `FadeMasters-IndiaDirectory/1.0 (+${appSite})`,
      Accept: "application/json",
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(options.timeoutMs || 7000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function normalizeIndianState(rawState) {
  const raw = String(rawState || "").trim();
  if (!raw) return "";
  if (INDIA_REGIONS.has(raw)) return raw;
  const lower = raw.toLowerCase();
  const aliases = {
    "nct of delhi": "Delhi",
    "new delhi": "Delhi",
    "national capital territory of delhi": "Delhi",
    orissa: "Odisha",
    pondicherry: "Puducherry",
    "jammu & kashmir": "Jammu and Kashmir",
    "andaman & nicobar islands": "Andaman and Nicobar Islands",
    "andaman and nicobar": "Andaman and Nicobar Islands",
    "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    chattisgarh: "Chhattisgarh",
    telengana: "Telangana",
    uttaranchal: "Uttarakhand",
  };
  if (aliases[lower]) return aliases[lower];
  for (const region of INDIA_REGIONS) {
    if (region.toLowerCase() === lower) return region;
  }
  return "";
}

const INDIA_DIRECTORY_LISTINGS = [
  ["dir-del-m1", "Connaught Gentleman's Barber Club", "Connaught Place", "New Delhi", "Delhi", "110001", "Block B, Inner Circle, Connaught Place, New Delhi", 28.6328, 77.2197, "male", "Men's Barber Studio", "/assets/images/mens-fade-haircut.jpg", "+91 11 4150 2201", "09:30–21:00"],
  ["dir-del-w1", "Shahnaz & Silk Ladies Beauty Parlour", "Lajpat Nagar II", "New Delhi", "Delhi", "110024", "Central Market Road, Lajpat Nagar II, New Delhi", 28.5677, 77.2433, "female", "Women's Beauty Parlour", "/assets/images/womens-bridal-makeup.jpg", "+91 11 4100 7788", "10:00–20:30"],
  ["dir-del-w2", "Hauz Khas Glow & Nail Sanctuary", "Hauz Khas", "New Delhi", "Delhi", "110016", "24 Hauz Khas Village Market, New Delhi", 28.5535, 77.1944, "female", "Women's Beauty Parlour", "/assets/images/womens-facial-glow.jpg", "", "10:00–20:00"],
  ["dir-mum-m1", "Fort Heritage Barbershop", "Fort", "Mumbai", "Maharashtra", "400001", "Horniman Circle, Kala Ghoda, Fort, Mumbai", 18.9322, 72.8326, "male", "Men's Barber Studio", "/assets/images/mens-beard-shave.jpg", "", "09:00–21:00"],
  ["dir-mum-w1", "Roop Nikhar Women's Beauty Parlour", "Bandra West", "Mumbai", "Maharashtra", "400050", "Hill Road, Opposite Mehboob Studio, Bandra West, Mumbai", 19.0544, 72.8295, "female", "Women's Beauty Parlour", "/assets/images/womens-hair-styling.jpg", "+91 22 2642 3309", "10:00–20:30"],
  ["dir-mum-w2", "Lokhandwala Rose Beauty Parlour & Bridal", "Andheri West", "Mumbai", "Maharashtra", "400053", "Back Road, Lokhandwala Complex, Andheri West, Mumbai", 19.1419, 72.8266, "female", "Women's Beauty Parlour", "/assets/images/womens-nails-pedicure.jpg", "", "10:30–21:00"],
  ["dir-blr-m1", "Indiranagar Precision Fades", "Indiranagar", "Bengaluru", "Karnataka", "560038", "12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru", 12.9718, 77.6412, "male", "Men's Barber Studio", "/assets/images/mens-fade-haircut.jpg", "", "09:30–21:00"],
  ["dir-blr-w1", "Apsara Ladies Beauty Parlour & Spa", "Indiranagar", "Bengaluru", "Karnataka", "560038", "100 Feet Road, Indiranagar, Bengaluru", 12.9784, 77.6408, "female", "Women's Beauty Parlour", "/assets/images/womens-facial-glow.jpg", "+91 80 4123 9981", "10:00–20:30"],
  ["dir-blr-w2", "Koramangala Velvet Beauty Parlour", "Koramangala", "Bengaluru", "Karnataka", "560034", "80 Feet Road, 4th Block, Koramangala, Bengaluru", 12.9352, 77.6245, "female", "Women's Beauty Parlour", "/assets/images/womens-hair-styling.jpg", "", "10:00–20:30"],
  ["dir-kol-m1", "Esplanade Classic Men's Parlour", "Esplanade", "Kolkata", "West Bengal", "700001", "Chowringhee Lane, Near New Market, Kolkata", 22.5626, 88.3536, "male", "Men's Barber Studio", "/assets/images/mens-beard-shave.jpg", "", "09:00–21:00"],
  ["dir-kol-w1", "Anandamayi Ladies Beauty Parlour", "Gariahat", "Kolkata", "West Bengal", "700029", "Rash Behari Avenue, Gariahat Crossing, Kolkata", 22.5179, 88.3653, "female", "Women's Beauty Parlour", "/assets/images/womens-bridal-makeup.jpg", "+91 33 2464 8120", "10:00–20:30"],
  ["dir-kol-w2", "Salt Lake Silk Beauty Parlour & Nail Bar", "Bidhannagar", "Kolkata", "West Bengal", "700091", "Sector I, City Centre Lane, Salt Lake, Kolkata", 22.5892, 88.4094, "female", "Women's Beauty Parlour", "/assets/images/womens-nails-pedicure.jpg", "", "10:00–20:30"],
  ["dir-mdn-m1", "Medinipur Royal Men's Parlour", "Keranitola", "Midnapore", "West Bengal", "721101", "Station Road, Keranitola, Midnapore", 22.4257, 87.3199, "male", "Men's Barber Studio", "/assets/images/mens-fade-haircut.jpg", "", "09:00–21:00"],
  ["dir-mdn-w1", "Rupashi Ladies Beauty Parlour & Bridal", "Collectorate More", "Midnapore", "West Bengal", "721101", "Ring Road, Near College Square, Midnapore", 22.4309, 87.3215, "female", "Women's Beauty Parlour", "/assets/images/womens-bridal-makeup.jpg", "", "10:00–20:00"],
  ["dir-che-m1", "Adyar Gentlemen's Lounge", "Adyar", "Chennai", "Tamil Nadu", "600020", "LB Road, Indira Nagar, Adyar, Chennai", 13.0012, 80.2565, "male", "Men's Barber Studio", "/assets/images/mens-facial-spa.jpg", "", "09:30–21:00"],
  ["dir-che-w1", "Kaveri Women's Beauty Parlour", "T. Nagar", "Chennai", "Tamil Nadu", "600017", "Usman Road, Panagal Park, T. Nagar, Chennai", 13.0418, 80.2341, "female", "Women's Beauty Parlour", "/assets/images/womens-facial-glow.jpg", "", "10:00–20:30"],
  ["dir-hyd-m1", "Jubilee Craft Barbers", "Jubilee Hills", "Hyderabad", "Telangana", "500033", "Road No. 36, Jubilee Hills, Hyderabad", 17.4326, 78.4071, "male", "Men's Barber Studio", "/assets/images/mens-fade-haircut.jpg", "", "09:30–21:30"],
  ["dir-hyd-w1", "Nizam Glow Women's Beauty Parlour", "Banjara Hills", "Hyderabad", "Telangana", "500034", "Road No. 12, Banjara Hills, Hyderabad", 17.4156, 78.4347, "female", "Women's Beauty Parlour", "/assets/images/womens-hair-styling.jpg", "", "10:00–20:30"],
  ["dir-pun-m1", "FC Road Sharp Barber Lounge", "Shivajinagar", "Pune", "Maharashtra", "411004", "Fergusson College Road, Deccan Gymkhana, Pune", 18.5236, 73.8414, "male", "Men's Barber Studio", "/assets/images/mens-beard-shave.jpg", "", "09:30–21:00"],
  ["dir-pun-w1", "Deccan Rose Women's Beauty Parlour", "Deccan", "Pune", "Maharashtra", "411004", "JM Road, Opposite Sambhaji Park, Pune", 18.5204, 73.847, "female", "Women's Beauty Parlour", "/assets/images/womens-nails-pedicure.jpg", "", "10:00–20:30"],
  ["dir-jai-m1", "MI Road Rajputana Barber Club", "MI Road", "Jaipur", "Rajasthan", "302001", "Mirza Ismail Road, Panch Batti, Jaipur", 26.9154, 75.8058, "male", "Men's Barber Studio", "/assets/images/mens-fade-haircut.jpg", "", "09:30–21:00"],
  ["dir-jai-w1", "Maharani Ladies Beauty Parlour & Mehendi", "Vaishali Nagar", "Jaipur", "Rajasthan", "302021", "Amrapali Marg, Vaishali Nagar, Jaipur", 26.9116, 75.7444, "female", "Women's Beauty Parlour", "/assets/images/womens-bridal-makeup.jpg", "", "10:00–20:30"],
  ["dir-lko-w1", "Awadh Grace Women's Beauty Parlour", "Hazratganj", "Lucknow", "Uttar Pradesh", "226001", "Mahatma Gandhi Marg, Hazratganj, Lucknow", 26.85, 80.9462, "female", "Women's Beauty Parlour", "/assets/images/womens-facial-glow.jpg", "", "10:00–20:30"],
  ["dir-pat-w1", "Patliputra Queens Ladies Beauty Parlour", "Boring Road", "Patna", "Bihar", "800001", "Boring Road Crossing, Patna", 25.6155, 85.1185, "female", "Women's Beauty Parlour", "/assets/images/womens-bridal-makeup.jpg", "", "10:00–20:00"],
  ["dir-ahm-w1", "Sabarmati Glow Women's Beauty Parlour", "Navrangpura", "Ahmedabad", "Gujarat", "380009", "CG Road, Navrangpura, Ahmedabad", 23.0338, 72.5597, "female", "Women's Beauty Parlour", "/assets/images/womens-hair-styling.jpg", "", "10:00–20:30"],
  ["dir-chd-u1", "Sector 17 Heritage Unisex Salon & Parlour", "Sector 17", "Chandigarh", "Chandigarh", "160017", "SCO 42, Sector 17-E Plaza, Chandigarh", 30.7415, 76.7834, "all", "Unisex Salon & Parlour", "/assets/images/salon-lounge-cover.jpg", "", "09:30–21:00"],
  ["dir-koc-w1", "Malabar Silk Ladies Beauty Parlour", "MG Road", "Kochi", "Kerala", "682011", "MG Road, Ernakulam South, Kochi", 9.9698, 76.2869, "female", "Women's Beauty Parlour", "/assets/images/womens-facial-glow.jpg", "", "09:30–20:00"],
  ["dir-guw-w1", "Brahmaputra Glow Women's Beauty Parlour", "GS Road", "Guwahati", "Assam", "781005", "GS Road, ABC Point, Guwahati", 26.1542, 91.7736, "female", "Women's Beauty Parlour", "/assets/images/womens-hair-styling.jpg", "", "10:00–20:00"],
].map(([id, name, area, city, region, pincode, address, lat, lng, audience, typeLabel, photo, phone, open]) => ({
  id, name, area, city, region, pincode, address, lat, lng, audience, typeLabel, photo, fallbackPhoto: photo, phone, open,
  registered: false, bookable: false, source: "india_directory",
  mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`,
}));

function buildFallbackLocation(lat, lng, extra = {}) {
  const cleanLat = Number(lat);
  const cleanLng = Number(lng);
  return {
    fullAddress: extra.fullAddress || `GPS Coordinates: ${cleanLat.toFixed(5)}, ${cleanLng.toFixed(5)}, India`,
    area: extra.area || "",
    city: extra.city || "",
    district: extra.district || "",
    state: extra.state || "",
    pincode: extra.pincode || "",
    lat: cleanLat,
    lng: cleanLng,
    postOffices: extra.postOffices || [],
    source: extra.source || "coordinates",
  };
}

async function reverseGeocodeCoords(lat, lng) {
  const key = `rev:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = geoCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const [nomRes, photonRes, bdcRes] = await Promise.allSettled([
    fetchExternalJson(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`,
      { timeoutMs: 5500 },
    ),
    fetchExternalJson(
      `https://photon.komoot.io/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
      { timeoutMs: 5500 },
    ),
    fetchExternalJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`,
      { timeoutMs: 5500 },
    ),
  ]);

  const nom = nomRes.status === "fulfilled" && nomRes.value && typeof nomRes.value === "object" ? nomRes.value : null;
  const nomAddr = nom?.address || {};
  const photonProps =
    photonRes.status === "fulfilled" && Array.isArray(photonRes.value?.features) && photonRes.value.features[0]?.properties
      ? photonRes.value.features[0].properties
      : {};
  const bdc = bdcRes.status === "fulfilled" && bdcRes.value && typeof bdcRes.value === "object" ? bdcRes.value : {};
  const bdcAdmin = Array.isArray(bdc.localityInfo?.administrative) ? bdc.localityInfo.administrative : [];
  const bdcDistrict = bdcAdmin.find((a) => /district/i.test(String(a?.description || a?.name || "")))?.name || "";

  let street = nomAddr.road || nomAddr.pedestrian || nomAddr.residential || photonProps.street || photonProps.name || "";
  let area =
    nomAddr.suburb ||
    nomAddr.neighbourhood ||
    nomAddr.quarter ||
    nomAddr.village ||
    nomAddr.hamlet ||
    photonProps.district ||
    photonProps.locality ||
    bdc.locality ||
    "";
  let city =
    nomAddr.city ||
    nomAddr.town ||
    nomAddr.municipality ||
    photonProps.city ||
    bdc.city ||
    photonProps.county ||
    "";
  let district =
    nomAddr.state_district ||
    nomAddr.county ||
    bdcDistrict.replace(/\s+district$/i, "") ||
    photonProps.county ||
    "";
  let state = normalizeIndianState(nomAddr.state || photonProps.state || bdc.principalSubdivision || "");
  const pinMatch = [nomAddr.postcode, photonProps.postcode, bdc.postcode]
    .map((v) => String(v || "").trim())
    .find((v) => /^\d{6}$/.test(v));
  const pincode = pinMatch || "";

  let postOffices = [];
  if (pincode) {
    try {
      const poData = await fetchExternalJson(`https://api.postalpincode.in/pincode/${pincode}`, { timeoutMs: 4500 });
      const first = Array.isArray(poData) ? poData[0] : null;
      if (first?.Status === "Success" && Array.isArray(first.PostOffice) && first.PostOffice.length) {
        const po = first.PostOffice[0];
        postOffices = first.PostOffice.slice(0, 6).map((p) => p.Name).filter(Boolean);
        if (!area) area = po.Name || area;
        if (!city) city = po.Block && po.Block !== "NA" ? po.Block : po.District || city;
        if (!district) district = po.District || district;
        if (!state) state = normalizeIndianState(po.State) || state;
      }
    } catch {}
  }

  const parts = [];
  for (const part of [street, area, city, district, state, pincode]) {
    const clean = String(part || "").trim();
    if (clean && !parts.some((p) => p.toLowerCase() === clean.toLowerCase())) parts.push(clean);
  }
  const hasRealPlace = Boolean(area || city || state || pincode);
  if (hasRealPlace) {
    const source = nom?.display_name
      ? "nominatim"
      : photonProps.city || photonProps.postcode || photonProps.state
        ? "photon"
        : "bigdatacloud";
    const result = {
      fullAddress: nom?.display_name || `${parts.join(", ")}, India`,
      street,
      area: area || city,
      city: city || district,
      district,
      state,
      pincode,
      lat,
      lng,
      postOffices,
      source,
    };
    boundedMapSet(geoCache, key, { expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS, value: result }, 1000);
    return result;
  }

  const matchedDir = INDIA_DIRECTORY_LISTINGS.map((d) => ({
    ...d,
    dKm: distanceKm(lat, lng, d.lat, d.lng),
  }))
    .sort((a, b) => a.dKm - b.dKm)[0];
  if (matchedDir && matchedDir.dKm <= 25) {
    return buildFallbackLocation(lat, lng, {
      fullAddress: `Near ${matchedDir.area}, ${matchedDir.city}, ${matchedDir.region} ${matchedDir.pincode}, India`,
      area: matchedDir.area,
      city: matchedDir.city,
      state: matchedDir.region,
      pincode: matchedDir.pincode,
      source: "nearest_locality",
    });
  }
  return buildFallbackLocation(lat, lng);
}

async function lookupIndiaLocation(queryText) {
  const q = requireText(queryText, "Location or pincode", 140);
  const key = `loc:${q.toLowerCase()}`;
  const cached = geoCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const isPincode = /^\d{6}$/.test(q);
  if (isPincode) {
    let postData = null;
    let nomData = null;
    const [poRes, nomRes] = await Promise.allSettled([
      fetchExternalJson(`https://api.postalpincode.in/pincode/${q}`, { timeoutMs: 6500 }),
      fetchExternalJson(
        `https://nominatim.openstreetmap.org/search?postalcode=${q}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`,
        { timeoutMs: 6500 },
      ),
    ]);
    if (poRes.status === "fulfilled" && Array.isArray(poRes.value) && poRes.value[0]?.Status === "Success") {
      postData = poRes.value[0].PostOffice || [];
    }
    if (nomRes.status === "fulfilled" && Array.isArray(nomRes.value) && nomRes.value[0]) {
      nomData = nomRes.value[0];
    }

    const firstPo = postData?.[0] || null;
    const state = normalizeIndianState(firstPo?.State || nomData?.address?.state || "");
    const district = firstPo?.District || nomData?.address?.state_district || "";
    const city = (firstPo?.Block && firstPo.Block !== "NA" ? firstPo.Block : "") || district || nomData?.address?.city || nomData?.address?.town || "";
    const area = firstPo?.Name || nomData?.address?.suburb || "";
    const postOffices = (postData || []).map((p) => p.Name).filter(Boolean).slice(0, 8);

    let lat = nomData ? Number(nomData.lat) : null;
    let lng = nomData ? Number(nomData.lon) : null;
    if ((lat === null || lng === null) && (area || district || state)) {
      try {
        const fallbackNom = await fetchExternalJson(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent([area, district, state, "India"].filter(Boolean).join(", "))}&countrycodes=in&format=jsonv2&limit=1`,
          { timeoutMs: 5500 },
        );
        if (Array.isArray(fallbackNom) && fallbackNom[0]) {
          lat = Number(fallbackNom[0].lat);
          lng = Number(fallbackNom[0].lon);
        }
      } catch {}
    }

    const curatedMatch = INDIA_DIRECTORY_LISTINGS.find((d) => d.pincode === q);
    if ((lat === null || lng === null) && curatedMatch) {
      lat = curatedMatch.lat;
      lng = curatedMatch.lng;
    }
    if (!firstPo && !nomData && !curatedMatch) {
      return { found: false, pincode: q, error: "Could not resolve this pincode right now. Check the 6-digit code or network connection." };
    }
    const result = {
      found: true,
      pincode: q,
      area: area || curatedMatch?.area || "",
      city: city || curatedMatch?.city || "",
      district: district || curatedMatch?.city || "",
      state: state || curatedMatch?.region || "",
      fullAddress: [area || curatedMatch?.area, city || curatedMatch?.city, district && district !== city ? district : "", state || curatedMatch?.region, q, "India"].filter(Boolean).join(", "),
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
      postOffices,
      source: firstPo ? "india_post" : nomData ? "nominatim" : "curated_directory",
    };
    boundedMapSet(geoCache, key, { expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS, value: result }, 1000);
    return result;
  }

  try {
    const nomRes = await fetchExternalJson(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`,
      { timeoutMs: 6500 },
    );
    if (Array.isArray(nomRes) && nomRes[0]) {
      const hit = nomRes[0];
      const addr = hit.address || {};
      const result = {
        found: true,
        pincode: /^\d{6}$/.test(String(addr.postcode || "")) ? String(addr.postcode) : "",
        area: addr.suburb || addr.neighbourhood || addr.village || "",
        city: addr.city || addr.town || addr.county || "",
        district: addr.state_district || addr.county || "",
        state: normalizeIndianState(addr.state),
        fullAddress: hit.display_name,
        lat: Number(hit.lat),
        lng: Number(hit.lon),
        postOffices: [],
        source: "nominatim",
      };
      boundedMapSet(geoCache, key, { expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS, value: result }, 1000);
      return result;
    }
  } catch {}

  const curatedHit = INDIA_DIRECTORY_LISTINGS.find((d) =>
    `${d.area} ${d.city} ${d.region} ${d.pincode}`.toLowerCase().includes(q.toLowerCase()),
  );
  if (curatedHit) {
    return {
      found: true,
      pincode: curatedHit.pincode,
      area: curatedHit.area,
      city: curatedHit.city,
      district: curatedHit.city,
      state: curatedHit.region,
      fullAddress: `${curatedHit.area}, ${curatedHit.city}, ${curatedHit.region} ${curatedHit.pincode}, India`,
      lat: curatedHit.lat,
      lng: curatedHit.lng,
      postOffices: [],
      source: "curated_directory",
    };
  }
  return { found: false, pincode: "", error: "Location not found across India." };
}

function classifyOsmListing(tags = {}, name = "") {
  const haystack = `${name} ${tags.beauty || ""} ${tags.description || ""}`.toLowerCase();
  const isWomen =
    tags.shop === "beauty" ||
    tags.amenity === "beauty_salon" ||
    tags.female === "only" ||
    /\b(ladies|women|woman|beauty parlour|beauty parlor|parlour|parlor|mahila|bridal|mehendi|makeup|nail|facial|lakme|shringar)\b/.test(haystack);
  const isMen =
    tags.male === "only" ||
    /\b(men's|mens|gents|gentlemen|barber|barbershop|hair cutting|beard|fade)\b/.test(haystack);
  if (isWomen && !isMen) return { audience: "female", typeLabel: "Women's Beauty Parlour" };
  if (isMen && !isWomen) return { audience: "male", typeLabel: "Men's Barber Studio" };
  return { audience: "all", typeLabel: "Unisex Salon & Parlour" };
}

function osmPhotoUrls(tags = {}, audience = "all", idx = 0) {
  const womensFallbacks = [
    "/assets/images/womens-facial-glow.jpg",
    "/assets/images/womens-hair-styling.jpg",
    "/assets/images/womens-bridal-makeup.jpg",
    "/assets/images/womens-nails-pedicure.jpg",
  ];
  const mensFallbacks = ["/assets/images/mens-fade-haircut.jpg", "/assets/images/mens-beard-shave.jpg"];
  const fallbackPhoto =
    audience === "female"
      ? womensFallbacks[idx % womensFallbacks.length]
      : audience === "male"
        ? mensFallbacks[idx % mensFallbacks.length]
        : "/assets/images/salon-lounge-cover.jpg";

  const rawImg = String(tags.image || "").trim();
  if (/^https:\/\//i.test(rawImg)) {
    return { photo: rawImg, fallbackPhoto };
  }
  const commons = String(tags.wikimedia_commons || "").trim();
  if (commons.startsWith("File:")) {
    return {
      photo: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(commons.slice(5))}?width=640`,
      fallbackPhoto,
    };
  }
  return { photo: fallbackPhoto, fallbackPhoto };
}

function parseLiveTagCoords(rawLat, rawLon) {
  const lat = Number(rawLat);
  const lng = Number(rawLon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

function isRelevantSalonPoi(name, osmClass = "", osmType = "") {
  const clean = String(name || "").trim();
  if (!clean || clean.length < 2) return false;
  if (["highway", "boundary", "waterway", "place", "natural", "railway"].includes(osmClass)) return false;
  if (["hairdresser", "beauty", "beauty_salon"].includes(osmType)) return true;
  if (osmClass === "shop" && /hair|beauty|cosmetic|barber|salon/i.test(osmType)) return true;
  return /\b(salon|saloon|parlour|parlor|barber|barbershop|beauty|makeover|bridal|ladies|gents|unisex|hair|habib|lakme|jawed|toni|studio|spa|groom)\b/i.test(clean);
}

async function fetchOsmDirectoryAround(lat, lng, radiusKm = 25, locCtx = {}) {
  const cleanRadius = Math.min(30, Math.max(2, Number(radiusKm) || 25));
  const key = `live:${lat.toFixed(2)},${lng.toFixed(2)},${cleanRadius}`;
  const cached = geoCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const radiusMeters = Math.round(cleanRadius * 1000);
  const query = `[out:json][timeout:8];(node["shop"="hairdresser"](around:${radiusMeters},${lat},${lng});way["shop"="hairdresser"](around:${radiusMeters},${lat},${lng});node["shop"="beauty"](around:${radiusMeters},${lat},${lng});way["shop"="beauty"](around:${radiusMeters},${lat},${lng});node["amenity"="beauty_salon"](around:${radiusMeters},${lat},${lng});way["amenity"="beauty_salon"](around:${radiusMeters},${lat},${lng}););out center 50;`;

  const degLat = (cleanRadius + 3) / 110.574;
  const degLng = (cleanRadius + 3) / (111.32 * Math.max(0.25, Math.cos((lat * Math.PI) / 180)));
  const nomViewbox = `${(lng - degLng).toFixed(4)},${(lat + degLat).toFixed(4)},${(lng + degLng).toFixed(4)},${(lat - degLat).toFixed(4)}`;
  const photonBbox = `${(lng - degLng).toFixed(4)},${(lat - degLat).toFixed(4)},${(lng + degLng).toFixed(4)},${(lat + degLat).toFixed(4)}`;

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
  ];

  const overpassPromise = (async () => {
    for (const endpoint of endpoints) {
      try {
        const res = await fetchExternalJson(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `data=${encodeURIComponent(query)}`,
          timeoutMs: 7000,
        });
        if (res && Array.isArray(res.elements)) return res.elements;
      } catch {}
    }
    return [];
  })();

  const nominatimQueries = customGeoFetcher
    ? []
    : ["[shop=hairdresser]", "[shop=beauty]", "[amenity=beauty_salon]", "beauty parlour", "saloon"];

  const nominatimPromises = nominatimQueries.map((nq) =>
    fetchExternalJson(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(nq)}&countrycodes=in&viewbox=${nomViewbox}&bounded=1&limit=30&addressdetails=1&extratags=1`,
      { timeoutMs: 6000 },
    ).catch(() => []),
  );

  const photonQueries = customGeoFetcher
    ? []
    : [
        `q=beauty+parlour`,
        `q=hair+salon`,
        `q=barber`,
        `q=salon&osm_tag=shop:hairdresser&osm_tag=shop:beauty`,
        `q=saloon&osm_tag=shop:hairdresser&osm_tag=shop:beauty`,
        `q=parlour&osm_tag=shop:beauty&osm_tag=shop:hairdresser`,
        `q=beauty&osm_tag=shop:beauty&osm_tag=amenity:beauty_salon`,
      ];

  const photonPromises = photonQueries.map((pq) =>
    fetchExternalJson(
      `https://photon.komoot.io/api/?${pq}&lat=${lat}&lon=${lng}&bbox=${photonBbox}&limit=30`,
      { timeoutMs: 5500 },
    ).catch(() => null),
  );

  const [overpassElements, nomLists, photonLists] = await Promise.all([
    overpassPromise,
    Promise.all(nominatimPromises),
    Promise.all(photonPromises),
  ]);

  const rawPois = [];
  for (const el of overpassElements) {
    const tags = el.tags || {};
    const name = String(tags.name || tags["name:en"] || "").trim();
    const coords = parseLiveTagCoords(el.lat ?? el.center?.lat, el.lon ?? el.center?.lon);
    if (!name || !coords) continue;
    rawPois.push({
      uid: `osm-${el.type}-${el.id}`,
      name,
      lat: coords.lat,
      lng: coords.lng,
      tags,
      street: [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"] || tags["addr:neighbourhood"]].filter(Boolean).join(", "),
      area: tags["addr:suburb"] || tags["addr:neighbourhood"] || "",
      city: tags["addr:city"] || "",
      region: tags["addr:state"] || "",
      pincode: tags["addr:postcode"] || "",
      fullAddress: tags["addr:full"] || "",
      phone: tags.phone || tags["contact:phone"] || "",
      open: tags.opening_hours || "",
      source: "openstreetmap",
    });
  }

  for (const list of nomLists) {
    if (!Array.isArray(list)) continue;
    for (const hit of list) {
      const addr = hit.address || {};
      const ext = hit.extratags || {};
      const coords = parseLiveTagCoords(hit.lat, hit.lon);
      const rawNomName = String(hit.name || "").trim();
      const areaHint = addr.suburb || addr.neighbourhood || addr.road || addr.city || addr.town || "";
      const isUnnamedHouseOrRoad = !rawNomName || /^\d+[a-z]?$/i.test(rawNomName);
      const fallbackPoiLabel =
        hit.type === "beauty" || hit.type === "beauty_salon"
          ? `Local Beauty Parlour${areaHint ? ` · ${areaHint}` : ""}`
          : `Local Hair Salon${areaHint ? ` · ${areaHint}` : ""}`;
      const primaryName = isUnnamedHouseOrRoad ? fallbackPoiLabel : rawNomName;
      if (!coords || (!rawNomName && !["hairdresser", "beauty", "beauty_salon"].includes(hit.type))) continue;
      if (rawNomName && !isRelevantSalonPoi(rawNomName, hit.class, hit.type)) continue;
      rawPois.push({
        uid: `nom-${hit.osm_type || "n"}-${hit.osm_id || hit.place_id}`,
        name: primaryName,
        lat: coords.lat,
        lng: coords.lng,
        tags: { ...ext, shop: hit.type || ext.shop },
        street: [addr.road, addr.suburb || addr.neighbourhood || addr.village].filter(Boolean).join(", "),
        area: addr.suburb || addr.neighbourhood || addr.village || "",
        city: addr.city || addr.town || addr.state_district || "",
        region: addr.state || "",
        pincode: addr.postcode || "",
        fullAddress: hit.display_name || "",
        phone: ext.phone || ext["contact:phone"] || "",
        open: ext.opening_hours || "",
        source: "openstreetmap",
      });
    }
  }

  for (const fc of photonLists) {
    if (!fc || !Array.isArray(fc.features)) continue;
    for (const f of fc.features) {
      const p = f.properties || {};
      const gCoords = f.geometry?.coordinates;
      const coords = Array.isArray(gCoords) ? parseLiveTagCoords(gCoords[1], gCoords[0]) : null;
      const name = String(p.name || "").trim();
      if (!coords || !isRelevantSalonPoi(name, p.osm_key, p.osm_value)) continue;
      rawPois.push({
        uid: `photon-${p.osm_type || "n"}-${p.osm_id || `${coords.lat.toFixed(4)}_${coords.lng.toFixed(4)}`}`,
        name,
        lat: coords.lat,
        lng: coords.lng,
        tags: { [p.osm_key || "shop"]: p.osm_value || "hairdresser" },
        street: [p.housenumber, p.street, p.district].filter(Boolean).join(", "),
        area: p.district || p.locality || "",
        city: p.city || p.county || "",
        region: p.state || "",
        pincode: p.postcode || "",
        fullAddress: [name, p.street, p.district, p.city || p.county, p.state, p.postcode].filter(Boolean).join(", "),
        phone: "",
        open: "",
        source: "openstreetmap",
      });
    }
  }

  if (rawPois.length === 0) return { ok: false, listings: [] };

  const seenNames = new Set();
  const listings = [];
  let idx = 0;
  for (const poi of rawPois) {
    const dKm = distanceKm(lat, lng, poi.lat, poi.lng);
    if (dKm > cleanRadius + 3) continue;
    const dedupe = `${poi.name.toLowerCase().replace(/[^a-z0-9]/g, "")}::${poi.lat.toFixed(2)}::${poi.lng.toFixed(2)}`;
    if (seenNames.has(dedupe)) continue;
    seenNames.add(dedupe);

    const { audience, typeLabel } = classifyOsmListing(poi.tags, poi.name);
    const { photo, fallbackPhoto } = osmPhotoUrls(poi.tags, audience, idx);
    idx += 1;
    const city = poi.city || locCtx.city || "";
    const region = normalizeIndianState(poi.region || locCtx.state || "") || locCtx.state || "";
    const pincode = /^\d{6}$/.test(String(poi.pincode || ""))
      ? String(poi.pincode)
      : locCtx.pincode || "";
    const address =
      poi.fullAddress ||
      [poi.street, city, region, pincode].filter(Boolean).join(", ") ||
      `Near ${locCtx.area || locCtx.city || "your GPS location"}`;

    listings.push({
      id: poi.uid,
      name: poi.name,
      area: poi.area || city || locCtx.area || "Local area",
      city: city || locCtx.city || "India",
      region: region || "India",
      pincode,
      address,
      lat: poi.lat,
      lng: poi.lng,
      audience,
      typeLabel,
      photo,
      fallbackPhoto,
      phone: String(poi.phone || "").trim(),
      open: String(poi.open || "Local hours"),
      distanceKm: dKm,
      registered: false,
      bookable: false,
      source: "openstreetmap",
      mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${poi.lat},${poi.lng}`)}`,
    });
  }
  listings.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  const out = { ok: listings.length > 0, listings: listings.slice(0, 40) };
  if (listings.length > 0) {
    boundedMapSet(geoCache, key, { expiresAt: Date.now() + DIRECTORY_CACHE_TTL_MS, value: out }, 1000);
  }
  return out;
}

function communityRowToListing(row) {
  const { fallbackPhoto } = osmPhotoUrls({}, row.audience || "all", 0);
  const hasCoords = Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lng));
  const dest = hasCoords
    ? `${row.lat},${row.lng}`
    : `${row.name} ${row.address || ""} ${row.pincode || ""}`.trim();
  const ratingRow = db
    .prepare("SELECT AVG(stars) AS avg, COUNT(*) AS cnt FROM community_ratings WHERE listing_id = ? AND hidden = 0")
    .get(row.id);
  const avgRating = ratingRow?.cnt > 0 ? Math.round(Number(ratingRow.avg) * 10) / 10 : null;
  const ratingCount = ratingRow?.cnt || 0;
  return {
    id: row.id,
    name: row.name,
    area: row.area,
    city: row.city,
    region: row.region,
    pincode: row.pincode,
    address: row.address,
    lat: hasCoords ? Number(row.lat) : null,
    lng: hasCoords ? Number(row.lng) : null,
    audience: row.audience || "all",
    typeLabel: row.type_label || "Unisex Salon & Parlour",
    photo: row.photo || fallbackPhoto,
    fallbackPhoto,
    phone: row.phone || "",
    open: row.open_hours || "09:30–20:30",
    distanceKm: null,
    registered: false,
    bookable: false,
    source: "community",
    rating: avgRating,
    ratingCount,
    mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`,
  };
}

function getDirectoryRatings(listingId) {
  return db
    .prepare("SELECT * FROM community_ratings WHERE listing_id = ? AND hidden = 0 ORDER BY created_at DESC")
    .all(listingId);
}

function submitCommunityReport(req, user, body = {}) {
  const targetType = body.targetType === "rating" ? "rating" : "listing";
  const targetId = requireText(String(body.targetId || ""), "Target listing", 120, 1);
  const reason = requireText(String(body.reason || "spam"), "Report reason", 180, 2);
  if (targetType === "rating") {
    const ratingExists = db.prepare("SELECT id FROM community_ratings WHERE id = ?").get(targetId);
    if (!ratingExists) throw new HttpError(404, "Review not found.");
  }
  const reporterKey = user ? `user:${user.id}` : `ip:${clientIp(req)}`;
  const duplicate = db
    .prepare(
      "SELECT id FROM community_reports WHERE target_type = ? AND target_id = ? AND reporter_key = ?",
    )
    .get(targetType, targetId, reporterKey);
  if (duplicate) {
    throw new HttpError(409, "You have already reported this entry.");
  }
  const id = `rep-${crypto.randomUUID()}`;
  const createdAt = nowIso();
  db.prepare(
    "INSERT INTO community_reports (id, target_type, target_id, reason, reporter_key, status, created_at) VALUES (?,?,?,?,?,'open',?)",
  ).run(id, targetType, targetId, reason, reporterKey, createdAt);

  const countRow = db
    .prepare(
      "SELECT COUNT(DISTINCT reporter_key) AS cnt FROM community_reports WHERE target_type = ? AND target_id = ? AND status = 'open'",
    )
    .get(targetType, targetId);
  const reportCount = Number(countRow?.cnt || 0);
  let autoHidden = false;
  if (reportCount >= 3) {
    autoHidden = true;
    const targetTable = targetType === "rating" ? "community_ratings" : "community_directory";
    db.prepare(`UPDATE ${targetTable} SET hidden = 1 WHERE id = ?`).run(targetId);
    db.prepare(
      "UPDATE community_reports SET status = 'auto_hidden' WHERE target_type = ? AND target_id = ? AND status = 'open'",
    ).run(targetType, targetId);
  }
  return { ok: true, id, targetType, targetId, reportCount, autoHidden };
}

function upsertDirectoryRating(listingId, stars, comment, voterKey) {
  const existing = db.prepare("SELECT id FROM community_ratings WHERE listing_id = ? AND voter_key = ?").get(listingId, voterKey);
  if (existing) {
    db.prepare("UPDATE community_ratings SET stars = ?, comment = ? WHERE id = ?").run(stars, comment, existing.id);
    return existing.id;
  }
  const id = `rat-${crypto.randomUUID()}`;
  db.prepare("INSERT INTO community_ratings (id, listing_id, stars, comment, voter_key, created_at) VALUES (?,?,?,?,?,?)").run(id, listingId, stars, comment, voterKey, nowIso());
  return id;
}

async function createCommunityListing(user, body = {}) {
  const name = requireText(body.name, "Shop or parlour name", 100, 2);
  const area = requireText(body.area, "Locality / village / market", 100, 2);
  const city = requireText(body.city || area, "City / town", 80, 2);
  const rawRegion = requireText(body.region, "State / Union Territory", 80, 2);
  const region = normalizeIndianState(rawRegion) || rawRegion;
  if (!INDIA_REGIONS.has(region)) throw new HttpError(400, "Select a valid Indian State or Union Territory.");
  const pincode = String(body.pincode || "").trim();
  if (!/^\d{6}$/.test(pincode)) throw new HttpError(400, "Enter a valid 6-digit Indian pincode.");
  const address = requireText(body.address || `${area}, ${city}, ${region} ${pincode}`, "Full address", 240, 4);
  const audience = ["all", "male", "female"].includes(body.audience) ? body.audience : "all";
  const typeLabel =
    audience === "female"
      ? "Women's Beauty Parlour"
      : audience === "male"
        ? "Men's Barber Studio"
        : "Unisex Salon & Parlour";
  const phone = optionalText(body.phone || "", "Phone", 30);
  const openHours = optionalText(body.open || "09:30–20:30", "Opening hours", 60) || "09:30–20:30";
  const photo = cleanImage(body.photo || "", "Shop photo") || osmPhotoUrls({}, audience, 0).fallbackPhoto;

  const existing = db
    .prepare("SELECT id FROM community_directory WHERE LOWER(TRIM(name)) = LOWER(?) AND pincode = ? AND hidden = 0")
    .get(name, pincode);
  if (existing) {
    throw new HttpError(409, `${name} is already listed in PIN ${pincode}.`);
  }
  const existingShop = db
    .prepare("SELECT id FROM shops WHERE LOWER(TRIM(name)) = LOWER(?) AND pincode = ?")
    .get(name, pincode);
  if (existingShop) {
    throw new HttpError(409, `${name} is already registered in PIN ${pincode}.`);
  }

  let lat = Number(body.lat);
  let lng = Number(body.lng);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0);
  if (!hasCoords) {
    const loc = await lookupIndiaLocation(pincode).catch(() => null);
    if (loc && Number.isFinite(Number(loc.lat)) && Number.isFinite(Number(loc.lng))) {
      lat = Number(loc.lat);
      lng = Number(loc.lng);
    } else {
      lat = null;
      lng = null;
    }
  }

  const id = `comm-${crypto.randomUUID()}`;
  db.prepare(
    "INSERT INTO community_directory (id,name,area,city,region,pincode,address,lat,lng,audience,type_label,photo,phone,open_hours,submitted_by,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
  ).run(
    id,
    name,
    area,
    city,
    region,
    pincode,
    address,
    lat,
    lng,
    audience,
    typeLabel,
    photo,
    phone,
    openHours,
    user?.id || "guest",
    nowIso(),
  );
  const created = db.prepare("SELECT * FROM community_directory WHERE id=?").get(id);
  return communityRowToListing(created);
}

async function queryDirectoryListings({ lat, lng, pincode, state, q, segment = "all", radiusKm = 25 }) {
  let loc = null;
  let searchLat = Number.isFinite(lat) ? lat : null;
  let searchLng = Number.isFinite(lng) ? lng : null;

  if (pincode && /^\d{6}$/.test(pincode) && (searchLat === null || searchLng === null)) {
    loc = await lookupIndiaLocation(pincode);
    if (loc?.found && Number.isFinite(loc.lat) && Number.isFinite(loc.lng)) {
      searchLat = loc.lat;
      searchLng = loc.lng;
    }
  } else if (searchLat !== null && searchLng !== null) {
    loc = await reverseGeocodeCoords(searchLat, searchLng);
  }

  let liveOk = false;
  let osmListings = [];
  let googleListings = [];
  if (searchLat !== null && searchLng !== null) {
    const [osm, gPlaces] = await Promise.all([
      fetchOsmDirectoryAround(searchLat, searchLng, radiusKm, loc || {}),
      fetchGooglePlacesAround(searchLat, searchLng, radiusKm, loc || {}),
    ]);
    liveOk = osm.ok || gPlaces.length > 0;
    osmListings = osm.listings;
    googleListings = gPlaces;
  }

  const claimedRows = db.prepare("SELECT name,city,directory_id FROM shops").all();
  const claimedDirIds = new Set(claimedRows.map((r) => r.directory_id).filter(Boolean));
  const claimedNames = new Set(claimedRows.map((r) => `${r.name.toLowerCase()}::${r.city.toLowerCase()}`));

  const communityListings = db
    .prepare("SELECT * FROM community_directory WHERE hidden = 0 ORDER BY created_at DESC")
    .all()
    .map(communityRowToListing);

  let combined = [];
  const seenKey = new Set();

  for (const entry of communityListings) {
    const dKm =
      searchLat !== null && searchLng !== null && entry.lat !== null && entry.lng !== null
        ? distanceKm(searchLat, searchLng, entry.lat, entry.lng)
        : null;
    if (pincode && entry.pincode === pincode) {
      seenKey.add(`${entry.name.toLowerCase()}::${entry.city.toLowerCase()}`);
      combined.push({ ...entry, distanceKm: dKm ?? 0.1 });
      continue;
    }
    if (searchLat !== null && searchLng !== null) {
      if (dKm !== null && dKm <= Math.max(radiusKm, 25)) {
        seenKey.add(`${entry.name.toLowerCase()}::${entry.city.toLowerCase()}`);
        combined.push({ ...entry, distanceKm: dKm });
      }
      continue;
    }
    if (!state || state === "All India" || entry.region === state) {
      seenKey.add(`${entry.name.toLowerCase()}::${entry.city.toLowerCase()}`);
      combined.push({ ...entry, distanceKm: null });
    }
  }

  for (const item of [...googleListings, ...osmListings]) {
    const k = `${item.name.toLowerCase()}::${item.city.toLowerCase()}`;
    if (seenKey.has(k)) continue;
    seenKey.add(k);
    combined.push(item);
  }

  const fallbackDistLimit = combined.length >= 6 ? Math.max(radiusKm, 25) : 65;

  for (const entry of INDIA_DIRECTORY_LISTINGS) {
    const key = `${entry.name.toLowerCase()}::${entry.city.toLowerCase()}`;
    if (seenKey.has(key)) continue;
    const dKm =
      searchLat !== null && searchLng !== null
        ? distanceKm(searchLat, searchLng, entry.lat, entry.lng)
        : null;
    if (pincode && entry.pincode === pincode) {
      combined.push({ ...entry, distanceKm: dKm ?? 0 });
      continue;
    }
    if (searchLat !== null && searchLng !== null) {
      if (dKm <= fallbackDistLimit) combined.push({ ...entry, distanceKm: dKm });
      continue;
    }
    if (!state || state === "All India" || entry.region === state) {
      combined.push({ ...entry, distanceKm: null });
    }
  }

  // Never show an empty directory feed around remote/rural pincodes when OSM is sparse
  if (combined.length === 0 && searchLat !== null && searchLng !== null) {
    const targetRegion = loc?.state || (state && state !== "All India" ? state : "");
    const stateMatches = INDIA_DIRECTORY_LISTINGS
      .filter((e) => !targetRegion || e.region === targetRegion)
      .map((e) => ({ ...e, distanceKm: distanceKm(searchLat, searchLng, e.lat, e.lng) }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
    const regional = stateMatches.length
      ? stateMatches
      : INDIA_DIRECTORY_LISTINGS
          .map((e) => ({ ...e, distanceKm: distanceKm(searchLat, searchLng, e.lat, e.lng) }))
          .sort((a, b) => a.distanceKm - b.distanceKm)
          .slice(0, 6);
    combined.push(...regional);
  }

  combined = combined.filter((item) => {
    if (claimedDirIds.has(item.id)) return false;
    if (claimedNames.has(`${item.name.toLowerCase()}::${item.city.toLowerCase()}`)) return false;
    if (segment === "male" && item.audience === "female") return false;
    if (segment === "female" && item.audience === "male") return false;
    if (q) {
      const hay = `${item.name} ${item.area} ${item.city} ${item.region} ${item.pincode} ${item.address} ${item.typeLabel}`.toLowerCase();
      if (!fuzzyMatchScore(hay, q)) return false;
    }
    return true;
  });

  if (searchLat !== null && searchLng !== null) {
    combined.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }

  const ratingRows = db
    .prepare("SELECT listing_id, AVG(stars) AS avg, COUNT(*) AS cnt FROM community_ratings WHERE hidden = 0 GROUP BY listing_id")
    .all();
  const ratingMap = new Map(
    ratingRows.map((r) => [r.listing_id, { avg: Math.round(Number(r.avg) * 10) / 10, count: r.cnt }]),
  );

  const finalListings = combined.slice(0, 40).map((item) => {
    const stat = ratingMap.get(item.id);
    return stat
      ? { ...item, rating: stat.avg, ratingCount: stat.count }
      : { rating: item.rating ?? null, ratingCount: item.ratingCount ?? 0, ...item };
  });

  return {
    location: loc,
    liveSource: liveOk ? "openstreetmap" : "curated_fallback",
    radiusKm,
    count: finalListings.length,
    listings: finalListings,
  };
}

async function apiRoute(req, res, url) {
  checkOrigin(req);
  const user = currentUser(req);
  const route = `${req.method} ${url.pathname}`;

  if (route === "GET /api/health" || route === "HEAD /api/health") {
    db.prepare("SELECT 1").get();
    if (req.method === "HEAD") {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end();
      return;
    }
    return sendJson(res, 200, { ok: true, database: "sqlite" });
  }
  if (route === "GET /api/bootstrap")
    return sendJson(res, 200, bootstrap(user));
  if (route === "GET /api/events") {
    requireRole(user, ["customer", "owner", "barber"]);
    let totalStreams = 0;
    for (const set of sseClients.values()) totalStreams += set.size;
    if (totalStreams >= 500) {
      throw new HttpError(503, "Too many live event streams are active right now.");
    }
    const existingSet = sseClients.get(user.id);
    if (existingSet && existingSet.size >= 5) {
      const oldest = existingSet.values().next().value;
      if (oldest) {
        removeSseClient(user.id, oldest);
        try {
          oldest.end();
        } catch {}
      }
    }
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Content-Type-Options": "nosniff",
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ userId: user.id })}\n\n`);
    addSseClient(user.id, res);
    const keepAlive = setInterval(() => {
      try {
        res.write(": keep-alive\n\n");
      } catch {
        clearInterval(keepAlive);
      }
    }, 25000);
    keepAlive.unref();
    const cleanup = () => {
      clearInterval(keepAlive);
      removeSseClient(user.id, res);
    };
    req.on("close", cleanup);
    res.on("close", cleanup);
    return;
  }
  if (route === "POST /api/uploads") {
    requireRole(user, ["owner", "barber", "customer"]);
    const body = await readJson(req, 3.2 * 1024 * 1024);
    const dataUrl = String(body.dataUrl || "");
    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match)
      throw new HttpError(400, "Upload a valid PNG, JPEG, or WebP image.");
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024)
      throw new HttpError(400, "Uploaded image must be under 2 MB.");
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    const isJpeg =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP";
    let ext = "";
    if (match[1] === "image/png" && isPng) ext = "png";
    else if (match[1] === "image/jpeg" && isJpeg) ext = "jpg";
    else if (match[1] === "image/webp" && isWebp) ext = "webp";
    if (!ext)
      throw new HttpError(400, "File content does not match declared image format.");
    const fileName = `img-${crypto.randomUUID()}.${ext}`;
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS_DIR, fileName), buffer);
    let cloudPersisted = false;
    const cloudUrl = cloudBucketObjectUrl(`uploads/${fileName}`);
    if (cloudUrl) {
      cloudPersisted = await pushCloudObject(cloudUrl, buffer, match[1]);
    }
    return sendJson(res, 201, { url: `/uploads/${fileName}`, cloudPersisted });
  }
  if (route === "POST /api/notifications/read") {
    requireRole(user, ["customer", "owner", "barber"]);
    db.prepare("UPDATE notifications SET read=1 WHERE user_id=?").run(user.id);
    return sendJson(res, 200, bootstrap(user));
  }
  if (route === "PATCH /api/customer/profile") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const name = requireText(body.name ?? user.name, "Name", 120, 2);
    const email = validEmail(body.email ?? user.email);
    const emailChanged = email !== user.email_lc;
    if (emailChanged) {
      const currentPwd = String(body.currentPassword || "");
      if (!verifyPassword(currentPwd, user.password_salt, user.password_hash)) {
        throw new HttpError(401, "Enter your current password to change your account email.");
      }
      const conflict = db
        .prepare("SELECT id FROM users WHERE email_lc=? AND id<>?")
        .get(email, user.id);
      if (conflict) {
        throw new HttpError(409, "That email address is already registered to another account.");
      }
    }
    const phone = optionalText(body.phone ?? user.phone, "Phone", 40);
    const gender = validateGender(body.gender ?? user.gender, true);
    const preference = ["any", "male", "female", "nonbinary"].includes(
      body.preferredBarberGender,
    )
      ? body.preferredBarberGender
      : user.barber_preference || "any";
    const location = optionalText(body.location ?? user.location, "City", 100);
    const region =
      body.state && INDIA_REGIONS.has(body.state) ? body.state : user.region;
    const photo =
      body.photo === undefined
        ? user.photo || ""
        : cleanCustomerPhoto(body.photo, "Profile photo");
    transaction(() => {
      db.prepare(
        "UPDATE users SET name=?,email=?,email_lc=?,phone=?,gender=?,barber_preference=?,location=?,region=?,photo=? WHERE id=?",
      ).run(
        name,
        email,
        email,
        phone,
        gender,
        preference,
        location,
        region,
        photo,
        user.id,
      );
      if (emailChanged) {
        db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
      }
    });
    if (emailChanged) {
      createSession(sqlUser.get(user.id), res, req);
    }
    return sendJson(res, 200, bootstrap(sqlUser.get(user.id)));
  }
  if (route === "GET /api/search") {
    requireRole(user, ["customer"]);
    const q = optionalText(url.searchParams.get("q") || "", "Query", 120);
    const region = optionalText(url.searchParams.get("region") || "", "Region", 80);
    const category = optionalText(
      url.searchParams.get("category") || "",
      "Category",
      60,
    );
    const maxPrice = Number(url.searchParams.get("maxPrice") || 0);
    const minRating = Number(url.searchParams.get("minRating") || 0);
    const offersOnly = url.searchParams.get("offersOnly") === "1";
    const openNow = url.searchParams.get("openNow") === "1";
    const favoritesOnly = url.searchParams.get("favoritesOnly") === "1";
    const sort = String(url.searchParams.get("sort") || "recommended");
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const hasCoords =
      Number.isFinite(lat) &&
      Math.abs(lat) <= 90 &&
      Number.isFinite(lng) &&
      Math.abs(lng) <= 180 &&
      url.searchParams.has("lat") &&
      url.searchParams.has("lng");
    const customerProfile = userView(user);
    const favSet = new Set(
      db
        .prepare("SELECT shop_id FROM favorites WHERE customer_id=?")
        .all(user.id)
        .map((r) => r.shop_id),
    );
    const today = new Date().toISOString().slice(0, 10);
    const promoSet = new Set(
      db
        .prepare("SELECT shop_id, ends FROM promotions")
        .all()
        .filter((p) => !p.ends || p.ends >= today)
        .map((p) => p.shop_id),
    );
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const dayName = now
      .toLocaleDateString("en-US", { weekday: "short" })
      .toLowerCase();

    let list = db
      .prepare("SELECT * FROM shops ORDER BY created_at DESC")
      .all()
      .map((row) => {
        const shop = shopView(row);
        const svcRows = shopServices(shop.id).filter((s) =>
          audienceAllows(customerProfile, s),
        );
        const minPrice = svcRows.length
          ? Math.min(...svcRows.map((s) => s.price))
          : null;
        const closedDays = parseJsonArray(row.closed_days_json).map((d) =>
          String(d).toLowerCase(),
        );
        const openMin = timeToMinutes(row.open_time || "09:00");
        const closeMin = timeToMinutes(row.close_time || "20:30");
        const isOpenNow =
          !closedDays.includes(dayName) && nowMin >= openMin && nowMin < closeMin;
        const dist =
          hasCoords && Number.isFinite(row.lat) && Number.isFinite(row.lng)
            ? distanceKm(lat, lng, row.lat, row.lng)
            : null;
        const searchBlob = [
          shop.name,
          shop.area,
          shop.city,
          shop.region,
          shop.address,
          shop.tag,
          ...svcRows.map((s) => `${s.name} ${s.category}`),
        ].join(" ");
        return {
          ...shop,
          minPrice,
          isOpenNow,
          hasOffer: promoSet.has(shop.id),
          isFavorite: favSet.has(shop.id),
          distanceKm: dist,
          matchScore: q ? fuzzyMatchScore(searchBlob, q) : 1,
          _svcRows: svcRows,
        };
      })
      .filter((shop) => {
        if (
          ["male", "female"].includes(customerProfile.gender) &&
          shop._svcRows.length === 0
        )
          return false;
        if (region && region !== "All India" && shop.region !== region)
          return false;
        if (q && shop.matchScore === 0) return false;
        if (
          category &&
          category !== "All" &&
          !shop._svcRows.some((s) => s.category === category)
        )
          return false;
        if (
          maxPrice > 0 &&
          (shop.minPrice === null || shop.minPrice > maxPrice)
        )
          return false;
        if (minRating > 0 && (Number(shop.rating) || 0) < minRating)
          return false;
        if (offersOnly && !shop.hasOffer) return false;
        if (openNow && !shop.isOpenNow) return false;
        if (favoritesOnly && !shop.isFavorite) return false;
        return true;
      });

    list.sort((a, b) => {
      if (sort === "distance" && a.distanceKm !== null && b.distanceKm !== null)
        return a.distanceKm - b.distanceKm;
      if (sort === "rating")
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (sort === "price_asc")
        return (a.minPrice ?? 999999) - (b.minPrice ?? 999999);
      return (
        b.matchScore - a.matchScore ||
        (Number(b.rating) || 0) - (Number(a.rating) || 0) ||
        (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999)
      );
    });
    return sendJson(res, 200, {
      shops: list.map(({ _svcRows, matchScore, ...rest }) => rest),
    });
  }
  if (route === "POST /api/auth/signup") {
    enforceRateLimit(
      apiRateLimits,
      `signup:${clientIp(req)}`,
      12,
      15 * 60 * 1000,
      "Too many signup attempts from this connection. Please wait 15 minutes.",
    );
    const body = await readJson(req);
    const role = String(body.role || "customer");
    if (!["customer", "owner"].includes(role))
      throw new HttpError(
        400,
        "Choose customer or shop owner account creation.",
      );
    const name = requireText(
      body.name,
      role === "owner" ? "Owner name" : "Full name",
      120,
      2,
    );
    const email = validEmail(body.email);
    const phone = optionalText(body.phone, "Phone", 40);
    const gender = role === "customer" ? validateGender(body.gender) : "";
    const region =
      body.state && INDIA_REGIONS.has(body.state) ? body.state : "";
    const refInput = String(body.referralCode || "").trim().toUpperCase();
    const referrer =
      role === "customer" && refInput
        ? db.prepare("SELECT id FROM users WHERE role='customer' AND upper(referral_code)=?").get(refInput)
        : null;
    const account = transaction(() =>
      createUser({
        role,
        name,
        email,
        password: body.password,
        phone,
        gender,
        preferredBarberGender: ["any", "male", "female", "nonbinary"].includes(
          body.preferredBarberGender,
        )
          ? body.preferredBarberGender
          : "any",
        location: optionalText(body.location, "City", 100),
        region,
        referredBy: referrer?.id || "",
      }),
    );
    createSession(account, res, req);
    const mailResult = await sendWelcomeEmail(account);
    return sendJson(res, 201, {
      emailDelivery: mailResult.status,
      ...bootstrap(account),
    });
  }
  if (route === "POST /api/auth/forgot-password") {
    enforceRateLimit(
      apiRateLimits,
      `reset-req-ip:${clientIp(req)}`,
      15,
      15 * 60 * 1000,
      "Too many password reset requests from this connection. Please wait 15 minutes.",
    );
    const body = await readJson(req);
    const role = String(body.role || "customer");
    if (!["customer", "owner", "barber"].includes(role))
      throw new HttpError(400, "Choose a valid account type.");
    const identifier = requireText(
      body.identifier,
      "Email or employee ID",
      254,
    ).toLowerCase();
    const attemptKey = `reset:${authAttemptKey(req, identifier)}`;
    checkAuthRateLimit(attemptKey);
    recordAuthFailure(attemptKey);

    const account = db
      .prepare(
        `
      SELECT * FROM users WHERE role=? AND active=1 AND
      (email_lc=? OR (role='barber' AND lower(employee_id)=?))
    `,
      )
      .get(role, identifier, identifier);

    let delivery = isMailerConfigured() ? "sent" : "preview_only";
    if (account) {
      const otp = String(crypto.randomInt(100000, 1000000));
      const expiresAt = Date.now() + 15 * 60 * 1000;
      db.prepare("UPDATE password_resets SET used=1 WHERE user_id=? AND used=0").run(
        account.id,
      );
      db.prepare(
        "INSERT INTO password_resets (id,user_id,code_hash,expires_at,attempts,used,created_at) VALUES (?,?,?,?,0,0,?)",
      ).run(randomId("rst"), account.id, sha256(otp), expiresAt, nowIso());
      const mailResult = await sendPasswordResetEmail(account, otp);
      delivery = mailResult.status;
    }
    return sendJson(res, 200, {
      ok: true,
      emailConfigured: isMailerConfigured(),
      delivery,
      message:
        delivery === "sent"
          ? "If an account matches, a 6-digit reset code was emailed to your Gmail."
          : delivery === "failed"
            ? process.env.NODE_ENV === "production"
              ? "Email delivery is temporarily unavailable right now. Please try again later."
              : "Could not deliver reset email. Check Gmail / Brevo / Webhook credentials in .env."
            : process.env.NODE_ENV === "production"
              ? "Email verification is not enabled on this server yet."
              : "Email delivery not configured yet — add GMAIL_USER + GMAIL_APP_PASSWORD (or BREVO_API_KEY / GMAIL_WEBHOOK_URL) in .env.",
    });
  }
  if (route === "POST /api/auth/reset-password") {
    enforceRateLimit(
      apiRateLimits,
      `reset-verify-ip:${clientIp(req)}`,
      20,
      15 * 60 * 1000,
      "Too many reset verification attempts from this connection. Please wait 15 minutes.",
    );
    const body = await readJson(req);
    const role = String(body.role || "customer");
    if (!["customer", "owner", "barber"].includes(role))
      throw new HttpError(400, "Choose a valid account type.");
    const identifier = requireText(
      body.identifier,
      "Email or employee ID",
      254,
    ).toLowerCase();
    const verifyKey = `reset-verify:${authAttemptKey(req, identifier)}`;
    checkAuthRateLimit(verifyKey);
    const code = String(body.code || "").trim();
    if (!/^\d{6}$/.test(code)) {
      recordAuthFailure(verifyKey);
      throw new HttpError(400, "Enter the 6-digit verification code.");
    }
    const newPassword = validPassword(body.newPassword);

    const account = db
      .prepare(
        `
      SELECT * FROM users WHERE role=? AND active=1 AND
      (email_lc=? OR (role='barber' AND lower(employee_id)=?))
    `,
      )
      .get(role, identifier, identifier);
    if (!account) {
      recordAuthFailure(verifyKey);
      throw new HttpError(400, "Invalid or expired reset code.");
    }

    const resetRow = db
      .prepare(
        "SELECT * FROM password_resets WHERE user_id=? AND used=0 AND expires_at>? ORDER BY created_at DESC LIMIT 1",
      )
      .get(account.id, Date.now());
    if (!resetRow || resetRow.attempts >= 5) {
      recordAuthFailure(verifyKey);
      throw new HttpError(400, "Reset code expired or too many attempts. Request a new code.");
    }

    const expected = Buffer.from(resetRow.code_hash, "hex");
    const actual = Buffer.from(sha256(code), "hex");
    const matches =
      expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    if (!matches) {
      recordAuthFailure(verifyKey);
      db.prepare("UPDATE password_resets SET attempts=attempts+1 WHERE id=?").run(
        resetRow.id,
      );
      throw new HttpError(400, "Incorrect 6-digit reset code.");
    }

    const record = passwordRecord(newPassword);
    transaction(() => {
      db.prepare(
        "UPDATE users SET password_salt=?, password_hash=? WHERE id=?",
      ).run(record.salt, record.hash, account.id);
      db.prepare("UPDATE password_resets SET used=1 WHERE user_id=?").run(
        account.id,
      );
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(account.id);
    });
    authFailures.delete(verifyKey);
    authFailures.delete(`reset:${authAttemptKey(req, identifier)}`);
    authFailures.delete(authAttemptKey(req, account.email_lc));
    if (account.employee_id) {
      authFailures.delete(authAttemptKey(req, String(account.employee_id).toLowerCase()));
    }
    await sendPasswordChangedEmail(account);
    return sendJson(res, 200, {
      ok: true,
      message: "Password updated! You can now sign in with your new password.",
    });
  }
  if (route === "POST /api/auth/change-password") {
    requireRole(user, ["customer", "owner", "barber"]);
    enforceRateLimit(
      apiRateLimits,
      `chgpwd:${user.id}`,
      10,
      15 * 60 * 1000,
      "Too many password change attempts. Please wait 15 minutes.",
    );
    const chgFailKey = `chgpwd-fail:${user.id}`;
    checkAuthRateLimit(chgFailKey);
    const body = await readJson(req);
    const currentPassword = String(body.currentPassword || "");
    const newPassword = validPassword(body.newPassword);
    if (!verifyPassword(currentPassword, user.password_salt, user.password_hash)) {
      recordAuthFailure(chgFailKey);
      throw new HttpError(401, "Current password is incorrect.");
    }
    authFailures.delete(chgFailKey);
    const record = passwordRecord(newPassword);
    transaction(() => {
      db.prepare(
        "UPDATE users SET password_salt=?, password_hash=? WHERE id=?",
      ).run(record.salt, record.hash, user.id);
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
    });
    createSession(user, res, req);
    const mailResult = await sendPasswordChangedEmail(user);
    return sendJson(res, 200, {
      ok: true,
      emailDelivery: mailResult.status,
      message: "Password changed successfully.",
    });
  }
  if (route === "POST /api/auth/login") {
    const ip = clientIp(req);
    enforceRateLimit(
      apiRateLimits,
      `login-ip:${ip}`,
      120,
      15 * 60 * 1000,
      "Too many sign-in attempts from this network. Please wait 15 minutes.",
    );
    const ipFailKey = `login-fail-ip:${ip}`;
    const ipFailRec = apiRateLimits.get(ipFailKey);
    if (ipFailRec && Date.now() - ipFailRec.startedAt < 15 * 60 * 1000 && ipFailRec.count >= 20) {
      throw new HttpError(429, "Too many failed sign-in attempts from this network. Please wait 15 minutes.");
    }
    const body = await readJson(req);
    const role = String(body.role || "");
    if (!["customer", "owner", "barber"].includes(role))
      throw new HttpError(400, "Choose a valid account type.");
    const identifier = requireText(
      body.identifier,
      "Email or employee ID",
      254,
    ).toLowerCase();
    if (role !== "barber" && /^fm-[a-z0-9-]+$/i.test(identifier)) {
      throw new HttpError(
        400,
        "Choose 'Barber team login' in the ⋯ menu to sign in with an Employee ID (FM-...).",
      );
    }
    const attemptKey = authAttemptKey(req, identifier);
    checkAuthRateLimit(attemptKey);
    const account = db
      .prepare(
        `
      SELECT * FROM users WHERE role=? AND active=1 AND
      (email_lc=? OR (role='barber' AND lower(employee_id)=?))
    `,
      )
      .get(role, identifier, identifier);
    const passwordMatches = verifyPassword(
      body.password,
      account?.password_salt || dummyPasswordRecord.salt,
      account?.password_hash || dummyPasswordRecord.hash,
    );
    if (!account || !passwordMatches) {
      recordAuthFailure(attemptKey);
      enforceRateLimit(
        apiRateLimits,
        ipFailKey,
        20,
        15 * 60 * 1000,
        "Too many failed sign-in attempts from this network. Please wait 15 minutes.",
      );
      throw new HttpError(401, "Email, employee ID, or password is incorrect.");
    }
    authFailures.delete(attemptKey);
    createSession(account, res, req);
    return sendJson(res, 200, bootstrap(account));
  }
  if (route === "POST /api/auth/logout") {
    clearSession(req, res);
    return sendJson(res, 200, { ok: true });
  }
  if (route === "GET /api/shops/nearby") {
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const radiusKm = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get("radiusKm")) || 40),
    );
    if (
      !Number.isFinite(lat) ||
      Math.abs(lat) > 90 ||
      !Number.isFinite(lng) ||
      Math.abs(lng) > 180
    )
      throw new HttpError(400, "Valid latitude and longitude are required.");
    const viewerProfile =
      user?.role === "customer" ? userView(user) : { gender: "nonbinary" };
    const results = db
      .prepare("SELECT * FROM shops WHERE lat IS NOT NULL AND lng IS NOT NULL")
      .all()
      .map((row) => {
        const shop = shopView(row);
        return { ...shop, distanceKm: distanceKm(lat, lng, row.lat, row.lng) };
      })
      .filter(
        (shop) =>
          shop.distanceKm <= radiusKm &&
          shopServices(shop.id).some((service) =>
            audienceAllows(viewerProfile, service),
          ),
      )
      .sort((a, b) => a.distanceKm - b.distanceKm);
    return sendJson(res, 200, { radiusKm, shops: results });
  }
  if (route === "POST /api/demo/seed") {
    if (!isDemoSeedAllowed()) {
      throw new HttpError(403, "Sample demo seeding is disabled in production.");
    }
    const existingCount = db.prepare("SELECT COUNT(*) AS count FROM shops").get().count;
    if (existingCount === 0) {
      transaction(() => seedDemoMarketplace());
    }
    return sendJson(res, 200, bootstrap(user));
  }
  if (route === "GET /api/location/reverse") {
    enforceRateLimit(apiRateLimits, `geo:${clientIp(req)}`, 120, 60 * 1000, "Too many location lookups. Please slow down.");
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    if (
      !Number.isFinite(lat) ||
      Math.abs(lat) > 90 ||
      !Number.isFinite(lng) ||
      Math.abs(lng) > 180
    )
      throw new HttpError(400, "Valid latitude and longitude are required.");
    return sendJson(res, 200, { location: await reverseGeocodeCoords(lat, lng) });
  }
  if (route === "GET /api/location/lookup") {
    enforceRateLimit(apiRateLimits, `geo:${clientIp(req)}`, 120, 60 * 1000, "Too many location lookups. Please slow down.");
    const q = requireText(String(url.searchParams.get("q") || ""), "Location or pincode", 140);
    return sendJson(res, 200, await lookupIndiaLocation(q));
  }
  if (route === "GET /api/directory/nearby") {
    enforceRateLimit(apiRateLimits, `geo:${clientIp(req)}`, 120, 60 * 1000, "Too many directory requests. Please slow down.");
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const lat = latParam !== null && latParam !== "" ? Number(latParam) : null;
    const lng = lngParam !== null && lngParam !== "" ? Number(lngParam) : null;
    const pincode = String(url.searchParams.get("pincode") || "").trim();
    const stateFilter = String(url.searchParams.get("state") || "All India").trim();
    const q = String(url.searchParams.get("q") || "").trim();
    const segment = ["all", "male", "female"].includes(url.searchParams.get("segment"))
      ? url.searchParams.get("segment")
      : "all";
    const radiusKm = Math.min(30, Math.max(2, Number(url.searchParams.get("radiusKm")) || 25));
    return sendJson(
      res,
      200,
      await queryDirectoryListings({ lat, lng, pincode, state: stateFilter, q, segment, radiusKm }),
    );
  }
  if (route === "POST /api/directory/listings") {
    enforceRateLimit(apiRateLimits, `diradd:${clientIp(req)}`, 15, 60 * 60 * 1000, "Too many local shop submissions. Please try again later.");
    const body = await readJson(req);
    const listing = await createCommunityListing(user, body);
    return sendJson(res, 201, {
      listing,
      message: `${listing.name} added to PIN ${listing.pincode} as Listing Only!`,
    });
  }
  if (route === "GET /api/directory/ratings") {
    const listingId = String(url.searchParams.get("listingId") || "").trim();
    if (!listingId) throw new HttpError(400, "listingId is required.");
    return sendJson(res, 200, { ratings: getDirectoryRatings(listingId) });
  }
  if (route === "POST /api/directory/ratings") {
    enforceRateLimit(apiRateLimits, `dirrate:${clientIp(req)}`, 40, 60 * 60 * 1000, "Too many rating submissions. Please try again later.");
    const body = await readJson(req);
    const listingId = requireText(String(body.listingId || ""), "listingId", 120, 1);
    const stars = Number(body.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new HttpError(400, "stars must be 1–5.");
    const comment = optionalText(body.comment || "", "Comment", 300);
    const voterKey = user ? `user:${user.id}` : `ip:${clientIp(req)}`;
    const id = upsertDirectoryRating(listingId, stars, comment, voterKey);
    const ratingRow = db
      .prepare("SELECT AVG(stars) AS avg, COUNT(*) AS cnt FROM community_ratings WHERE listing_id = ? AND hidden = 0")
      .get(listingId);
    return sendJson(res, 200, {
      id,
      listingId,
      avg: ratingRow?.cnt ? Math.round(Number(ratingRow.avg) * 10) / 10 : null,
      count: ratingRow?.cnt || 0,
      ratings: getDirectoryRatings(listingId),
    });
  }
  if (route === "POST /api/directory/report") {
    enforceRateLimit(apiRateLimits, `dirreport:${clientIp(req)}`, 30, 60 * 60 * 1000, "Too many moderation reports. Please try again later.");
    const body = await readJson(req);
    const result = transaction(() => submitCommunityReport(req, user, body));
    return sendJson(res, 201, {
      ...result,
      message: result.autoHidden
        ? "Thank you — this listing reached the moderation threshold and was hidden pending review."
        : "Report recorded. Our moderation queue reviews flagged listings.",
    });
  }
  const dirListingMatch = url.pathname.match(/^\/api\/directory\/listings\/([^/]+)$/);
  if (req.method === "DELETE" && dirListingMatch) {
    requireRole(user, ["customer", "owner", "barber"]);
    const listingId = decodeURIComponent(dirListingMatch[1]);
    const row = db.prepare("SELECT id, submitted_by FROM community_directory WHERE id = ?").get(listingId);
    if (!row) throw new HttpError(404, "Community listing not found.");
    if (row.submitted_by !== user.id) {
      throw new HttpError(403, "Only the original submitter can remove this listing.");
    }
    db.prepare("UPDATE community_directory SET hidden = 1 WHERE id = ?").run(listingId);
    return sendJson(res, 200, { ok: true, id: listingId });
  }
  if (route === "GET /api/admin/reports") {
    requireAdminKey(req);
    const reports = db
      .prepare("SELECT * FROM community_reports ORDER BY created_at DESC LIMIT 100")
      .all();
    return sendJson(res, 200, { reports });
  }
  const adminReportMatch = url.pathname.match(/^\/api\/admin\/reports\/([^/]+)$/);
  if (req.method === "POST" && adminReportMatch) {
    requireAdminKey(req);
    const reportId = decodeURIComponent(adminReportMatch[1]);
    const report = db.prepare("SELECT * FROM community_reports WHERE id = ?").get(reportId);
    if (!report) throw new HttpError(404, "Report not found.");
    const body = await readJson(req);
    const action = String(body.action || "").trim();
    if (!["hide", "dismiss", "restore"].includes(action)) {
      throw new HttpError(400, "Action must be hide, dismiss, or restore.");
    }
    const targetTable = report.target_type === "rating" ? "community_ratings" : "community_directory";
    transaction(() => {
      if (action === "hide") {
        db.prepare(`UPDATE ${targetTable} SET hidden = 1 WHERE id = ?`).run(report.target_id);
        db.prepare(
          "UPDATE community_reports SET status = 'resolved_hidden' WHERE target_type = ? AND target_id = ?",
        ).run(report.target_type, report.target_id);
      } else if (action === "restore") {
        db.prepare(`UPDATE ${targetTable} SET hidden = 0 WHERE id = ?`).run(report.target_id);
        db.prepare(
          "UPDATE community_reports SET status = 'restored' WHERE target_type = ? AND target_id = ?",
        ).run(report.target_type, report.target_id);
      } else {
        db.prepare("UPDATE community_reports SET status = 'dismissed' WHERE id = ?").run(reportId);
      }
    });
    return sendJson(res, 200, { ok: true, id: reportId, action });
  }
  if (route === "POST /api/payments/razorpay/order") {
    requireRole(user, ["customer"]);
    enforceRateLimit(apiRateLimits, `payorder:${user.id}`, 20, 60 * 60 * 1000, "Too many payment attempts. Please try again shortly.");
    const body = await readJson(req);
    const rz = getRazorpayConfig();
    if (!rz.enabled) {
      throw new HttpError(503, "Online payments are not configured yet. Please choose Pay at salon.");
    }
    const checkout = calculateBookingCheckout(user, body);
    if (checkout.isCustomCut) {
      throw new HttpError(400, "Custom cuts wait for the barber's price quote before payment.");
    }
    if (checkout.finalPrice <= 0) {
      throw new HttpError(400, "No online charge needed for ₹0 membership bookings.");
    }
    const amountPaise = Math.round(checkout.finalPrice * 100);
    const receipt = `fm_${Date.now().toString().slice(-10)}_${crypto.randomBytes(3).toString("hex")}`;
    const rzOrder = await createRazorpayOrderApi({
      amountPaise,
      receipt,
      notes: { shopId: checkout.shop.id, customerId: user.id },
    });
    if (!rzOrder?.id) {
      throw new HttpError(502, "Payment gateway could not initialize an order.");
    }
    db.prepare(
      `
      INSERT INTO razorpay_orders (id, customer_id, shop_id, amount_paise, booking_payload, status, created_at)
      VALUES (?,?,?,?,?,'created',?)
    `,
    ).run(
      String(rzOrder.id),
      user.id,
      checkout.shop.id,
      amountPaise,
      JSON.stringify({
        shopId: checkout.shop.id,
        barberId: checkout.barber.id,
        serviceIds: checkout.selectedServices.map((s) => s.id),
        guestCount: checkout.guestCount,
        groupLabel: checkout.groupLabel,
        date: checkout.date,
        time: checkout.time,
        promoCode: checkout.requestedPromoCode,
        membershipBenefit: checkout.membershipBenefit,
        note: optionalText(body.note, "Appointment note", 500),
      }),
      nowIso(),
    );
    return sendJson(res, 201, {
      orderId: String(rzOrder.id),
      amountPaise,
      amountRupees: checkout.finalPrice,
      currency: "INR",
      keyId: rz.keyId,
      shopName: checkout.shop.name,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone || "",
    });
  }
  if (route === "POST /api/payments/razorpay/verify") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const orderId = requireText(String(body.razorpayOrderId || ""), "Order ID", 100, 3);
    const paymentId = requireText(String(body.razorpayPaymentId || ""), "Payment ID", 100, 3);
    const signature = requireText(String(body.razorpaySignature || ""), "Payment signature", 200, 10);
    const rz = getRazorpayConfig();
    if (!rz.enabled) {
      throw new HttpError(503, "Online payments are not configured.");
    }
    const orderRow = db
      .prepare("SELECT * FROM razorpay_orders WHERE id = ? AND customer_id = ?")
      .get(orderId, user.id);
    if (!orderRow) throw new HttpError(404, "Payment order not found.");
    if (orderRow.status === "paid" && orderRow.appointment_id) {
      return sendJson(res, 200, {
        id: orderRow.appointment_id,
        paymentId: orderRow.payment_id || paymentId,
        emailDelivery: "skipped",
        ...bootstrap(user),
      });
    }
    if (!verifyRazorpaySignature(orderId, paymentId, signature, rz.keySecret)) {
      throw new HttpError(400, "Payment signature verification failed.");
    }
    const payload = JSON.parse(orderRow.booking_payload);
    const appointmentId = transaction(() => {
      const createdId = createAppointment(user, payload, {
        method: "razorpay",
        status: "recorded",
        ref: paymentId,
      });
      db.prepare(
        "UPDATE razorpay_orders SET status = 'paid', payment_id = ?, appointment_id = ? WHERE id = ?",
      ).run(paymentId, createdId, orderId);
      return createdId;
    });
    const mailResult = await sendBookingCreatedEmails(appointmentId);
    return sendJson(res, 201, {
      id: appointmentId,
      paymentId,
      emailDelivery: mailResult.status,
      barberEmailDelivery: mailResult.barberStatus,
      ...bootstrap(user),
    });
  }
  if (route === "GET /api/discovery/places") {
    requireRole(user, ["customer"]);
    return sendJson(res, 200, await placesSearch(url));
  }
  if (route === "PUT /api/state") {
    requireRole(user, ["customer", "owner", "barber"]);
    const body = await readJson(req);
    return sendJson(res, 200, syncState(user, body.state));
  }
  if (route === "GET /api/commission") {
    requireRole(user, ["owner"]);
    return sendJson(res, 200, bootstrap(user).state.commissionSummary);
  }
  if (route === "GET /api/owner/billing") {
    requireRole(user, ["owner"]);
    return sendJson(res, 200, { ownerBilling: computeOwnerBilling(user.id) });
  }
  if (route === "GET /api/owner/eod-register") {
    requireRole(user, ["owner"]);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(url.searchParams.get("date") || ""))
      ? String(url.searchParams.get("date"))
      : localTodayIso();
    return sendJson(res, 200, { eodRegister: computeEodRegister(user.id, date) });
  }
  if (route === "GET /api/owner/email-status") {
    requireRole(user, ["owner"]);
    return sendJson(res, 200, computeOwnerEmailDiagnostics(user));
  }
  if (route === "POST /api/owner/email-test") {
    requireRole(user, ["owner"]);
    enforceRateLimit(
      apiRateLimits,
      `mailtest:${user.id}`,
      6,
      15 * 60 * 1000,
      "Too many test emails sent. Please wait a few minutes.",
    );
    const body = await readJson(req);
    let targetEmail = user.email;
    let targetLabel = user.name;
    if (body.barberId) {
      const barber = db
        .prepare("SELECT name, email FROM users WHERE id=? AND role='barber' AND owner_id=?")
        .get(String(body.barberId), user.id);
      if (!barber) throw new HttpError(404, "Barber not found in your team.");
      targetEmail = barber.email;
      targetLabel = barber.name;
    }
    const resMail = await deliverEmail({
      to: targetEmail,
      subject: "Fade Masters — Gmail Delivery Diagnostic Check",
      kind: "diagnostic_test",
      text: `Hi ${targetLabel},\n\nThis is a live email delivery test from Fade Masters (${new Date().toISOString()}).\n\nIf you received this message, customer & barber notifications are working!`,
      html: wrapEmailHtml(
        "Email Delivery Check",
        `<p>Hi <strong>${escapeEmailHtml(targetLabel)}</strong>,</p>
         <p>Your Fade Masters booking notifications are connected and delivering properly.</p>`,
      ),
    });
    return sendJson(res, 200, {
      ...resMail,
      toEmail: targetEmail,
      diagnostics: computeOwnerEmailDiagnostics(user),
    });
  }
  if (route === "POST /api/packs/buy") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const shopId = requireText(body.shopId, "Shop ID", 100);
    const serviceId = requireText(body.serviceId, "Service ID", 100);
    const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
    if (!shopRow) throw new HttpError(404, "Shop not found.");
    const svc = serviceRecord(serviceId, shopId);
    if (!svc) throw new HttpError(400, "Choose a valid service from this shop.");
    const packPrice = Math.max(0, svc.price * 4); // Buy 4 get 1 free -> 5 visits!
    const packId = randomId("pack");
    const packStatus = transaction(() => {
      const paid =
        packPrice === 0 ||
        verifyAndConsumeRazorpayProof(user, body, packPrice * 100, "visit_pack");
      const status = paid ? "active" : "pending";
      db.prepare(
        "INSERT INTO visit_packs (id,shop_id,customer_id,service_id,title,total_visits,remaining_visits,price,status,purchased_at) VALUES (?,?,?,?,?,5,5,?,?,?)",
      ).run(packId, shopId, user.id, serviceId, `${svc.name} · 5-Visit Pass`, packPrice, status, nowIso());
      return status;
    });
    pushNotification(shopRow.owner_id, {
      title:
        packStatus === "active"
          ? `Prepaid 5-Visit Pack Sold (₹${packPrice})`
          : `New 5-Visit Pack Request (₹${packPrice})`,
      body:
        packStatus === "active"
          ? `${user.name} bought a verified 5-visit pass for ${svc.name} at ${shopRow.name}.`
          : `${user.name} requested a 5-visit pass for ${svc.name} at ${shopRow.name}. Confirm counter payment in Owner Console to activate.`,
      kind: "booking",
    });
    emitEvent([user.id, shopRow.owner_id], "pack.updated", { id: packId, status: packStatus });
    return sendJson(res, 201, { id: packId, status: packStatus, ...bootstrap(user) });
  }
  const packPatchMatch = url.pathname.match(/^\/api\/packs\/([^/]+)$/);
  if (req.method === "PATCH" && packPatchMatch) {
    requireRole(user, ["owner"]);
    const packId = decodeURIComponent(packPatchMatch[1]);
    const body = await readJson(req);
    const status = String(body.status || "");
    if (!["active", "cancelled"].includes(status)) {
      throw new HttpError(400, "Choose active or cancelled.");
    }
    const packRow = db
      .prepare(
        `
      SELECT vp.*, s.owner_id, s.name AS shop_name
      FROM visit_packs vp
      JOIN shops s ON s.id=vp.shop_id
      WHERE vp.id=? AND vp.status='pending' AND s.owner_id=?
    `,
      )
      .get(packId, user.id);
    if (!packRow) {
      throw new HttpError(404, "Pending visit pack request not found in your shops.");
    }
    db.prepare("UPDATE visit_packs SET status=? WHERE id=?").run(status, packId);
    pushNotification(packRow.customer_id, {
      title:
        status === "active"
          ? "🎫 5-Visit Pass Activated ✓"
          : "Prepaid pack request declined",
      body:
        status === "active"
          ? `Your ${packRow.title} at ${packRow.shop_name} is ready to redeem at checkout.`
          : `Your ${packRow.title} request at ${packRow.shop_name} was declined.`,
      kind: "booking",
    });
    emitEvent([packRow.customer_id, user.id], "pack.updated", { id: packId, status });
    return sendJson(res, 200, bootstrap(user));
  }
  const portfolioMatch = url.pathname.match(/^\/api\/portfolio\/([^/]+)$/);
  if (req.method === "PATCH" && portfolioMatch) {
    requireRole(user, ["barber", "owner"]);
    const pid = decodeURIComponent(portfolioMatch[1]);
    const post = db.prepare("SELECT * FROM portfolio_posts WHERE id=?").get(pid);
    if (!post) throw new HttpError(404, "Portfolio item not found.");
    const shopRow = db.prepare("SELECT owner_id FROM shops WHERE id=?").get(post.shop_id);
    if (user.role === "barber" && post.barber_id !== user.id) throw new HttpError(403, "Forbidden.");
    if (user.role === "owner" && shopRow?.owner_id !== user.id) throw new HttpError(403, "Forbidden.");
    const body = await readJson(req);
    const nextAfter =
      body.afterPhoto !== undefined ? cleanImage(body.afterPhoto, "After cut photo") : post.after_photo;
    if (!nextAfter) throw new HttpError(400, "Provide a valid After cut photo URL or image.");
    const nextBefore =
      body.beforePhoto !== undefined
        ? body.beforePhoto
          ? cleanImage(body.beforePhoto, "Before photo")
          : ""
        : post.before_photo;
    const nextCaption =
      body.caption !== undefined ? requireText(body.caption, "Style caption", 140, 2) : post.caption;
    const nextServiceId =
      body.serviceId !== undefined
        ? optionalText(body.serviceId, "Service ID", 100) || "haircut"
        : post.service_id;
    const nextHideFace =
      body.hideFace !== undefined ? (body.hideFace ? 1 : 0) : Number(post.hide_face) ? 1 : 0;
    db.prepare(
      "UPDATE portfolio_posts SET service_id=?, caption=?, before_photo=?, after_photo=?, hide_face=? WHERE id=?",
    ).run(nextServiceId, nextCaption, nextBefore, nextAfter, nextHideFace, pid);
    return sendJson(res, 200, bootstrap(user));
  }
  if (req.method === "DELETE" && portfolioMatch) {
    requireRole(user, ["barber", "owner"]);
    const pid = decodeURIComponent(portfolioMatch[1]);
    const post = db.prepare("SELECT * FROM portfolio_posts WHERE id=?").get(pid);
    if (!post) throw new HttpError(404, "Portfolio item not found.");
    const shopRow = db.prepare("SELECT owner_id FROM shops WHERE id=?").get(post.shop_id);
    if (user.role === "barber" && post.barber_id !== user.id) throw new HttpError(403, "Forbidden.");
    if (user.role === "owner" && shopRow?.owner_id !== user.id) throw new HttpError(403, "Forbidden.");
    db.prepare("DELETE FROM portfolio_posts WHERE id=?").run(pid);
    return sendJson(res, 200, bootstrap(user));
  }
  const barberPortfolioMatch = url.pathname.match(/^\/api\/barbers\/([^/]+)\/portfolio$/);
  if (req.method === "POST" && barberPortfolioMatch) {
    requireRole(user, ["barber", "owner"]);
    const barberId = decodeURIComponent(barberPortfolioMatch[1]);
    const barber =
      user.role === "barber"
        ? barberId === user.id
          ? user
          : null
        : db.prepare("SELECT * FROM users WHERE id=? AND role='barber' AND owner_id=?").get(barberId, user.id);
    if (!barber) throw new HttpError(404, "Barber not found.");
    const body = await readJson(req);
    const shopRow = db
      .prepare("SELECT s.id FROM shops s JOIN barber_shops bs ON bs.shop_id=s.id WHERE bs.barber_id=? LIMIT 1")
      .get(barber.id);
    if (!shopRow) throw new HttpError(400, "Barber is not assigned to a shop.");
    const afterPhoto = cleanImage(body.afterPhoto, "After cut photo");
    if (!afterPhoto) throw new HttpError(400, "Provide a valid After cut photo URL or image.");
    const beforePhoto = body.beforePhoto ? cleanImage(body.beforePhoto, "Before photo") : "";
    const caption = requireText(body.caption || "Signature cut", "Style caption", 140, 2);
    const serviceId = optionalText(body.serviceId, "Service ID", 100) || "haircut";
    const postId = randomId("look");
    db.prepare(
      "INSERT INTO portfolio_posts (id,shop_id,barber_id,appointment_id,service_id,caption,before_photo,after_photo,hide_face,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    ).run(
      postId,
      shopRow.id,
      barber.id,
      optionalText(body.appointmentId, "Appointment ID", 100),
      serviceId,
      caption,
      beforePhoto,
      afterPhoto,
      body.hideFace ? 1 : 0,
      nowIso(),
    );
    return sendJson(res, 201, { id: postId, ...bootstrap(user) });
  }
  if (route === "POST /api/owner/commission/settle") {
    requireRole(user, ["owner"]);
    const body = await readJson(req);
    const billing = computeOwnerBilling(user.id);
    const due = Math.max(0, Number(billing?.netBalanceDue) || 0);
    const requested =
      body.amount !== undefined
        ? Math.max(1, Math.min(100000, Math.round(Number(body.amount) || 0)))
        : due;
    const amount = Math.min(due, requested);
    const isAdmin = hasValidAdminKey(req);
    transaction(() => {
      const paidOnline =
        !isAdmin &&
        amount > 0 &&
        verifyAndConsumeRazorpayProof(user, body, amount * 100, "commission_settle");
      if (amount > 0 && !isAdmin && !paidOnline) {
        throw new HttpError(
          403,
          "Platform commission settlement requires verified online payment or administrator approval.",
        );
      }
      if (amount > 0) {
        db.prepare(
          "INSERT INTO commission_ledger (id,owner_id,shop_id,appointment_id,entry_type,amount,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
        ).run(
          randomId("led"),
          user.id,
          "",
          "",
          "settlement",
          -amount,
          `Platform commission settlement (${optionalText(body.method, "Method", 40) || "UPI / Razorpay"})`,
          nowIso(),
        );
      }
    });
    return sendJson(res, 200, bootstrap(user));
  }
  if (route === "POST /api/owner/billing-plan") {
    requireRole(user, ["owner"]);
    const body = await readJson(req);
    const isAdmin = hasValidAdminKey(req);
    const existingSettings =
      db.prepare("SELECT * FROM owner_settings WHERE owner_id=?").get(user.id) || {};
    const existingBilling = computeOwnerBilling(user.id);
    const plan = body.billingPlan === "monthly_pro" ? "monthly_pro" : "per_booking";
    const rate =
      isAdmin && body.rate !== undefined
        ? Math.min(5, Math.max(1, Math.round(Number(body.rate) || 3)))
        : Math.min(5, Math.max(1, Number(existingSettings.commission_rate) || 3));
    const creditLimit =
      isAdmin && body.creditLimit !== undefined
        ? Math.max(100, Math.min(10000, Math.round(Number(body.creditLimit) || 500)))
        : Math.max(100, Math.min(10000, Number(existingSettings.credit_limit) || 500));
    const alreadyPro = existingBilling?.billingPlan === "monthly_pro";
    const proPaidUntil =
      plan === "monthly_pro"
        ? alreadyPro && existingBilling.proPaidUntil
          ? existingBilling.proPaidUntil
          : new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
        : "";
    transaction(() => {
      if (plan === "monthly_pro" && !alreadyPro) {
        const paidPro =
          isAdmin || verifyAndConsumeRazorpayProof(user, body, 29900, "monthly_pro");
        if (!paidPro) {
          throw new HttpError(
            403,
            "Activating Pro Partner Pass (₹299/mo) requires verified payment or administrator approval.",
          );
        }
      }
      db.prepare(
        `
        INSERT INTO owner_settings (owner_id,commission_rate,billing_plan,credit_limit,pro_paid_until)
        VALUES (?,?,?,?,?)
        ON CONFLICT(owner_id) DO UPDATE SET
          commission_rate=excluded.commission_rate,
          billing_plan=excluded.billing_plan,
          credit_limit=excluded.credit_limit,
          pro_paid_until=CASE WHEN excluded.billing_plan='monthly_pro' THEN excluded.pro_paid_until ELSE owner_settings.pro_paid_until END
      `,
      ).run(user.id, rate, plan, creditLimit, proPaidUntil);
      if (plan === "monthly_pro" && !alreadyPro) {
        db.prepare(
          "INSERT INTO commission_ledger (id,owner_id,shop_id,appointment_id,entry_type,amount,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
        ).run(
          randomId("led"),
          user.id,
          "",
          "",
          "pro_subscription",
          299,
          `Pro Monthly Pass activated (0% commission till ${proPaidUntil})`,
          nowIso(),
        );
      }
    });
    return sendJson(res, 200, bootstrap(user));
  }
  if (req.method === "GET" && url.pathname === "/api/kiosk") {
    const shopId = String(url.searchParams.get("shopId") || "");
    const token = String(url.searchParams.get("token") || "");
    const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
    if (!shopRow || !token || token !== shopQrToken(shopRow)) {
      throw new HttpError(403, "Invalid kiosk token.");
    }
    const today = localTodayIso();
    const queue = db
      .prepare(
        `
      SELECT a.id, a.time, a.status, a.arrived_at, a.checked_in_at, a.is_walkin, a.walkin_name,
             a.duration_minutes, u.name AS customer_name, b.name AS barber_name
      FROM appointments a
      JOIN users u ON u.id=a.customer_id
      JOIN users b ON b.id=a.barber_id
      WHERE a.shop_id=? AND a.date=? AND a.status IN ('in_progress','confirmed')
      ORDER BY CASE WHEN a.status='in_progress' THEN 0 ELSE 1 END, a.time ASC LIMIT 12
    `,
      )
      .all(shopId, today)
      .map((r) => ({
        id: r.id,
        time: r.time,
        status: r.status,
        arrived: Boolean(r.arrived_at),
        isWalkin: Boolean(r.is_walkin),
        customerFirst: (r.is_walkin && r.walkin_name ? r.walkin_name : r.customer_name || "Guest").split(" ")[0],
        barberName: (r.barber_name || "").split(" ")[0],
        durationMinutes: Number(r.duration_minutes) || 30,
      }));
    return sendJson(res, 200, {
      shopId: shopRow.id,
      shopName: shopRow.name,
      deskCode: dailyShopDeskCode(shopRow),
      qrToken: shopQrToken(shopRow),
      today,
      queue,
    });
  }

  const favMatch = url.pathname.match(/^\/api\/favorites\/([^/]+)$/);
  if (favMatch && (req.method === "POST" || req.method === "DELETE")) {
    requireRole(user, ["customer"]);
    const shopId = decodeURIComponent(favMatch[1]);
    if (!db.prepare("SELECT id FROM shops WHERE id=?").get(shopId))
      throw new HttpError(404, "Shop not found.");
    if (req.method === "POST") {
      db.prepare(
        "INSERT OR IGNORE INTO favorites (customer_id,shop_id,created_at) VALUES (?,?,?)",
      ).run(user.id, shopId, nowIso());
    } else {
      db.prepare(
        "DELETE FROM favorites WHERE customer_id=? AND shop_id=?",
      ).run(user.id, shopId);
    }
    return sendJson(res, 200, bootstrap(user));
  }

  const profileMatch = url.pathname.match(/^\/api\/barbers\/([^/]+)$/);
  if (req.method === "PATCH" && profileMatch) {
    requireRole(user, ["owner"]);
    const barber = db
      .prepare(
        "SELECT * FROM users WHERE id=? AND role='barber' AND owner_id=?",
      )
      .get(decodeURIComponent(profileMatch[1]), user.id);
    if (!barber) throw new HttpError(404, "Barber not found in your account.");
    const body = await readJson(req);
    const profile = JSON.parse(barber.profile_json || "{}");
    for (const shopId of db
      .prepare("SELECT shop_id FROM barber_shops WHERE barber_id=?")
      .all(barber.id)
      .map((row) => row.shop_id)) {
      if (
        !db
          .prepare("SELECT id FROM shops WHERE id=? AND owner_id=?")
          .get(shopId, user.id)
      )
        throw new HttpError(403, "Barber is not managed by this owner.");
    }
    const update = {
      ...profile,
      specialty: requireText(
        body.specialty ?? profile.specialty,
        "Specialty",
        160,
        2,
      ),
      tier: ["intern", "regular", "specialist"].includes(body.tier)
        ? body.tier
        : profile.tier,
      base: Math.max(
        0,
        Math.min(10000000, Number(body.base ?? profile.base) || 0),
      ),
      commission: Math.max(
        0,
        Math.min(10000000, Number(body.commission ?? profile.commission) || 0),
      ),
      photo: cleanImage(body.photo ?? profile.photo, "Barber photo"),
      shiftStart: /^\d{2}:\d{2}$/.test(String(body.shiftStart || ""))
        ? String(body.shiftStart)
        : profile.shiftStart || "",
      shiftEnd: /^\d{2}:\d{2}$/.test(String(body.shiftEnd || ""))
        ? String(body.shiftEnd)
        : profile.shiftEnd || "",
      breakStart:
        body.breakStart === ""
          ? ""
          : /^\d{2}:\d{2}$/.test(String(body.breakStart || ""))
            ? String(body.breakStart)
            : profile.breakStart || "",
      breakEnd:
        body.breakEnd === ""
          ? ""
          : /^\d{2}:\d{2}$/.test(String(body.breakEnd || ""))
            ? String(body.breakEnd)
            : profile.breakEnd || "",
      offDates: Array.isArray(body.offDates)
        ? body.offDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))).slice(0, 60)
        : profile.offDates || [],
    };
    if (
      (update.breakStart && !update.breakEnd) ||
      (!update.breakStart && update.breakEnd) ||
      (update.breakStart &&
        update.breakEnd &&
        timeToMinutes(update.breakStart) >= timeToMinutes(update.breakEnd))
    ) {
      throw new HttpError(400, "Break start must be before break end.");
    }
    const nextName = body.name ? requireText(body.name, "Barber name", 120, 2) : barber.name;
    const nextEmail = body.email !== undefined ? validEmail(body.email) : barber.email_lc;
    if (nextEmail !== barber.email_lc) {
      const emailTaken = db
        .prepare("SELECT id FROM users WHERE email_lc=? AND id<>?")
        .get(nextEmail, barber.id);
      if (emailTaken) {
        throw new HttpError(409, "That email address is already registered to another user.");
      }
    }
    const nextGender =
      body.gender !== undefined ? validateGender(body.gender, true) : barber.gender;
    if (nextName !== barber.name) {
      update.initials = nextName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase();
    }
    if (body.newPassword) {
      const nextPwd = passwordRecord(validPassword(String(body.newPassword).trim()));
      db.prepare(
        "UPDATE users SET name=?, email=?, email_lc=?, gender=?, password_salt=?, password_hash=?, profile_json=? WHERE id=? AND owner_id=?",
      ).run(
        nextName,
        nextEmail,
        nextEmail,
        nextGender,
        nextPwd.salt,
        nextPwd.hash,
        JSON.stringify(update),
        barber.id,
        user.id,
      );
      if (barber.email_lc) authFailures.delete(authAttemptKey(req, barber.email_lc));
      if (barber.employee_id) {
        authFailures.delete(authAttemptKey(req, String(barber.employee_id).toLowerCase()));
      }
    } else {
      db.prepare("UPDATE users SET name=?, email=?, email_lc=?, gender=?, profile_json=? WHERE id=? AND owner_id=?").run(
        nextName,
        nextEmail,
        nextEmail,
        nextGender,
        JSON.stringify(update),
        barber.id,
        user.id,
      );
    }
    return sendJson(res, 200, bootstrap(user));
  }

  const barberSchedMatch = url.pathname.match(
    /^\/api\/barbers\/([^/]+)\/schedule$/,
  );
  if (req.method === "PUT" && barberSchedMatch) {
    requireRole(user, ["barber", "owner"]);
    const barberId = decodeURIComponent(barberSchedMatch[1]);
    const barber =
      user.role === "barber"
        ? barberId === user.id
          ? user
          : null
        : db
            .prepare(
              "SELECT * FROM users WHERE id=? AND role='barber' AND owner_id=?",
            )
            .get(barberId, user.id);
    if (!barber) throw new HttpError(404, "Barber not found.");
    const body = await readJson(req);
    const profile = JSON.parse(barber.profile_json || "{}");
    const shiftStart = /^\d{2}:\d{2}$/.test(String(body.shiftStart || ""))
      ? String(body.shiftStart)
      : "09:00";
    const shiftEnd = /^\d{2}:\d{2}$/.test(String(body.shiftEnd || ""))
      ? String(body.shiftEnd)
      : "20:30";
    if (timeToMinutes(shiftStart) >= timeToMinutes(shiftEnd))
      throw new HttpError(400, "Shift start must be before shift end.");
    const breakStart = body.breakStart ? String(body.breakStart).trim() : "";
    const breakEnd = body.breakEnd ? String(body.breakEnd).trim() : "";
    if ((breakStart && !breakEnd) || (!breakStart && breakEnd))
      throw new HttpError(400, "Provide both break start and break end, or leave both blank.");
    if (
      breakStart &&
      (!/^\d{2}:\d{2}$/.test(breakStart) ||
        !/^\d{2}:\d{2}$/.test(breakEnd) ||
        timeToMinutes(breakStart) >= timeToMinutes(breakEnd))
    )
      throw new HttpError(400, "Break start must be before break end.");
    const offDates = Array.isArray(body.offDates)
      ? [
          ...new Set(
            body.offDates
              .map((d) => String(d).trim())
              .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)),
          ),
        ].slice(0, 60)
      : [];
    const updated = { ...profile, shiftStart, shiftEnd, breakStart, breakEnd, offDates };
    db.prepare("UPDATE users SET profile_json=? WHERE id=?").run(
      JSON.stringify(updated),
      barber.id,
    );
    return sendJson(res, 200, bootstrap(sqlUser.get(user.id)));
  }

  const barberBufferMatch = url.pathname.match(
    /^\/api\/barbers\/([^/]+)\/delay-buffer$/,
  );
  if (req.method === "POST" && barberBufferMatch) {
    requireRole(user, ["barber", "owner"]);
    const barberId = decodeURIComponent(barberBufferMatch[1]);
    const barber =
      user.role === "barber"
        ? barberId === user.id
          ? user
          : null
        : db
            .prepare("SELECT * FROM users WHERE id=? AND role='barber' AND owner_id=?")
            .get(barberId, user.id);
    if (!barber) throw new HttpError(404, "Barber not found.");
    const body = await readJson(req);
    const minutes = Math.max(0, Math.min(60, Math.round(Number(body.minutes) || 0)));
    const today = localTodayIso();
    db.prepare("UPDATE users SET delay_buffer_minutes=?, delay_buffer_date=? WHERE id=?").run(
      minutes,
      today,
      barber.id,
    );
    const waiting = db
      .prepare(
        "SELECT id, customer_id, shop_id FROM appointments WHERE barber_id=? AND date=? AND status='confirmed'",
      )
      .all(barber.id, today);
    const recipientIds = [barber.id];
    for (const appt of waiting) {
      recipientIds.push(appt.customer_id);
      if (minutes > 0) {
        pushNotification(appt.customer_id, {
          title: `Barber running ~${minutes} min behind`,
          body: `${barber.name} added a +${minutes} min chair buffer for today's queue.`,
          kind: "eta",
          bookingId: appt.id,
        });
      }
    }
    emitEvent(recipientIds, "booking.updated", { barberId: barber.id, delayBufferMinutes: minutes });
    return sendJson(res, 200, bootstrap(sqlUser.get(user.id)));
  }

  const shopMatch = url.pathname.match(
    /^\/api\/shops\/([^/]+)(?:\/(services|barbers|slots|promotions|schedule|reset-qr|happy-hour|walkin|hygiene-check|pricing-rules|portfolio))?$/,
  );
  if (shopMatch) {
    const shopId = decodeURIComponent(shopMatch[1]);
    if (req.method === "GET" && shopMatch[2] === "slots") {
      requireRole(user, ["customer", "owner", "barber"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
      if (!shopRow) throw new HttpError(404, "Shop not found.");
      const barberId = String(url.searchParams.get("barberId") || "");
      const date = String(url.searchParams.get("date") || "");
      const duration = Number(url.searchParams.get("duration") || 30);
      const barberRow = db
        .prepare(
          `
        SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id
        WHERE u.id=? AND bs.shop_id=? AND u.role='barber' AND u.active=1
      `,
        )
        .get(barberId, shopId);
      if (!barberRow) return sendJson(res, 200, { slots: [] });
      return sendJson(res, 200, {
        slots: computeAvailableSlots(shopRow, barberRow, date, duration),
      });
    }
    if (req.method === "PATCH" && !shopMatch[2]) {
      requireRole(user, ["owner"]);
      const body = await readJson(req);
      transaction(() => addOrUpdateShop(user, { ...body, id: shopId }, false));
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "DELETE" && !shopMatch[2]) {
      requireRole(user, ["owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      let body = {};
      try {
        body = await readJson(req);
      } catch {
        body = {};
      }
      const rawReasons = Array.isArray(body.reasons)
        ? body.reasons
        : body.reason
          ? [body.reason]
          : [];
      const reasons = rawReasons
        .map((r) => optionalText(String(r || ""), "Deletion reason", 120))
        .filter(Boolean)
        .slice(0, 8);
      if (!reasons.length) {
        throw new HttpError(400, "Select at least one reason for deleting this shop.");
      }
      const details = optionalText(body.details, "Deletion details", 300);
      transaction(() => {
        db.prepare(
          "INSERT INTO deleted_shop_logs (id,shop_id,shop_name,owner_id,reasons_json,details,deleted_at) VALUES (?,?,?,?,?,?,?)",
        ).run(
          randomId("sdel"),
          shopRow.id,
          shopRow.name,
          user.id,
          JSON.stringify(reasons),
          details,
          nowIso(),
        );
        db.prepare("DELETE FROM appointments WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM memberships WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM promotions WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM visit_packs WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM portfolio_posts WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM reviews WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM barber_shops WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM shop_services WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM custom_services WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM favorites WHERE shop_id=?").run(shopId);
        db.prepare("DELETE FROM shops WHERE id=? AND owner_id=?").run(shopId, user.id);
      });
      return sendJson(res, 200, { deletedShopId: shopId, ...bootstrap(user) });
    }
    if (req.method === "POST" && shopMatch[2] === "portfolio") {
      requireRole(user, ["owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const body = await readJson(req);
      const afterPhoto = cleanImage(body.afterPhoto, "After cut photo");
      if (!afterPhoto) throw new HttpError(400, "Provide a valid After cut photo URL or image.");
      const beforePhoto = body.beforePhoto ? cleanImage(body.beforePhoto, "Before photo") : "";
      const caption = requireText(body.caption || "Signature cut", "Style caption", 140, 2);
      const serviceId = optionalText(body.serviceId, "Service ID", 100) || "haircut";
      const requestedBarber = optionalText(body.barberId, "Barber ID", 100);
      const assignedBarber = requestedBarber
        ? db
            .prepare("SELECT u.id FROM users u JOIN barber_shops bs ON bs.barber_id=u.id WHERE bs.shop_id=? AND u.id=?")
            .get(shopId, requestedBarber)?.id
        : db.prepare("SELECT barber_id AS id FROM barber_shops WHERE shop_id=? LIMIT 1").get(shopId)?.id;
      const creditUserId = assignedBarber || user.id;
      const postId = randomId("look");
      db.prepare(
        "INSERT INTO portfolio_posts (id,shop_id,barber_id,appointment_id,service_id,caption,before_photo,after_photo,hide_face,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
      ).run(postId, shopId, creditUserId, "", serviceId, caption, beforePhoto, afterPhoto, body.hideFace ? 1 : 0, nowIso());
      return sendJson(res, 201, { id: postId, ...bootstrap(user) });
    }
    if (req.method === "PUT" && shopMatch[2] === "schedule") {
      requireRole(user, ["owner"]);
      const shopRow = db
        .prepare("SELECT * FROM shops WHERE id=? AND owner_id=?")
        .get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const body = await readJson(req);
      const openTime = /^\d{2}:\d{2}$/.test(String(body.openTime || ""))
        ? String(body.openTime)
        : "09:00";
      const closeTime = /^\d{2}:\d{2}$/.test(String(body.closeTime || ""))
        ? String(body.closeTime)
        : "20:30";
      if (timeToMinutes(openTime) >= timeToMinutes(closeTime))
        throw new HttpError(400, "Opening time must be before closing time.");
      const validDays = new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
      const closedDays = Array.isArray(body.closedDays)
        ? [
            ...new Set(
              body.closedDays
                .map((d) => String(d).trim().toLowerCase().slice(0, 3))
                .filter((d) => validDays.has(d)),
            ),
          ]
        : [];
      const openLabel = `${openTime}–${closeTime}${closedDays.length ? ` (Closed ${closedDays.map((d) => d[0].toUpperCase() + d.slice(1)).join(", ")})` : " · Daily"}`;
      db.prepare(
        "UPDATE shops SET open=?,open_time=?,close_time=?,closed_days_json=? WHERE id=? AND owner_id=?",
      ).run(
        openLabel,
        openTime,
        closeTime,
        JSON.stringify(closedDays),
        shopId,
        user.id,
      );
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "POST" && shopMatch[2] === "promotions") {
      requireRole(user, ["owner"]);
      const shopRow = db
        .prepare("SELECT * FROM shops WHERE id=? AND owner_id=?")
        .get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const body = await readJson(req);
      const name = requireText(body.name, "Promotion name", 120, 2);
      const discount = Math.min(90, Math.max(1, Math.round(Number(body.discount) || 10)));
      const code = optionalText(body.code, "Promo code", 24)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
      const minSpend = Math.max(0, Math.min(100000, Math.round(Number(body.minSpend) || 0)));
      const ends = optionalText(body.ends, "Promotion end date", 10);
      const description = requireText(body.description, "Offer details", 300, 2);
      db.prepare(
        "INSERT INTO promotions (id,owner_id,shop_id,name,discount,code,min_spend,ends,description) VALUES (?,?,?,?,?,?,?,?,?)",
      ).run(
        randomId("promo"),
        user.id,
        shopId,
        name,
        discount,
        code,
        minSpend,
        ends,
        description,
      );
      return sendJson(res, 201, bootstrap(user));
    }
    if (req.method === "PUT" && shopMatch[2] === "services") {
      requireRole(user, ["owner"]);
      const body = await readJson(req);
      transaction(() => {
        const custom = Array.isArray(body.customServices)
          ? body.customServices
          : [];
        for (const service of custom) {
          if (service.shopId !== shopId) continue;
          const id = requireText(service.id, "Service ID", 100);
          const name = requireText(service.name, "Service name", 120, 2);
          const category = requireText(
            service.category,
            "Service category",
            60,
          );
          const audience = ["male", "female", "all"].includes(service.audience)
            ? service.audience
            : "all";
          const price = Number(service.price);
          const duration = Number(service.duration);
          if (
            !Number.isInteger(price) ||
            price < 0 ||
            !Number.isInteger(duration) ||
            duration < 5 ||
            duration > 240
          )
            throw new HttpError(400, "Custom service values are invalid.");
          const existing = db
            .prepare("SELECT owner_id,shop_id FROM custom_services WHERE id=?")
            .get(id);
          if (
            existing &&
            (existing.owner_id !== user.id || existing.shop_id !== shopId)
          )
            throw new HttpError(403, "Cannot replace another shop's service.");
          db.prepare(
            "INSERT INTO custom_services (id,shop_id,owner_id,name,category,price,duration,description,audience) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,price=excluded.price,duration=excluded.duration,description=excluded.description,audience=excluded.audience",
          ).run(
            id,
            shopId,
            user.id,
            name,
            category,
            price,
            duration,
            optionalText(service.description, "Description", 500),
            audience,
          );
        }
        setShopServices(user, shopId, body.services, body.servicePrices || {});
      });
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "POST" && shopMatch[2] === "hygiene-check") {
      requireRole(user, ["barber", "owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
      if (!shopRow) throw new HttpError(404, "Shop not found.");
      const isStaff =
        user.role === "owner"
          ? shopRow.owner_id === user.id
          : Boolean(db.prepare("SELECT 1 FROM barber_shops WHERE shop_id=? AND barber_id=?").get(shopId, user.id));
      if (!isStaff) throw new HttpError(403, "Not authorized for this shop.");
      const body = await readJson(req);
      const items = Array.isArray(body.checklist) && body.checklist.length
        ? body.checklist.map((i) => optionalText(String(i), "Checklist item", 60)).filter(Boolean).slice(0, 8)
        : ["UV Sterilizer On", "Fresh Blades", "Sanitized Chairs"];
      db.prepare("UPDATE shops SET hygiene_verified_at=?, hygiene_checklist_json=? WHERE id=?").run(
        nowIso(),
        JSON.stringify(items),
        shopId,
      );
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "PUT" && shopMatch[2] === "pricing-rules") {
      requireRole(user, ["owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const body = await readJson(req);
      const tierPricingEnabled = body.tierPricingEnabled ? 1 : 0;
      const tierSurchargeSpecialist = Math.max(0, Math.min(2000, Math.round(Number(body.tierSurchargeSpecialist ?? 100))));
      const peakTokenEnabled = body.peakTokenEnabled ? 1 : 0;
      const peakTokenAmount = Math.max(20, Math.min(500, Math.round(Number(body.peakTokenAmount ?? 50))));
      const homeVisitEnabled = body.homeVisitEnabled ? 1 : 0;
      const homeVisitFee = Math.max(0, Math.min(2000, Math.round(Number(body.homeVisitFee ?? 299))));
      db.prepare(
        "UPDATE shops SET tier_pricing_enabled=?, tier_surcharge_specialist=?, peak_token_enabled=?, peak_token_amount=?, home_visit_enabled=?, home_visit_fee=? WHERE id=?",
      ).run(tierPricingEnabled, tierSurchargeSpecialist, peakTokenEnabled, peakTokenAmount, homeVisitEnabled, homeVisitFee, shopId);
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "POST" && shopMatch[2] === "reset-qr") {
      requireRole(user, ["owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const nextSecret = crypto.randomBytes(12).toString("hex");
      db.prepare("UPDATE shops SET checkin_secret=? WHERE id=?").run(nextSecret, shopId);
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "PUT" && shopMatch[2] === "happy-hour") {
      requireRole(user, ["owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      if (!shopRow) throw new HttpError(404, "Shop not found in your account.");
      const body = await readJson(req);
      const enabled = body.enabled ? 1 : 0;
      const discount = Math.min(70, Math.max(5, Math.round(Number(body.discount) || 20)));
      const validDays = new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
      const days = Array.isArray(body.days)
        ? body.days.map((d) => String(d).trim().toLowerCase().slice(0, 3)).filter((d) => validDays.has(d))
        : ["tue", "wed", "thu"];
      const start = /^\d{2}:\d{2}$/.test(String(body.start || "")) ? String(body.start) : "12:00";
      const end = /^\d{2}:\d{2}$/.test(String(body.end || "")) ? String(body.end) : "16:00";
      if (timeToMinutes(start) >= timeToMinutes(end)) {
        throw new HttpError(400, "Happy hour start must be before end time.");
      }
      db.prepare(
        "UPDATE shops SET happy_hour_enabled=?, happy_hour_discount=?, happy_hour_days=?, happy_hour_start=?, happy_hour_end=? WHERE id=?",
      ).run(enabled, discount, JSON.stringify(days.length ? days : ["tue", "wed", "thu"]), start, end, shopId);
      return sendJson(res, 200, bootstrap(user));
    }
    if (req.method === "POST" && shopMatch[2] === "walkin") {
      requireRole(user, ["customer", "barber", "owner"]);
      const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
      if (!shopRow) throw new HttpError(404, "Shop not found.");
      const body = await readJson(req);
      const isStaff =
        user.role === "owner"
          ? shopRow.owner_id === user.id
          : user.role === "barber" &&
            Boolean(db.prepare("SELECT 1 FROM barber_shops WHERE shop_id=? AND barber_id=?").get(shopId, user.id));
      if (!isStaff) {
        const token = String(body.token || "").trim();
        if (!token || token !== shopQrToken(shopRow)) {
          throw new HttpError(403, "Scan the Shop QR or ask the barber to join the walk-in queue.");
        }
      }
      const barberId = String(body.barberId || "");
      const barberRow =
        db
          .prepare(
            "SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id WHERE u.id=? AND bs.shop_id=? AND u.role='barber' AND u.active=1",
          )
          .get(barberId, shopId) ||
        db
          .prepare(
            "SELECT u.* FROM users u JOIN barber_shops bs ON bs.barber_id=u.id WHERE bs.shop_id=? AND u.role='barber' AND u.active=1 ORDER BY u.name LIMIT 1",
          )
          .get(shopId);
      if (!barberRow) throw new HttpError(400, "No active barber available at this studio.");
      const requestedServices = Array.isArray(body.serviceIds) && body.serviceIds.length
        ? body.serviceIds
        : body.serviceId
          ? [body.serviceId]
          : ["haircut"];
      const resolvedSvcs = requestedServices
        .map((sid) => serviceRecord(sid, shopId) || catalogById.get(sid))
        .filter(Boolean);
      if (!resolvedSvcs.length) throw new HttpError(400, "Choose at least one valid service.");
      const totalDuration = Math.max(15, resolvedSvcs.reduce((s, i) => s + (Number(i.duration) || 30), 0));
      const price = resolvedSvcs.reduce((s, i) => s + (Number(i.price) || 0), 0);
      const today = localTodayIso();
      const now = new Date();
      const walkinTime = findNextQueueSlot(shopId, barberRow.id, today, now.getHours() * 60 + now.getMinutes());
      const walkinId = randomId("walk");
      const customerId = user.role === "customer" ? user.id : barberRow.id;
      const walkinName = user.role === "customer"
        ? user.name
        : requireText(body.guestName || "Walk-in Guest", "Guest name", 80, 2);
      const walkinPhone = user.role === "customer"
        ? user.phone || ""
        : optionalText(body.guestPhone, "Guest phone", 30);
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const arrivedAt = nowIso();
      db.prepare(
        `
        INSERT INTO appointments (id,shop_id,customer_id,barber_id,service_id,services_json,duration_minutes,guest_count,group_label,date,time,status,payment_status,payment_method,payment_ref,subtotal,discount_amount,promo_code,price,membership_benefit,note,checkin_code,arrived_at,arrival_method,is_walkin,walkin_name,walkin_phone,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,'confirmed','unpaid','at_salon','',?,0,'',?,NULL,?,?,?,'qr',1,?,?,?)
      `,
      ).run(
        walkinId,
        shopId,
        customerId,
        barberRow.id,
        resolvedSvcs[0].id,
        JSON.stringify(resolvedSvcs.map((s) => s.id)),
        totalDuration,
        1,
        "",
        today,
        walkinTime,
        price,
        price,
        `Walk-in token (${walkinTime})`,
        pin,
        arrivedAt,
        walkinName,
        walkinPhone,
        arrivedAt,
      );
      pushNotification(barberRow.id, {
        title: "New walk-in added to queue",
        body: `${walkinName} joined ${shopRow.name} walk-in queue (${walkinTime}).`,
        kind: "arrival",
        bookingId: walkinId,
      });
      emitEvent([customerId, barberRow.id, shopRow.owner_id], "booking.created", { id: walkinId });
      return sendJson(res, 201, {
        id: walkinId,
        time: walkinTime,
        shopName: shopRow.name,
        ...bootstrap(user),
      });
    }
    if (req.method === "POST" && shopMatch[2] === "barbers") {
      requireRole(user, ["owner"]);
      const body = await readJson(req);
      const shopRow = db.prepare("SELECT name FROM shops WHERE id=? AND owner_id=?").get(shopId, user.id);
      const barber = transaction(() => createBarber(user, shopId, body));
      const mailResult = await sendBarberInviteEmail({
        barber,
        shopName: shopRow?.name || "Fade Masters Shop",
        temporaryPassword: body.password,
      });
      return sendJson(res, 201, {
        barber,
        invite: {
          email: barber.email,
          employeeId: barber.employeeId,
          temporaryPassword: body.password,
          delivery: mailResult.status,
          error: mailResult.error || "",
        },
        ...bootstrap(user),
      });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/shops") {
    requireRole(user, ["owner"]);
    const body = await readJson(req);
    transaction(() => addOrUpdateShop(user, body, true));
    return sendJson(res, 201, bootstrap(user));
  }
  if (req.method === "POST" && url.pathname === "/api/bookings") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const id = transaction(() => createAppointment(user, body));
    const mailResult = await sendBookingCreatedEmails(id);
    return sendJson(res, 201, {
      id,
      emailDelivery: mailResult.status,
      barberEmailDelivery: mailResult.barberStatus,
      ...bootstrap(sqlUser.get(user.id)),
    });
  }
  const promoDeleteMatch = url.pathname.match(/^\/api\/promotions\/([^/]+)$/);
  if (req.method === "DELETE" && promoDeleteMatch) {
    requireRole(user, ["owner"]);
    const promoId = decodeURIComponent(promoDeleteMatch[1]);
    const resDel = db
      .prepare("DELETE FROM promotions WHERE id=? AND owner_id=?")
      .run(promoId, user.id);
    if (!resDel.changes) throw new HttpError(404, "Promotion not found.");
    return sendJson(res, 200, bootstrap(user));
  }

  if (route === "POST /api/bookings/arrive-by-shop") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const shopId = requireText(String(body.shopId || ""), "Shop ID", 100);
    const shopRow = db.prepare("SELECT * FROM shops WHERE id=?").get(shopId);
    if (!shopRow) throw new HttpError(404, "Shop not found.");
    const token = String(body.token || "").trim();
    const deskCode = String(body.deskCode || "").trim();
    const validToken = token && token === shopQrToken(shopRow);
    const validDeskCode = deskCode && deskCode === dailyShopDeskCode(shopRow);
    if (!validToken && !validDeskCode) {
      throw new HttpError(400, "Invalid Shop QR or counter check-in code.");
    }
    const today = localTodayIso();
    const todayConfirmed = db
      .prepare(
        "SELECT * FROM appointments WHERE customer_id=? AND shop_id=? AND status='confirmed' AND date=? ORDER BY time ASC LIMIT 1",
      )
      .get(user.id, shopId, today);
    const todayNoShow = !todayConfirmed
      ? db
          .prepare(
            "SELECT * FROM appointments WHERE customer_id=? AND shop_id=? AND status='cancelled' AND no_show=1 AND date=? ORDER BY time DESC LIMIT 1",
          )
          .get(user.id, shopId, today)
      : null;
    if (todayNoShow) {
      const now = new Date();
      const estimatedNextTime = findNextQueueSlot(
        shopId,
        todayNoShow.barber_id,
        today,
        now.getHours() * 60 + now.getMinutes() + 10,
      );
      return sendJson(res, 409, {
        error: `Your ${todayNoShow.time} slot was missed, but you can request the next chair (${estimatedNextTime})!`,
        recoveryEligible: true,
        appointmentId: todayNoShow.id,
        shopId,
        shopName: shopRow.name,
        originalTime: todayNoShow.time,
        estimatedNextTime,
      });
    }
    const candidate =
      todayConfirmed ||
      db
        .prepare(
          "SELECT * FROM appointments WHERE customer_id=? AND shop_id=? AND status='confirmed' AND date>=? ORDER BY date ASC, time ASC LIMIT 1",
        )
        .get(user.id, shopId, today);
    if (!candidate) {
      throw new HttpError(
        404,
        `You have no confirmed upcoming booking at ${shopRow.name} to check in right now.`,
      );
    }
    const arrivedAt = nowIso();
    const method = validToken ? "qr" : "desk_code";
    db.prepare(
      "UPDATE appointments SET arrived_at=?, arrival_method=?, hold_until=NULL, hold_minutes=0 WHERE id=?",
    ).run(arrivedAt, method, candidate.id);
    pushNotification(candidate.barber_id, {
      title: "Customer arrived at shop ✓",
      body: `${user.name} scanned in at ${shopRow.name} for their ${candidate.time} appointment!`,
      kind: "arrival",
      bookingId: candidate.id,
    });
    pushNotification(shopRow.owner_id, {
      title: `Arrival at ${shopRow.name}`,
      body: `${user.name} checked into the waiting lounge (${candidate.time}).`,
      kind: "arrival",
      bookingId: candidate.id,
    });
    emitEvent(
      [candidate.customer_id, candidate.barber_id, shopRow.owner_id],
      "booking.updated",
      { id: candidate.id, arrivedAt },
    );
    return sendJson(res, 200, {
      ok: true,
      appointmentId: candidate.id,
      shopName: shopRow.name,
      arrivedAt,
      ...bootstrap(user),
    });
  }

  const bookingSubMatch = url.pathname.match(
    /^\/api\/bookings\/([^/]+)\/(checkin|reschedule|receipt|arrive|on-my-way|hold|no-show|bump-next|recover-late|accept-recovery|tip|quote|accept-quote)$/,
  );
  if (bookingSubMatch) {
    requireRole(user, ["customer", "barber", "owner"]);
    const id = decodeURIComponent(bookingSubMatch[1]);
    const action = bookingSubMatch[2];
    const appointment = db
      .prepare("SELECT * FROM appointments WHERE id=?")
      .get(id);
    if (!appointment) throw new HttpError(404, "Appointment not found.");
    const shop = db
      .prepare("SELECT * FROM shops WHERE id=?")
      .get(appointment.shop_id);
    const isBookingCustomer =
      user.role === "customer" && appointment.customer_id === user.id;
    const isBookingBarber =
      user.role === "barber" && appointment.barber_id === user.id;
    const isBookingOwner = user.role === "owner" && shop?.owner_id === user.id;
    if (!isBookingCustomer && !isBookingBarber && !isBookingOwner)
      throw new HttpError(403, "You cannot access this appointment.");

    if (req.method === "GET" && action === "receipt") {
      const cust = sqlUser.get(appointment.customer_id);
      const barb = sqlUser.get(appointment.barber_id);
      const guestCount = Math.max(1, Number(appointment.guest_count) || 1);
      const serviceIds = parseJsonArray(appointment.services_json);
      const ids = serviceIds.length ? serviceIds : [appointment.service_id];
      const items = ids.map((sid) => {
        if (sid === "custom-cut") {
          return {
            id: "custom-cut",
            name: appointment.reference_label || "Custom Cut",
            price: Number(appointment.price) || 0,
            duration: Number(appointment.duration_minutes) || 45,
          };
        }
        const svc = serviceRecord(sid, appointment.shop_id) ||
          catalogById.get(sid) || { id: sid, name: sid, price: appointment.price, duration: 30 };
        return {
          id: svc.id,
          name: guestCount > 1 ? `${svc.name} × ${guestCount} guests` : svc.name,
          price: svc.price * guestCount,
          duration: svc.duration * guestCount,
        };
      });
      const total = Number(appointment.price) || 0;
      const subtotal = Number(appointment.subtotal) || total;
      const discount = Number(appointment.discount_amount) || 0;
      const taxableValue = Math.round((total / 1.18) * 100) / 100;
      const gstAmount = Math.round((total - taxableValue) * 100) / 100;
      return sendJson(res, 200, {
        receipt: {
          invoiceNumber: `FM-INV-${appointment.id.slice(-8).toUpperCase()}`,
          bookingId: appointment.id,
          issuedAt: appointment.created_at,
          shopName: shop?.name || "Fade Masters Shop",
          shopAddress: shop?.address || "",
          customerName:
            appointment.is_walkin && appointment.walkin_name
              ? appointment.walkin_name
              : cust?.name || "Guest",
          customerEmail: appointment.is_walkin ? "" : cust?.email || "",
          barberName: barb?.name || "",
          date: appointment.date,
          time: appointment.time,
          durationMinutes: Number(appointment.duration_minutes) || 30,
          guestCount,
          groupLabel: appointment.group_label || "",
          items,
          subtotal,
          discountAmount: discount,
          promoCode: appointment.promo_code || "",
          taxableValue,
          gstAmount,
          total,
          status: appointment.status,
          paymentStatus:
            appointment.payment_status === "recorded"
              ? "paid"
              : appointment.payment_status,
          paymentMethod: appointment.payment_method || "at_salon",
          paymentRef: appointment.payment_ref || "",
          note:
            "Prototype receipt for record preview only; not a real tax invoice or payment settlement.",
        },
      });
    }

    if (req.method === "POST" && action === "arrive") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the booked customer can verify shop arrival.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed appointments can verify shop arrival.");
      if (!shop) throw new HttpError(404, "Shop not found.");
      const body = await readJson(req);
      const token = String(body.token || "").trim();
      const deskCode = String(body.deskCode || "").trim();
      const validToken = token && token === shopQrToken(shop);
      const validDeskCode = deskCode && deskCode === dailyShopDeskCode(shop);
      if (!validToken && !validDeskCode) {
        throw new HttpError(400, "Incorrect 4-digit shop counter code or QR token.");
      }
      const arrivedAt = nowIso();
      const method = validToken ? "qr" : "desk_code";
      db.prepare(
        "UPDATE appointments SET arrived_at=?, arrival_method=?, hold_until=NULL, hold_minutes=0 WHERE id=?",
      ).run(arrivedAt, method, id);
      pushNotification(appointment.barber_id, {
        title: "Customer arrived at shop ✓",
        body: `${user.name} verified arrival at ${shop.name} (${appointment.time}). Ready for chair!`,
        kind: "arrival",
        bookingId: id,
      });
      pushNotification(shop.owner_id, {
        title: `Arrival at ${shop.name}`,
        body: `${user.name} is at the salon for their ${appointment.time} visit.`,
        kind: "arrival",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop.owner_id],
        "booking.updated",
        { id, arrivedAt },
      );
      return sendJson(res, 200, { ok: true, arrivedAt, ...bootstrap(user) });
    }

    if (req.method === "POST" && action === "on-my-way") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the booked customer can update arrival ETA.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed bookings accept On My Way updates.");
      const body = await readJson(req);
      const delayMins = Number(body.minutes) === 10 ? 10 : 5;
      const stamped = nowIso();
      db.prepare(
        "UPDATE appointments SET eta_delay_minutes=?, on_my_way_at=? WHERE id=?",
      ).run(delayMins, stamped, id);
      pushNotification(appointment.barber_id, {
        title: `Customer on the way (+${delayMins} min)`,
        body: `${user.name} tapped On My Way for ${appointment.time} (~${delayMins} min away).`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, etaDelayMinutes: delayMins },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "hold") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the barber or shop owner can hold a slot.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed appointments can be placed on hold.");
      const body = await readJson(req);
      const mins = Number(body.minutes) === 5 ? 5 : 10;
      const holdUntil = new Date(Date.now() + mins * 60000).toISOString();
      db.prepare("UPDATE appointments SET hold_until=?, hold_minutes=? WHERE id=?").run(
        holdUntil,
        mins,
        id,
      );
      pushNotification(appointment.customer_id, {
        title: `Barber holding chair (${mins} min)`,
        body: `${shop?.name || "Your barber"} is holding your ${appointment.time} chair for ${mins} minutes — scan the shop QR when you walk in!`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, holdUntil, holdMinutes: mins },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "no-show") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the barber or shop owner can release a no-show slot.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed appointments can be marked no-show.");
      db.prepare(
        "UPDATE appointments SET status='cancelled', no_show=1 WHERE id=?",
      ).run(id);
      pushNotification(appointment.customer_id, {
        title: "Appointment marked No-Show",
        body: `Your ${appointment.date} (${appointment.time}) slot at ${shop?.name || "the salon"} was released so the next customer could be served.`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "cancelled", noShow: true },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "bump-next") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the barber or shop owner can shift a customer in queue.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed appointments can be shifted.");
      const activeChair = db
        .prepare(
          "SELECT time, duration_minutes, checked_in_at FROM appointments WHERE shop_id=? AND barber_id=? AND date=? AND status='in_progress' LIMIT 1",
        )
        .get(appointment.shop_id, appointment.barber_id, appointment.date);
      let minStartMin = timeToMinutes(appointment.time) + 15;
      if (activeChair) {
        const chairStart = activeChair.checked_in_at
          ? new Date(activeChair.checked_in_at).getHours() * 60 + new Date(activeChair.checked_in_at).getMinutes()
          : timeToMinutes(activeChair.time);
        const estEnd = chairStart + Math.max(15, Number(activeChair.duration_minutes) || 25);
        minStartMin = Math.max(minStartMin, estEnd);
      } else {
        const now = new Date();
        minStartMin = Math.max(minStartMin, now.getHours() * 60 + now.getMinutes() + 10);
      }
      const nextTime = findNextQueueSlot(
        appointment.shop_id,
        appointment.barber_id,
        appointment.date,
        minStartMin,
      );
      const fromTime = appointment.bumped_from_time || appointment.time;
      db.prepare(
        "UPDATE appointments SET time=?, bumped_from_time=?, hold_until=NULL, hold_minutes=0 WHERE id=?",
      ).run(nextTime, fromTime, id);
      pushNotification(appointment.customer_id, {
        title: "Slot shifted behind active chair ↪",
        body: `Running a bit behind? ${shop?.name || "Your salon"} kept your booking and shifted you from ${fromTime} to ${nextTime}.`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, time: nextTime, bumpedFromTime: fromTime },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "recover-late") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the booked customer can request late arrival recovery.");
      if (!(appointment.status === "cancelled" && appointment.no_show))
        throw new HttpError(400, "Late recovery applies only to missed No-Show appointments.");
      const body = await readJson(req);
      const token = String(body.token || "").trim();
      const deskCode = String(body.deskCode || "").trim();
      const validToken = shop && token && token === shopQrToken(shop);
      const validCode = shop && deskCode && deskCode === dailyShopDeskCode(shop);
      if (!validToken && !validCode) {
        throw new HttpError(400, "Scan the Shop QR or enter today's counter code to request recovery.");
      }
      db.prepare(
        "UPDATE appointments SET late_recovery_status='requested', arrived_at=?, arrival_method=? WHERE id=?",
      ).run(nowIso(), validToken ? "qr" : "desk_code", id);
      pushNotification(appointment.barber_id, {
        title: "Missed-slot customer just arrived!",
        body: `${user.name} (originally ${appointment.time}) arrived late and requested the next open chair.`,
        kind: "arrival",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, lateRecoveryStatus: "requested" },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "tip") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the booked customer can tip the barber.");
      if (appointment.status !== "completed")
        throw new HttpError(400, "You can tip once your session is completed.");
      const body = await readJson(req);
      const amount = Math.round(Number(body.amount) || 0);
      if (!Number.isInteger(amount) || amount < 10 || amount > 2000) {
        throw new HttpError(400, "Tip must be between ₹10 and ₹2,000.");
      }
      db.prepare("UPDATE appointments SET tip_amount = COALESCE(tip_amount, 0) + ? WHERE id=?").run(
        amount,
        id,
      );
      pushNotification(appointment.barber_id, {
        title: `You received a ₹${amount} tip! ★`,
        body: `${user.name} added a ₹${amount} digital tip for your session at ${shop?.name || "the salon"}.`,
        kind: "loyalty",
        bookingId: id,
      });
      emitEvent([appointment.customer_id, appointment.barber_id, shop?.owner_id], "booking.updated", {
        id,
        tipAdded: amount,
      });
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "accept-recovery") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the barber or shop owner can approve queue recovery.");
      if (!(appointment.status === "cancelled" && appointment.no_show))
        throw new HttpError(400, "Only missed No-Show bookings can be re-queued.");
      const today = localTodayIso();
      const activeChair = db
        .prepare(
          "SELECT time, duration_minutes, checked_in_at FROM appointments WHERE shop_id=? AND barber_id=? AND date=? AND status='in_progress' LIMIT 1",
        )
        .get(appointment.shop_id, appointment.barber_id, today);
      const now = new Date();
      let minStart = now.getHours() * 60 + now.getMinutes() + 5;
      if (activeChair) {
        const startMin = activeChair.checked_in_at
          ? new Date(activeChair.checked_in_at).getHours() * 60 + new Date(activeChair.checked_in_at).getMinutes()
          : timeToMinutes(activeChair.time);
        minStart = Math.max(minStart, startMin + Math.max(15, Number(activeChair.duration_minutes) || 25));
      }
      const nextTime = findNextQueueSlot(appointment.shop_id, appointment.barber_id, today, minStart);
      db.prepare(
        "UPDATE appointments SET status='confirmed', no_show=0, date=?, time=?, bumped_from_time=?, late_recovery_status='recovered', arrived_at=COALESCE(arrived_at, ?) WHERE id=?",
      ).run(today, nextTime, appointment.time, nowIso(), id);
      pushNotification(appointment.customer_id, {
        title: "Next chair reserved ✓",
        body: `${shop?.name || "The salon"} moved you right after the active chair at ${nextTime}!`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "confirmed", time: nextTime, lateRecoveryStatus: "recovered" },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "checkin") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the assigned barber or shop owner can check in.");
      if (appointment.status !== "confirmed")
        throw new HttpError(400, "Only confirmed appointments can be checked in.");
      const body = await readJson(req);
      const code = String(body.code || "").trim();
      const arrivalVerified = Boolean(appointment.arrived_at);
      if (
        !arrivalVerified &&
        appointment.checkin_code &&
        code !== appointment.checkin_code &&
        !(isBookingOwner && body.force === true)
      ) {
        throw new HttpError(400, "Enter the customer's 4-digit PIN (or ask them to scan Shop QR first).");
      }
      const checkedInAt = nowIso();
      db.prepare(
        "UPDATE appointments SET status='in_progress', checked_in_at=? WHERE id=?",
      ).run(checkedInAt, id);
      pushNotification(appointment.customer_id, {
        title: "You're in the chair!",
        body: `Check-in verified at ${shop?.name || "the salon"}. Your session is now underway.`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "in_progress" },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "quote") {
      if (!isBookingBarber && !isBookingOwner)
        throw new HttpError(403, "Only the assigned barber or shop owner can quote a custom cut.");
      if (!appointment.is_custom_cut)
        throw new HttpError(400, "Price quoting only applies to custom-cut bookings.");
      if (appointment.status !== "pending")
        throw new HttpError(400, "Cannot update custom price after booking confirmation or cancellation.");
      const body = await readJson(req);
      const customPrice = Math.round(Number(body.customPrice));
      if (!Number.isFinite(customPrice) || customPrice < 1 || customPrice > 50000) {
        throw new HttpError(400, "Enter a valid custom cut price between ₹1 and ₹50,000.");
      }
      const durationMinutes = body.durationMinutes !== undefined && body.durationMinutes !== ""
        ? Math.max(15, Math.min(240, Math.round(Number(body.durationMinutes) || Number(appointment.duration_minutes) || 30)))
        : (Number(appointment.duration_minutes) || 30);
      const customQuoteNote = optionalText(body.customQuoteNote, "Quote note", 240);
      db.prepare(
        "UPDATE appointments SET subtotal=?, discount_amount=0, price=?, duration_minutes=?, custom_price_status='quoted_pending_customer', custom_quote_note=? WHERE id=?",
      ).run(customPrice, customPrice, durationMinutes, customQuoteNote, id);
      pushNotification(appointment.customer_id, {
        title: `Custom Cut Quote: ₹${customPrice}`,
        body: `${shop?.name || "Your salon"} quoted ₹${customPrice} (${durationMinutes} min)${customQuoteNote ? ` — "${customQuoteNote}"` : ""}. Open My Bookings to accept or decline.`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "pending", customPriceStatus: "quoted_pending_customer", price: customPrice },
      );
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "accept-quote") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the booking customer can accept this quote.");
      if (!appointment.is_custom_cut || appointment.status !== "pending" || appointment.custom_price_status !== "quoted_pending_customer") {
        throw new HttpError(400, "No pending custom price quote to accept for this visit.");
      }
      const body = await readJson(req);
      const paymentMethod = ["at_salon", "upi_intent"].includes(body.paymentMethod) ? body.paymentMethod : "at_salon";
      if (paymentMethod === "at_salon") {
        const ownerBilling = computeOwnerBilling(shop?.owner_id);
        if (ownerBilling?.payAtSalonPaused) {
          throw new HttpError(400, "Pay at salon is paused for this studio. Choose online UPI option.");
        }
      }
      db.prepare(
        "UPDATE appointments SET status='confirmed', custom_price_status='accepted', payment_method=? WHERE id=?",
      ).run(paymentMethod, id);
      pushNotification(appointment.barber_id, {
        title: `Custom Price Accepted (₹${appointment.price}) ✓`,
        body: `${user.name} accepted your ₹${appointment.price} quote for ${appointment.date} at ${appointment.time}. Slot confirmed!`,
        kind: "status",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "confirmed", customPriceStatus: "accepted" },
      );
      await sendBookingStatusEmail(id, "quote_accepted");
      return sendJson(res, 200, bootstrap(user));
    }

    if (req.method === "POST" && action === "reschedule") {
      if (!isBookingCustomer)
        throw new HttpError(403, "Only the customer can reschedule this booking.");
      if (!["pending", "confirmed"].includes(appointment.status))
        throw new HttpError(400, "Only upcoming appointments can be rescheduled.");
      const body = await readJson(req);
      const newDate = requireText(String(body.date || ""), "Date", 10);
      const newTime = requireText(String(body.time || ""), "Time", 5);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(newDate) ||
        newDate < new Date().toISOString().slice(0, 10) ||
        !isValidTimeSlot(newTime)
      ) {
        throw new HttpError(400, "Choose a valid upcoming date and time.");
      }
      const barberRow = sqlUser.get(appointment.barber_id);
      const freeSlots = computeAvailableSlots(
        shop,
        barberRow,
        newDate,
        Number(appointment.duration_minutes) || 30,
      );
      if (!freeSlots.includes(newTime)) {
        throw new HttpError(409, "That new slot is unavailable for this barber.");
      }
      db.prepare(
        "UPDATE appointments SET date=?, time=?, status='pending' WHERE id=?",
      ).run(newDate, newTime, id);
      pushNotification(appointment.barber_id, {
        title: "Appointment rescheduled",
        body: `${user.name} moved their visit to ${newDate} at ${newTime}.`,
        kind: "booking",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, date: newDate, time: newTime, status: "pending" },
      );
      await sendBookingStatusEmail(id, "rescheduled");
      return sendJson(res, 200, bootstrap(user));
    }
  }

  const bookingMatch = url.pathname.match(/^\/api\/bookings\/([^/]+)$/);
  if (req.method === "PATCH" && bookingMatch) {
    requireRole(user, ["customer", "barber", "owner"]);
    const id = decodeURIComponent(bookingMatch[1]);
    const body = await readJson(req);
    const appointment = db
      .prepare("SELECT * FROM appointments WHERE id=?")
      .get(id);
    if (!appointment) throw new HttpError(404, "Appointment not found.");
    const shop = db
      .prepare("SELECT * FROM shops WHERE id=?")
      .get(appointment.shop_id);
    if (user.role === "customer") {
      if (
        appointment.customer_id !== user.id ||
        body.status !== "cancelled" ||
        ["cancelled", "completed", "in_progress"].includes(appointment.status)
      )
        throw new HttpError(403, "You cannot make that appointment change.");
      db.prepare(
        "UPDATE appointments SET status='cancelled', custom_price_status=CASE WHEN is_custom_cut=1 AND custom_price_status IN ('awaiting_quote','quoted_pending_customer') THEN 'declined' ELSE custom_price_status END WHERE id=?",
      ).run(id);
      pushNotification(appointment.barber_id, {
        title: "Booking cancelled",
        body: `${user.name} cancelled their ${appointment.date} (${appointment.time}) appointment.`,
        kind: "booking",
        bookingId: id,
      });
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: "cancelled" },
      );
      await sendBookingStatusEmail(id, "cancelled_by_customer");
    } else {
      if (user.role === "barber" && appointment.barber_id !== user.id)
        throw new HttpError(403, "This appointment belongs to another barber.");
      if (user.role === "owner" && shop?.owner_id !== user.id)
        throw new HttpError(403, "This appointment belongs to another shop.");
      if (appointment.is_custom_cut && appointment.status === "pending" && body.status === "confirmed") {
        throw new HttpError(400, "Set and send a custom cut price quote first so the customer can confirm.");
      }
      const allowed =
        (appointment.status === "pending" &&
          ["confirmed", "cancelled"].includes(body.status)) ||
        (appointment.status === "quote_sent" && body.status === "cancelled") ||
        (appointment.status === "confirmed" &&
          ["in_progress", "completed", "cancelled"].includes(body.status)) ||
        (appointment.status === "in_progress" && body.status === "completed");
      if (body.status === "confirmed" && allowed) {
        db.prepare("UPDATE appointments SET status='confirmed' WHERE id=?").run(
          id,
        );
        pushNotification(appointment.customer_id, {
          title: "Appointment confirmed!",
          body: `${shop?.name || "Your salon"} confirmed ${appointment.date} at ${appointment.time}. Check-in PIN: ${appointment.checkin_code || "—"}.`,
          kind: "status",
          bookingId: id,
        });
      } else if (body.status === "in_progress" && allowed) {
        db.prepare(
          "UPDATE appointments SET status='in_progress', checked_in_at=? WHERE id=?",
        ).run(nowIso(), id);
        pushNotification(appointment.customer_id, {
          title: "Session started",
          body: `You're checked in at ${shop?.name || "the salon"}.`,
          kind: "status",
          bookingId: id,
        });
      } else if (body.status === "cancelled" && allowed) {
        db.prepare("UPDATE appointments SET status='cancelled' WHERE id=?").run(
          id,
        );
        pushNotification(appointment.customer_id, {
          title: "Appointment declined",
          body: `${shop?.name || "The salon"} could not accommodate ${appointment.date} at ${appointment.time}.`,
          kind: "status",
          bookingId: id,
        });
      } else if (body.status === "completed" && allowed) {
        const completedAt = nowIso();
        let actualMinutes = 0;
        if (appointment.checked_in_at) {
          const rawMins = Math.round(
            (Date.parse(completedAt) - Date.parse(appointment.checked_in_at)) / 60000,
          );
          if (rawMins >= 3 && rawMins <= 240) actualMinutes = rawMins;
        }
        db.prepare(
          "UPDATE appointments SET status='completed', completed_at=?, actual_minutes=?, style_note=COALESCE(NULLIF(?, ''), style_note) WHERE id=?",
        ).run(completedAt, actualMinutes, optionalText(body.styleNote, "Style note", 240), id);
        const updatedAppt = db.prepare("SELECT * FROM appointments WHERE id=?").get(id);
        recordCompletionEffects(updatedAppt, shop);
        if (body.styleNote && updatedAppt && !updatedAppt.is_walkin) {
          const cleanNote = optionalText(body.styleNote, "Style note", 240);
          const cust = sqlUser.get(updatedAppt.customer_id);
          if (cust && cleanNote) {
            const prof = JSON.parse(cust.profile_json || "{}");
            const styleNotes = { ...(prof.styleNotes || {}), [updatedAppt.barber_id]: { note: cleanNote, date: updatedAppt.date } };
            db.prepare("UPDATE users SET profile_json=? WHERE id=?").run(JSON.stringify({ ...prof, styleNotes }), cust.id);
          }
        }
        pushNotification(appointment.customer_id, {
          title: "Visit completed — rate your cut!",
          body: `How was your visit at ${shop?.name || "the salon"}? Share a verified review.`,
          kind: "review",
          bookingId: id,
        });
      } else if (body.styleNote !== undefined && ["in_progress", "completed"].includes(appointment.status)) {
        const cleanNote = optionalText(body.styleNote, "Style note", 240);
        db.prepare("UPDATE appointments SET style_note=? WHERE id=?").run(cleanNote, id);
        if (!appointment.is_walkin && cleanNote) {
          const cust = sqlUser.get(appointment.customer_id);
          if (cust) {
            const prof = JSON.parse(cust.profile_json || "{}");
            const styleNotes = { ...(prof.styleNotes || {}), [appointment.barber_id]: { note: cleanNote, date: appointment.date } };
            db.prepare("UPDATE users SET profile_json=? WHERE id=?").run(JSON.stringify({ ...prof, styleNotes }), cust.id);
          }
        }
      } else if (
        body.paymentStatus === "paid" &&
        appointment.status === "completed" &&
        appointment.payment_status === "unpaid"
      ) {
        db.prepare(
          "UPDATE appointments SET payment_status='recorded' WHERE id=?",
        ).run(id);
      } else {
        throw new HttpError(403, "That appointment change is not allowed.");
      }
      emitEvent(
        [appointment.customer_id, appointment.barber_id, shop?.owner_id],
        "booking.updated",
        { id, status: body.status || appointment.status },
      );
      if (["confirmed", "completed", "cancelled"].includes(body.status)) {
        await sendBookingStatusEmail(
          id,
          body.status === "cancelled" ? "cancelled_by_shop" : body.status,
        );
      }
    }
    return sendJson(res, 200, bootstrap(sqlUser.get(user.id)));
  }

  if (req.method === "POST" && url.pathname === "/api/reviews") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const appointmentId = requireText(body.appointmentId, "Appointment ID", 100);
    const appointment = db
      .prepare("SELECT * FROM appointments WHERE id=? AND customer_id=?")
      .get(appointmentId, user.id);
    if (!appointment) throw new HttpError(404, "Appointment not found.");
    if (appointment.status !== "completed")
      throw new HttpError(400, "Only completed visits can be reviewed.");
    const rating = Math.round(Number(body.rating));
    const hygieneRating = Math.round(Number(body.hygieneRating || rating));
    const punctualityRating = Math.round(Number(body.punctualityRating || rating));
    if (
      ![rating, hygieneRating, punctualityRating].every(
        (n) => Number.isInteger(n) && n >= 1 && n <= 5,
      )
    )
      throw new HttpError(400, "Ratings must be between 1 and 5.");
    const comment = optionalText(body.comment, "Review comment", 400);
    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t) => optionalText(String(t), "Review tag", 40))
          .filter(Boolean)
          .slice(0, 6)
      : [];
    const existing = db
      .prepare("SELECT id FROM reviews WHERE appointment_id=?")
      .get(appointmentId);
    if (existing)
      throw new HttpError(409, "You already reviewed this appointment.");
    const reviewId = randomId("rev");
    db.prepare(
      `
      INSERT INTO reviews (id,shop_id,barber_id,customer_id,appointment_id,rating,hygiene_rating,punctuality_rating,comment,tags_json,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `,
    ).run(
      reviewId,
      appointment.shop_id,
      appointment.barber_id,
      user.id,
      appointmentId,
      rating,
      hygieneRating,
      punctualityRating,
      comment,
      JSON.stringify(tags),
      nowIso(),
    );
    const shop = db
      .prepare("SELECT owner_id, name FROM shops WHERE id=?")
      .get(appointment.shop_id);
    pushNotification(shop?.owner_id, {
      title: `New ${rating}★ review at ${shop?.name || "your shop"}`,
      body: comment || `${user.name} left a verified ${rating}-star rating.`,
      kind: "review",
      bookingId: appointmentId,
    });
    emitEvent([user.id, appointment.barber_id, shop?.owner_id], "review.created", {
      reviewId,
      shopId: appointment.shop_id,
    });
    return sendJson(res, 201, bootstrap(user));
  }
  if (req.method === "POST" && url.pathname === "/api/memberships") {
    requireRole(user, ["customer"]);
    const body = await readJson(req);
    const shop = db
      .prepare("SELECT id FROM shops WHERE id=?")
      .get(String(body.shopId || ""));
    if (!shop)
      throw new HttpError(404, "Choose a Fade Masters-registered shop.");
    const existing = db
      .prepare(
        "SELECT id FROM memberships WHERE customer_id=? AND shop_id=? AND status IN ('pending','active')",
      )
      .get(user.id, shop.id);
    if (existing)
      throw new HttpError(
        409,
        "You already have a pending or active membership request at this shop.",
      );
    transaction(() =>
      db
        .prepare(
          "INSERT INTO memberships (id,customer_id,shop_id,status,plan_price,payment_status,requested_at) VALUES (?,?,?,'pending',499,'demo_unpaid',?)",
        )
        .run(randomId("member"), user.id, shop.id, nowIso()),
    );
    return sendJson(res, 201, bootstrap(user));
  }
  if (req.method === "PATCH" && url.pathname.startsWith("/api/memberships/")) {
    requireRole(user, ["owner"]);
    const id = decodeURIComponent(
      url.pathname.slice("/api/memberships/".length),
    );
    const body = await readJson(req);
    const status = String(body.status || "");
    if (!["active", "cancelled"].includes(status))
      throw new HttpError(400, "Choose approve or decline.");
    const existingMem = db
      .prepare(
        `
      SELECT m.customer_id, s.name AS shop_name FROM memberships m
      JOIN shops s ON s.id=m.shop_id
      WHERE m.id=? AND m.status='pending' AND s.owner_id=?
    `,
      )
      .get(id, user.id);
    if (!existingMem)
      throw new HttpError(404, "Membership request not found in your shops.");
    db.prepare("UPDATE memberships SET status=? WHERE id=?").run(status, id);
    pushNotification(existingMem.customer_id, {
      title:
        status === "active"
          ? "Fresh Monthly activated!"
          : "Membership request declined",
      body:
        status === "active"
          ? `Your membership at ${existingMem.shop_name} is now active.`
          : `Your request at ${existingMem.shop_name} was declined.`,
      kind: "membership",
    });
    emitEvent([existingMem.customer_id, user.id], "membership.updated", {
      id,
      status,
    });
    return sendJson(res, 200, bootstrap(user));
  }
  if (req.method === "PUT" && url.pathname === "/api/payroll") {
    requireRole(user, ["owner"]);
    const body = await readJson(req);
    const barberId = requireText(body.barberId, "Barber ID", 100);
    if (
      !db
        .prepare(
          "SELECT id FROM users WHERE id=? AND role='barber' AND owner_id=?",
        )
        .get(barberId, user.id)
    )
      throw new HttpError(404, "Barber not found in your team.");
    const month = new Date().toISOString().slice(0, 7);
    db.prepare(
      "INSERT INTO payroll (barber_id,month,paid) VALUES (?,?,?) ON CONFLICT(barber_id,month) DO UPDATE SET paid=excluded.paid",
    ).run(barberId, month, body.paid ? 1 : 0);
    return sendJson(res, 200, bootstrap(user));
  }

  throw new HttpError(404, "API route not found.");
}

const APP_CSP =
  "default-src 'self'; script-src 'self' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com; frame-src https://api.razorpay.com https://checkout.razorpay.com; font-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

const FAVICON_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111827"/><path d="M20 14v36M44 14v36M20 24h24M20 40h24" stroke="#f9f8f2" stroke-width="4.5" stroke-linecap="round"/><circle cx="20" cy="24" r="4.5" fill="#c59b27"/><circle cx="44" cy="40" r="4.5" fill="#c59b27"/></svg>`,
  "utf8",
);

function publicBaseUrl(req) {
  if (process.env.APP_URL) return String(process.env.APP_URL).replace(/\/+$/, "");
  const proto = isSecureRequest(req) ? "https" : "http";
  const host =
    process.env.TRUST_PROXY === "1" && req.headers["x-forwarded-host"]
      ? String(req.headers["x-forwarded-host"]).split(",")[0].trim()
      : req.headers.host || "localhost:3000";
  return `${proto}://${host}`;
}

function sendStaticBuffer(req, res, { content, contentType, cacheControl, etag, compressible = true, includeCsp = false }) {
  if (etag && req.headers["if-none-match"] === etag) {
    res.writeHead(304, { ETag: etag, "Cache-Control": cacheControl });
    res.end();
    return;
  }
  const acceptsGzip =
    compressible &&
    content.length >= 512 &&
    /\bgzip\b/i.test(String(req.headers["accept-encoding"] || ""));
  let body = content;
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
  };
  if (etag) headers.ETag = etag;
  if (includeCsp) headers["Content-Security-Policy"] = APP_CSP;
  if (acceptsGzip) {
    const cacheKey = `${etag || ""}:${contentType}:${content.length}`;
    let gz = etag ? gzipCache.get(cacheKey) : null;
    if (!gz) {
      gz = zlib.gzipSync(content, { level: 6 });
      if (etag) {
        if (gzipCache.size > 100) gzipCache.clear();
        gzipCache.set(cacheKey, gz);
      }
    }
    body = gz;
    headers["Content-Encoding"] = "gzip";
    headers.Vary = "Accept-Encoding";
  }
  headers["Content-Length"] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

async function serveImageAsset(baseDir, fileName, res, req, cloudSubPath = "") {
  const ext = path.extname(fileName).toLowerCase();
  const mime = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
  }[ext];
  if (!mime) throw new HttpError(404, "File not found.");
  const safeName = path.basename(fileName);
  const filePath = path.join(baseDir, safeName);
  if (!fs.existsSync(filePath) && cloudSubPath) {
    const cloudUrl = cloudBucketObjectUrl(cloudSubPath);
    if (cloudUrl) {
      const buf = await pullCloudObject(cloudUrl);
      if (buf && buf.length) {
        fs.mkdirSync(baseDir, { recursive: true });
        fs.writeFileSync(filePath, buf);
      }
    }
  }
  if (!fs.existsSync(filePath)) throw new HttpError(404, "File not found.");
  const stat = fs.statSync(filePath);
  const content = fs.readFileSync(filePath);
  sendStaticBuffer(req, res, {
    content,
    contentType: mime,
    cacheControl: "public, max-age=604800",
    etag: `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`,
    compressible: false,
  });
}

async function staticFile(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD")
    throw new HttpError(405, "Method not allowed.");

  const requested = url.pathname === "/" ? "/index.html" : url.pathname;

  if (requested === "/favicon.ico") {
    sendStaticBuffer(req, res, {
      content: FAVICON_SVG,
      contentType: "image/svg+xml; charset=utf-8",
      cacheControl: "public, max-age=604800",
      etag: `W/"fav-${FAVICON_SVG.length}"`,
    });
    return;
  }

  if (requested === "/robots.txt") {
    const robots = Buffer.from(
      `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${publicBaseUrl(req)}/sitemap.xml\n`,
      "utf8",
    );
    sendStaticBuffer(req, res, {
      content: robots,
      contentType: "text/plain; charset=utf-8",
      cacheControl: "public, max-age=3600",
    });
    return;
  }

  if (requested === "/sitemap.xml") {
    const base = publicBaseUrl(req).replace(/&/g, "&amp;");
    const xml = Buffer.from(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
      "utf8",
    );
    sendStaticBuffer(req, res, {
      content: xml,
      contentType: "application/xml; charset=utf-8",
      cacheControl: "public, max-age=3600",
    });
    return;
  }

  const uploadMatch = requested.match(/^\/uploads\/([a-zA-Z0-9._-]+)$/);
  if (uploadMatch) {
    await serveImageAsset(UPLOADS_DIR, uploadMatch[1], res, req, `uploads/${uploadMatch[1]}`);
    return;
  }

  const assetImageMatch = requested.match(/^\/assets\/images\/([a-zA-Z0-9._-]+)$/);
  if (assetImageMatch) {
    await serveImageAsset(path.join(ROOT, "assets", "images"), assetImageMatch[1], res, req);
    return;
  }

  // Only allow approved static files
  const allowedFiles = {
    "/index.html": {
      file: "index.html",
      contentType: "text/html; charset=utf-8",
      cacheControl: "no-cache",
      includeCsp: true,
    },
    "/css/style.css": {
      file: "css/style.css",
      contentType: "text/css; charset=utf-8",
      cacheControl: "no-cache",
    },
    "/css/luxury-3d.css": {
      file: "css/luxury-3d.css",
      contentType: "text/css; charset=utf-8",
      cacheControl: "no-cache",
    },
    "/js/app.js": {
      file: "js/app.js",
      contentType: "application/javascript; charset=utf-8",
      cacheControl: "no-cache",
    },
    "/js/luxury-3d.js": {
      file: "js/luxury-3d.js",
      contentType: "application/javascript; charset=utf-8",
      cacheControl: "no-cache",
    },
    "/js/i18n.js": {
      file: "js/i18n.js",
      contentType: "application/javascript; charset=utf-8",
      cacheControl: "no-cache",
    },
    "/manifest.webmanifest": {
      file: "manifest.webmanifest",
      contentType: "application/manifest+json; charset=utf-8",
      cacheControl: "public, max-age=3600",
    },
    "/sw.js": {
      file: "sw.js",
      contentType: "application/javascript; charset=utf-8",
      cacheControl: "no-cache",
    },
  };

  const asset = allowedFiles[requested];
  if (!asset) throw new HttpError(404, "File not found.");

  const file = path.join(ROOT, asset.file);
  const stat = fs.statSync(file);
  const content = fs.readFileSync(file);
  sendStaticBuffer(req, res, {
    content,
    contentType: asset.contentType,
    cacheControl: asset.cacheControl,
    etag: `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`,
    includeCsp: Boolean(asset.includeCsp),
  });
}

function applyBaselineSecurityHeaders(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=(self)");
  if (isSecureRequest(req)) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
}

let backupTimer = null;
let backupInFlight = false;

function getCloudStorageConfig() {
  const backupUrl = String(process.env.CLOUD_BACKUP_URL || "").trim();
  const token = String(process.env.CLOUD_BACKUP_TOKEN || "").trim();
  const method =
    String(process.env.CLOUD_BACKUP_METHOD || "PUT").toUpperCase() === "POST"
      ? "POST"
      : "PUT";
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers.apikey = token;
  }
  return { backupUrl, method, headers };
}

function cloudBucketObjectUrl(subPath) {
  const { backupUrl } = getCloudStorageConfig();
  if (!backupUrl) return "";
  const slashIdx = backupUrl.lastIndexOf("/");
  if (slashIdx <= 8) return "";
  return `${backupUrl.slice(0, slashIdx)}/${String(subPath).replace(/^\/+/, "")}`;
}

async function pushCloudObject(targetUrl, buf, contentType = "application/octet-stream") {
  if (!targetUrl) return false;
  try {
    const { method, headers } = getCloudStorageConfig();
    const res = await fetch(targetUrl, {
      method,
      headers: {
        ...headers,
        "Content-Type": contentType,
        "x-upsert": "true",
      },
      body: buf,
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.warn(`[cloud-sync] Object upload failed (HTTP ${res.status})`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`[cloud-sync] Object upload failed: ${err.message}`);
    return false;
  }
}

async function pullCloudObject(targetUrl) {
  if (!targetUrl) return null;
  try {
    const { headers } = getCloudStorageConfig();
    const res = await fetch(targetUrl, {
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 0 ? buf : null;
  } catch {
    return null;
  }
}

async function pushCloudBackup() {
  const { backupUrl } = getCloudStorageConfig();
  if (!backupUrl || backupInFlight) return false;
  backupInFlight = true;
  const bakPath = `${DB_PATH}.bak`;
  try {
    try {
      if (fs.existsSync(bakPath)) fs.unlinkSync(bakPath);
    } catch {}
    db.exec(`VACUUM INTO '${bakPath.replace(/'/g, "''")}'`);
    const buf = fs.readFileSync(bakPath);
    return await pushCloudObject(backupUrl, buf, "application/octet-stream");
  } catch (err) {
    console.warn(`[cloud-sync] Backup upload failed: ${err.message}`);
    return false;
  } finally {
    try {
      if (fs.existsSync(bakPath)) fs.unlinkSync(bakPath);
    } catch {}
    backupInFlight = false;
  }
}

function scheduleCloudBackup(immediate = false) {
  if (!String(process.env.CLOUD_BACKUP_URL || "").trim()) return;
  clearTimeout(backupTimer);
  if (immediate) {
    pushCloudBackup().catch(() => {});
    return;
  }
  backupTimer = setTimeout(() => {
    pushCloudBackup().catch(() => {});
  }, 3000);
  if (typeof backupTimer.unref === "function") backupTimer.unref();
}

function createServer() {
  const server = http.createServer(async (req, res) => {
    try {
      applyBaselineSecurityHeaders(req, res);
      const hostHeader =
        process.env.TRUST_PROXY === "1" && req.headers["x-forwarded-host"]
          ? String(req.headers["x-forwarded-host"]).split(",")[0].trim()
          : req.headers.host || "localhost";
      const url = new URL(req.url, `http://${hostHeader}`);
      if (url.pathname.startsWith("/api/")) {
        await apiRoute(req, res, url);
        if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && res.statusCode < 400) {
          const isCritical =
            url.pathname === "/api/auth/signup" ||
            url.pathname === "/api/auth/reset-password" ||
            url.pathname === "/api/auth/change-password" ||
            url.pathname === "/api/shops" ||
            url.pathname.includes("/barbers") ||
            url.pathname === "/api/bookings" ||
            url.pathname === "/api/payments/razorpay/verify";
          scheduleCloudBackup(isCritical);
        }
      } else {
        await staticFile(req, res, url);
      }
    } catch (error) {
      if (res.headersSent) return res.destroy();
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      sendJson(res, status, {
        error:
          status === 500
            ? "The server could not complete this request."
            : error.message,
      });
    }
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 35000;
  server.keepAliveTimeout = 65000;
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host =
    process.env.HOST ||
    (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
  const server = createServer();
  server.listen(port, host, () =>
    console.log(`Fade Masters listening at http://${host}:${port} (${process.env.NODE_ENV || "development"})`),
  );
  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    clearTimeout(backupTimer);
    console.log(`Received ${signal}, shutting down cleanly...`);
    for (const clients of sseClients.values()) {
      for (const clientRes of clients) {
        try {
          clientRes.end();
        } catch {}
      }
    }
    sseClients.clear();
    server.close(async () => {
      try {
        await pushCloudBackup();
        db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
        db.close();
      } catch {}
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = { createServer, db, DB_PATH, setMailTransport, setGeoFetcher, pushCloudBackup, clearRateLimits: () => apiRateLimits.clear() };
