/* ==========================================================================
   SITE CONFIG — edit this file to update content across the whole site.
   Anything in [BRACKETS] is a placeholder you should replace.
   Prices are in AED. Every page reads from this file.
   ========================================================================== */

window.SITE = {
  // ---- Brand & contact ----------------------------------------------------
  brand: "RKW Luxury",
  brandAr: "آر كي دبليو لاكشري",       // shown on the Arabic pages
  tagline: { en: "Roots of Quality", ar: "جذور الجودة" },   // under the logo in the footer and in the structured data
  phone: "+971 52 616 8481",          // shown on the site
  whatsapp: "971526168481",           // digits only, no + or spaces (used for wa.me links)
  email: "info@rkw.ae",
  area: { en: "Business Bay, Dubai", ar: "الخليج التجاري، دبي" },   // shown in the footer and on the contact page
  // Used in the page <head> tags and structured data. If you change these, also update the
  // matching values written in the HTML <head> of each page, sitemap.xml, robots.txt and llms.txt.
  domain: "https://www.rkw.ae",
  street: { en: "Tamani Arts Building, Al Asayel Street", ar: "مبنى تماني آرتس، شارع الأصايل" },
  // Map link and embed on the contact page (search for the address, so no coordinates are needed)
  map: "https://www.google.com/maps/search/?api=1&query=Tamani+Arts+Building%2C+Al+Asayel+Street%2C+Business+Bay%2C+Dubai",
  geo: { lat: 25.1860, lng: 55.2720 },   // APPROXIMATE: Business Bay. Replace with your exact office pin (Google Maps → right-click → copy coordinates)
  hours: { en: "Sat – Thu, 8:00 – 18:00", ar: "السبت – الخميس، ٨:٠٠ – ١٨:٠٠" },
  replyHours: 2,                      // "We reply on WhatsApp within X hours"
  year: new Date().getFullYear(),

  social: {
    instagram: "https://www.instagram.com/rkw.landscaping/",
    tiktok: "https://www.tiktok.com/@rkw.landscaping",
    facebook: "https://www.facebook.com/share/1FR3NgczYq/",
  },

  // ---- Communities (footer "Areas we serve", contact form, structured data) ----
  // href: the page the link opens. d: the small label under the name in "Communities we know".
  communities: [
    { slug: "damac-hills-2",   href: "landscaping-damac-hills-2.html",   en: "DAMAC Hills 2",          ar: "داماك هيلز ٢",          d: { en: "DAMAC", ar: "داماك" } },
    { slug: "arabian-ranches", href: "landscaping-arabian-ranches.html", en: "Arabian Ranches",        ar: "المرابع العربية",       d: { en: "Emaar", ar: "إعمار" } },
    { slug: "uae",             href: "projects.html",                    en: "Villas across the UAE",  ar: "فلل في جميع أنحاء الإمارات", d: { en: "All emirates", ar: "جميع الإمارات" } },
  ],

  // ---- Proof strip / stats (numbers count up on screen; the real value is also in the HTML) ----
  stats: {
    years: 6,
    projects: "[XX]",                 // e.g. 140
    rating: "[4.9]",                  // Google rating
  },

  // ---- Projects gallery ---------------------------------------------------
  // To add a photo: drop the file into the folder, then add a line below.
  // Only the project name (title) is shown — photos have no captions.
  // night:  optional second photo of the same view after dark → adds the Day / Night switch
  // before: optional photo of the same view before the work  → adds the Before / After slider
  projects: {
    "damac-hills-2": {
      folder: "assets/img/projects/damac-hills-2/",
      title: { en: "DAMAC Hills 2", ar: "داماك هيلز ٢" },
      photos: [
        { file: "01-v3.webp", before: "01-before-v3.webp" },
        { file: "01-v2.webp", before: "01-before-v2.webp" },
      ],
    },
    "arabian-ranches": {
      folder: "assets/img/projects/arabian-ranches/",
      title: { en: "Arabian Ranches", ar: "المرابع العربية" },
      photos: [
        { file: "06-v2.webp", before: "06-before-v2.webp" },
        { file: "07-v3.webp", before: "07-before-v2.webp" },
      ],
    },
    villas: {
      folder: "assets/img/projects/villas/",
      title: { en: "Villas across the UAE", ar: "فلل في جميع أنحاء الإمارات" },
      photos: [
        { file: "01-v2.webp", before: "01-before-v2.webp" },
        { file: "02-v2.webp", before: "02-before-v2.webp" },
      ],
    },
  },

  // ---- Packages (pricing page + home teaser) ------------------------------
  // from / to = price range in AED. Leave both out (like Extra Luxury) to show priceNote instead.
  packages: [
    {
      id: "basic",
      from: 10000, to: 12000,
      name: { en: "Basic", ar: "الأساسية" },
      tagline: { en: "A clean, low-water garden for townhouses and smaller plots.", ar: "حديقة أنيقة وقليلة الاستهلاك للمياه، مناسبة للتاون هاوس والمساحات الصغيرة." },
      items: {
        en: ["Artificial grass", "Modern lighting", "6–8 plants", "Irrigation system"],
        ar: ["عشب صناعي", "إضاءة عصرية", "٦–٨ نباتات", "نظام ري"],
      },
    },
    {
      id: "luxury",
      from: 15000, to: 25000,
      popular: true,
      name: { en: "Luxury", ar: "الفاخرة" },
      tagline: { en: "Shade, seating and planting designed together as one space.", ar: "ظل وجلسات وزراعة مصممة معًا كمساحة واحدة متكاملة." },
      items: {
        en: ["High-quality grass", "Extended patio", "Sunken seating with pergola", "BBQ area", "Irrigation system", "Modern lighting"],
        ar: ["عشب عالي الجودة", "تمديد الباتيو", "جلسة منخفضة مع برغولا", "منطقة شواء", "نظام ري", "إضاءة عصرية"],
      },
    },
    {
      id: "extra-luxury",
      name: { en: "Extra Luxury", ar: "الفاخرة جدًا" },
      priceNote: { en: "Price based on pool size", ar: "السعر حسب حجم المسبح" },
      cta: { en: "Book a site visit for a quote", ar: "احجز زيارة موقع لعرض السعر" },
      tagline: { en: "A full outdoor living space with a swimming pool, for villas that host often.", ar: "مساحة معيشة خارجية كاملة مع مسبح، للفلل التي تستقبل الضيوف كثيرًا." },
      items: {
        en: ["Everything in Luxury", "Swimming pool (size and design to suit your garden)", "Outdoor kitchen & BBQ", "Motorised pergola or louvres", "Water feature or fire pit", "Scene lighting on app control", "All approvals + 12 months care"],
        ar: ["كل ما في الباقة الفاخرة", "مسبح بحجم وتصميم يناسبان حديقتك", "مطبخ خارجي وشواء", "برغولا بشرائح متحركة", "نافورة أو موقد نار", "إضاءة مشاهد بتحكم من التطبيق", "جميع الموافقات + ١٢ شهر صيانة"],
      },
    },
  ],

  // ---- "Customize yours" request builder -----------------------------------
  // No prices here: visitors choose size, features and finish, then send the request on WhatsApp.
  builder: {
    sizeMin: 20, sizeMax: 600, sizeDefault: 60, sizeStep: 10,
    finishes: {
      standard:  { en: "Standard",  ar: "قياسي",  note: { en: "Durable, good-value materials", ar: "مواد عملية وبقيمة جيدة" } },
      premium:   { en: "Premium",   ar: "مميز",   note: { en: "Natural stone, hardwood, branded fittings", ar: "حجر طبيعي، خشب صلب، تجهيزات بعلامات معروفة" } },
      signature: { en: "Signature", ar: "سيغنتشر", note: { en: "Bespoke pieces, imported finishes", ar: "قطع مصممة خصيصًا وتشطيبات مستوردة" } },
    },
    defaultFinish: "standard",
    // The chips in step 2 (add, remove or reorder freely)
    features: [
      { id: "grass",      en: "Artificial grass",            ar: "عشب صناعي" },
      { id: "hq-grass",   en: "High-quality grass",          ar: "عشب عالي الجودة" },
      { id: "patio",      en: "Extended patio",              ar: "تمديد الباتيو" },
      { id: "sunken",     en: "Sunken seating with pergola", ar: "جلسة منخفضة مع برغولا" },
      { id: "bbq",        en: "BBQ area",                    ar: "منطقة شواء" },
      { id: "lighting",   en: "Modern lighting",             ar: "إضاءة عصرية" },
      { id: "irrigation", en: "Irrigation",                  ar: "نظام ري" },
      { id: "plants",     en: "Plants (6–8)",                ar: "نباتات (٦–٨)" },
      { id: "kitchen",    en: "Outdoor kitchen",             ar: "مطبخ خارجي" },
      { id: "water",      en: "Water feature",               ar: "نافورة مائية" },
      { id: "firepit",    en: "Fire pit",                    ar: "موقد نار" },
      { id: "pool",       en: "Swimming pool",               ar: "مسبح" },
    ],
  },
};
