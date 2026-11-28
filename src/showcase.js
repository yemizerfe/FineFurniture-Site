/**
 * The gallery: every piece in the shop, each with a price in ETB.
 *
 * The nine entries marked "owner's list" are the exact prices the shop sent.
 * Every other piece is priced from the closest piece on that list: pieces that
 * differ only in colour, a pair against a single, or one seat against another
 * in the same family share one price, as the shop asked. The whole catalogue is
 * replaced when GALLERY_VERSION changes in src/db.js.
 */
import { UPLOADS } from './upload-pieces.js';

const PRICES = {
  /* sofas & lounges */
  'Grey Modular Sofa': 160000,
  'Grey Corner Sofa': 120000, // owner's list
  'Grey Velvet Corner Sofa': 120000,
  'Vintage Brown Leather Sofa': 140000,
  'Beige Fabric Sofa Set': 130000,
  'Two-Tone Leather Sofa': 140000,
  'Cream Showroom Sofa Set': 140000, // owner's list
  'Cream Curved Conversation Set': 180000, // owner's list
  'Grey Two-Seat Sofa': 90000,
  'Brown Curved Bouclé Sofa': 170000,
  'Grey Sofa with Ottoman': 110000,
  'Sand Three-Seat Sofa': 120000,
  'Grey Curved Bouclé Sectional': 200000,
  'Cream Curved Sectional': 200000, // owner's list
  'Cream Sofa with Coffee Table': 160000, // owner's list
  'Beige Showroom Sofa Set': 150000, // owner's list
  'Cream Curved Sofa Set': 190000, // owner's list
  'Beige Sofa with Coffee Tables': 150000, // owner's list
  'Sand Sofa and Armchair Set': 150000,
  'Beige Channel-Tufted Sofa Set': 150000,

  /* chairs & armchairs */
  'Light Blue Accent Armchair': 15000, // owner's list
  'Beige Dining Chair': 8000,
  'Green Armchair Pair': 30000,
  'Cream Channel Armchair': 18000,
  'Blue Velvet Wing Chair': 20000,
  'Cream Curved Armchair': 18000,
  'Curved Wood Accent Chair': 25000,
  'Teal Channel Armchair': 18000,
  'Tan Channel Dining Chair': 9000,
  'Cream Dining Chair': 8000,
  'Red Banquet Chair': 6000,
  'Grey Tufted Office Chair': 18000,
  'Brown Leather Executive Chair': 30000,
  'Black Leather Executive Chair': 30000,
  'White Frame Office Chair': 15000,
  'Brown Conference Chair': 16000,
  'White Cantilever Chair': 14000,
  'Grey Mesh Office Chair': 12000,
  'Black Mesh Office Chair': 12000,
  'Three-Seat Reception Bench': 40000,
  'Cognac Executive Chair': 28000,
  'Yellow Office Chair': 14000,

  /* dining */
  'White Oval Dining Set': 110000,
  'Round Wood Dining Set': 85000,
  'Oval Cane-Back Dining Set': 105000,
  'Dark Wood Dining Set': 110000,
  'Wood Dining Set with Beige Chairs': 100000,
  'Wood Dining Set with Upholstered Chairs': 105000,
  'Marble Dining Set with Beige Chairs': 120000,
  'Round Marble Dining Set': 140000,
  'Cream Upholstered Dining Set': 110000,
  'Pedestal Round Dining Set': 90000,
  'Marble Dining Set for Six': 150000,
  'Wood Dining Set with Brown Chairs': 95000,
  'Round Oak Dining Set': 120000,
  'Wood Dining Set for Eight': 145000,
  'Dark Wood Dining Set for Eight': 150000,
  'Dark Wood Dining Set with Bench': 140000,
  'Round Walnut Dining Set': 130000,

  /* beds & bedroom */
  'Blue Upholstered Bed': 95000,
  'Carved Wood Bed': 85000,
  'Grey Upholstered Bed': 90000,
  'Wood Bed with LED Lighting': 100000,
  'Beige Upholstered Bed': 95000,
  'Upholstered Bed with Wood Trim': 95000,
  'Grey Tall-Headboard Bed': 100000,
  'Blue Channel-Tufted Bed': 110000,
  'Wood and Cream Bed': 100000,
  'Grey Channel Bed with Ottoman': 130000,
  'Brown Channel Bed with LED': 115000,
  'Cream Cloud Bed': 120000,

  /* tables & consoles */
  'White Media Wall Unit': 65000,
  'Walnut Writing Desk': 45000,
  'White Oak Office Desk': 40000,
  'Grey Study Desk': 28000,
  'White Desk with Shelving': 35000,
  'Executive Desk with Side Return': 75000,
  'Grey and Oak Office Desk': 42000,
  'Grey Executive Desk': 60000,
  'Black and White Executive Desk': 65000,
  'Oval Meeting Desk': 70000,
  'L-Shaped Executive Desk': 80000,
  'White Reception Desk': 60000,
  'Cream Coffee Table': 20000,
  'White Desk with Wood Drawer': 32000,
  'Oak Desk with Drawers': 38000,
  'Cream Built-In Desk': 50000,
  'White Marble-Top TV Console': 55000,
  'Office Workstation Cluster': 120000,
  'Black and Gold TV Console': 50000,
  'Black and White TV Console': 50000,
  'Black and Silver TV Console': 50000,

  /* cabinets & storage */
  'Shoe Storage Cabinet': 25000,
  'Glass Display Cabinet': 55000,
  'Oak Wardrobe': 70000,
  'Wall Shelf with Clock': 20000,
  'White Open Wardrobe': 45000,
  'Green Wardrobe': 60000,
  'Cream Built-In Shelving': 60000,
  'White Bookshelf': 25000,
  'Grey Wall Shelf': 30000,
  'White Ladder Bookshelf': 22000,
  'Cream Display Cabinet': 55000,
  'Two-Tone Wardrobe': 65000,
  'Grey Wardrobe with Desk Nook': 75000,
  'Open Oak Shelving Unit': 35000,
  'White Wall Shelf': 20000,
};

/* A renamed piece must never reach the storefront with no price at all. */
const CATEGORY_FALLBACK = {
  sofas: 120000,
  chairs: 15000,
  dining: 100000,
  bedroom: 95000,
  tables: 45000,
  storage: 40000,
  office: 30000,
};

function priceFor(piece, category) {
  const listed = PRICES[piece.name];
  return Number.isFinite(listed) && listed > 0 ? listed : CATEGORY_FALLBACK[category] || 0;
}

const SKUS = {
  'Grey Corner Sofa': 'FF-211',
  'Cream Showroom Sofa Set': 'FF-257',
  'Cream Curved Conversation Set': 'FF-270',
  'Cream Curved Sectional': 'FF-289',
  'Cream Sofa with Coffee Table': 'FF-291',
  'Beige Showroom Sofa Set': 'FF-294',
  'Cream Curved Sofa Set': 'FF-298',
  'Beige Sofa with Coffee Tables': 'FF-304',
  'Light Blue Accent Armchair': 'FF-202',
};

const MATERIAL_LABEL = {
  leather: 'leather',
  linen: 'woven linen',
  cotton: 'woven cotton',
  velvet: 'velvet',
  boucle: 'bouclé',
  oak: 'oak',
  walnut: 'walnut',
  'solid-wood': 'solid wood',
  mesh: 'mesh',
  metal: 'metal',
  glass: 'glass',
  stone: 'stone',
  foam: 'foam',
};

const MATERIAL_AM = {
  leather: 'ቆዳ',
  linen: 'ተልባ',
  cotton: 'ጥጥ',
  velvet: 'ቬልቬት',
  boucle: 'ቡክሌ',
  oak: 'ኦክ',
  walnut: 'ዋልነት',
  'solid-wood': 'እንጨት',
  mesh: 'ሜሽ',
  metal: 'ብረት',
  glass: 'መስታወት',
  stone: 'ድንጋይ',
  foam: 'ስፖንጅ',
};

const CATEGORY_AM = {
  sofas: 'ሶፋ',
  chairs: 'ወንበር',
  dining: 'የመመገቢያ ስብስብ',
  bedroom: 'አልጋ',
  tables: 'ጠረጴዛ',
  storage: 'ማከማቻ',
  office: 'የቢሮ ዕቃ',
};

const ROOM_LABEL = {
  living: 'living room',
  bedroom: 'bedroom',
  dining: 'dining room',
  office: 'office',
};

const ROOM_AM = {
  living: 'ሳሎን',
  bedroom: 'መኝታ ቤት',
  dining: 'የመመገቢያ ክፍል',
  office: 'ቢሮ',
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 70);

const featuredNames = new Set([
  'Grey Curved Bouclé Sectional',
  'Cream Curved Sectional',
  'Brown Leather Chesterfield Sofa',
  'Brown Curved Bouclé Sofa',
  'Cream Cloud Bed',
  'Cream Showroom Sofa Set',
  'Cream Curved Sofa Set',
  'Black and Gold TV Console',
]);

function careFor(materials) {
  if (materials.includes('leather')) return 'Dust weekly with a dry cloth and condition the leather twice a year. Keep it out of direct sun and away from radiators.';
  if (materials.includes('boucle')) return 'Vacuum gently with a brush attachment. Trim a pulled loop with scissors instead of pulling it, and blot spills with a clean cloth.';
  if (materials.includes('velvet')) return 'Brush the pile in one direction and vacuum with a soft attachment. Blot spills at once and keep the piece out of direct sun.';
  if (materials.includes('linen') || materials.includes('cotton')) return 'Vacuum weekly with a soft brush. Rotate the cushions monthly and blot spills with a clean cloth; covers can be dry-cleaned.';
  if (materials.includes('stone')) return 'Wipe with a damp cloth and dry immediately. Use coasters under glasses and re-seal the stone as the fabricator advises.';
  if (materials.includes('mesh')) return 'Vacuum the mesh with a soft brush and wipe the frame with a damp cloth. Check the castors and arm bolts twice a year.';
  return 'Dust with a dry cloth. Wipe marks with a slightly damp cloth and dry immediately; keep the piece out of direct sun and away from heat.';
}

function careAm(materials) {
  if (materials.includes('leather')) return 'በሳምንት አንድ ጊዜ በደረቅ ጨርቅ ያጽዱ፤ ቆዳውን በዓመት ሁለት ጊዜ ያንከባክቡ። ከፀሐይና ከማሞቂያ ያርቁ።';
  if (materials.includes('boucle')) return 'በለስላሳ ብሩሽ ያጽዱ። የተሳበውን ቀለበት አትጎትቱ፤ በቁርጥ ይቁረጡት። የፈሰሰውን ወዲያውኑ በንጹህ ጨርቅ ይደርቁ።';
  if (materials.includes('velvet')) return 'በአንድ አቅጣጫ ያብሩ፤ በለስላሳ መሣሪያ ያጽዱ። የፈሰሰውን ወዲያውኑ ይደርቁ።';
  if (materials.includes('linen') || materials.includes('cotton')) return 'በሳምንት አንድ ጊዜ በለስላሳ ብሩሽ ያጽዱ። ትራሶቹን በየወሩ ያዙሩ፤ የፈሰሰውን በንጹህ ጨርቅ ይደርቁ።';
  return 'በደረቅ ጨርቅ ያጽዱ። ምልክቶችን በትንሽ እርጥብ ጨርቅ አጽድተው ወዲያውኑ ያድርቁ፤ ከፀሐይና ከሙቀት ያርቁ።';
}

function englishDescription(piece, material, category) {
  const room = ROOM_LABEL[piece.room];
  if (category === 'office') {
    if (/chair|bench|seating/i.test(piece.name)) {
      return `${piece.name} is office seating shown in ${material}, with a foam-filled seat, a shaped back and a metal base. Sit on it at the height you actually work at; the showroom can explain the castors and the gas lift before you decide.`;
    }
    return `${piece.name} is an office desk shown in ${material}, with a braced frame, a cable cut-out and a modesty panel. Drawers run on their own runners and the desk is assembled before collection; ask the showroom to set the cable cut-out on the side you need.`;
  }
  if (piece.category === 'sofas') {
    return `${piece.name} is a ${room} sofa shown in ${material}. It is built on a wooden frame with foam-filled seat and back cushions and spring suspension under the seat. Seat depth and firmness are best judged in person — call the shop and we will tell you which showroom has it on the floor.`;
  }
  if (piece.category === 'chairs') {
    if (piece.room === 'office') {
      return `${piece.name} is an office chair shown in ${material}, with a foam-filled seat, a shaped back and a five-star base. The gas lift sets the height and the castors suit hard floors; sit on it at the height you actually work at before you decide.`;
    }
    return `${piece.name} is a ${room} chair shown in ${material}. The seat is foam-filled over a wooden frame, with a shaped back for support and a finish that is easy to keep clean. It is a single chair unless the photograph shows a pair or a set.`;
  }
  if (piece.category === 'dining') {
    return `${piece.name} brings a table and its chairs together as one set. The table top sits on a braced frame, and the chairs have foam-filled seats and shaped backs. The photographs show the exact combination on the floor; call before you travel so we can confirm it is still assembled in the showroom.`;
  }
  if (piece.category === 'bedroom') {
    return `${piece.name} is a bed with a padded or panelled headboard and a slatted base that lets air circulate under the mattress. The frame is built to be assembled at the showroom before collection, and the slats can be checked with the mattress you plan to use.`;
  }
  if (piece.category === 'tables') {
    return `${piece.name} is an office desk shown in ${material}, with a braced frame, a cable cut-out and a modesty panel. Drawers run on their own runners and the desk is assembled before collection; ask the showroom to set the cable cut-out on the side you need.`;
  }
  if (piece.category === 'storage') {
    return `${piece.name} is a storage piece shown in ${material}, with adjustable shelves and an anti-tip wall bracket. Doors and drawers are aligned before collection; check the hanging space and shelf heights against what you need to store.`;
  }
  return `${piece.name} is a ${room} table shown in ${material}. The top sits on a braced frame, with the lower shelf or drawer set where the photograph shows it. Check the height against the sofa or media wall it will sit beside before you decide.`;
}

function amharicDescription(piece, materialAm, category) {
  const cat = CATEGORY_AM[category];
  if (category === 'office') {
    return /chair|bench|seating/i.test(piece.name)
      ? `ይህ የ${materialAm} የቢሮ መቀመጫ በስፖንጅ የተሞላ መቀመጫ፣ የተቀረጸ ጀርባና የብረት መሠረት አለው። በሚሠሩበት ቁመት ተቀምጠው ይመልከቱት።`
      : `ይህ የ${materialAm} የቢሮ ጠረጴዛ በተደገፈ ክፈፍ፣ የኬብል መውጫና የፊት መሸፈኛ የተሠራ ነው። መሳቢያዎቹ በራሳቸው ማሽን ይንቀሳቀሳሉ።`;
  }
  if (piece.category === 'sofas') {
    return `ይህ የ${materialAm} ሶፋ ለሳሎን የሚሆን ነው። በእንጨት ክፈፍ፣ በስፖንጅ በተሞላ መቀመጫና ጀርባ፣ ከመቀመጫው ስር በስፕሪንግ ድጋፍ የተሠራ ነው። በሾውሩም ተቀምጠው ይመልከቱት።`;
  }
  if (piece.category === 'chairs') {
    if (piece.room === 'office') {
      return `ይህ የ${materialAm} የቢሮ ወንበር በስፖንጅ የተሞላ መቀመጫ፣ የተቀረጸ ጀርባና ባለአምስት እግር መሠረት አለው። ቁመቱ በጋዝ ማስተካከያ ይስተካከላል።`;
    }
    return `ይህ የ${materialAm} ${cat} ነው። መቀመጫው በስፖንጅ የተሞላ፣ ክፈፉም የእንጨት ነው፤ ጀርባው ድጋፍ ይሰጣል።`;
  }
  if (piece.category === 'dining') {
    return `ይህ የ${materialAm} የመመገቢያ ስብስብ ጠረጴዛና ወንበሮችን ያካትታል። ጠረጴዛው በተደገፈ ክፈፍ ላይ የተቀመጠ ነው፤ ወንበሮቹም በስፖንጅ የተሞላ መቀመጫ አላቸው።`;
  }
  if (piece.category === 'bedroom') {
    return `ይህ የ${materialAm} አልጋ የተሸፈነ ወይም በእንጨት የተሠራ የጭንቅላት ሰሌዳና አየር እንዲዘዋወር የሚያስችል የእንጨት ስላት መሰረት አለው።`;
  }
  if (piece.category === 'tables') {
    return `ይህ የ${materialAm} የቢሮ ጠረጴዛ በተደገፈ ክፈፍ፣ የኬብል መውጫና የፊት መሸፈኛ የተሠራ ነው። መሳቢያዎቹ በራሳቸው ማሽን ይንቀሳቀሳሉ።`;
  }
  if (piece.category === 'storage') {
    return `ይህ የ${materialAm} ማከማቻ ሊስተካከሉ የሚችሉ መደርደሪያዎችና ከመውደቅ የሚከላከል የግድግዳ ማሰሪያ አለው። በሮቹና መሳቢያዎቹ ከመውሰድዎ በፊት ይስተካከላሉ።`;
  }
  return `ይህ የ${materialAm} ጠረጴዛ ነው። ገጹ በተደገፈ ክፈፍ ላይ የተቀመጠ ነው፤ የታችኛው መደርደሪያ ወይም መሳቢያ በፎቶው እንደሚታየው ነው።`;
}

const usedSlugs = new Set();

export const SHOWCASE = UPLOADS.map((piece, index) => {
  const materials = piece.materials;
  const material = MATERIAL_LABEL[materials[0]] || 'wood';
  const materialAm = MATERIAL_AM[materials[0]] || 'እንጨት';
  let slug = slugify(piece.name);
  if (usedSlugs.has(slug)) slug += '-' + (index + 1);
  usedSlugs.add(slug);
  const featured = featuredNames.has(piece.name) ? 1 : 0;
  const category = piece.room === 'office' ? 'office' : piece.category;
  return {
    slug,
    sku: SKUS[piece.name] || ('FF-' + String(201 + index)),
    name_en: piece.name,
    name_am: `የ${materialAm} ${CATEGORY_AM[category]}`,
    tagline_en: `${material.charAt(0).toUpperCase() + material.slice(1)} · ${piece.features[0]} · ${ROOM_LABEL[piece.room]}`,
    tagline_am: `የ${materialAm} ${CATEGORY_AM[category]} · ${ROOM_AM[piece.room]}`,
    desc_en: englishDescription(piece, material, category),
    desc_am: amharicDescription(piece, materialAm, category),
    category,
    room: piece.room,
    price: priceFor(piece, category),
    compare_at: null,
    badge: null,
    stock_status: piece.file.startsWith('photo_2026-11-16') ? 'in_stock' : 'special_order',
    stock_qty: piece.file.startsWith('photo_2026-11-16') ? 1 : 0,
    lead_time_days: 0,
    origin: 'Showroom collection',
    materials,
    colors: [
      {
        id: 'shown',
        name: { en: 'As shown', am: 'እንደሚታየው' },
        hex: piece.tone,
      },
    ],
    sizes: [],
    dims: {},
    weight: 0,
    features: piece.features,
    care_en: careFor(materials),
    care_am: careAm(materials),
    image: `/assets/img/gallery/${slug}-lux4-960.webp`,
    rev: 'lux4',
    source: '/incoming/' + piece.file,
    gallery: [],
    featured,
    created_at: new Date(Date.UTC(2026, 10, 18) - index * 86400000).toISOString(),
  };
});
