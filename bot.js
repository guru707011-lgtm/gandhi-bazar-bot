const axios = require("axios");
const cheerio = require("cheerio");

const SOURCE_URL = "https://satta-king-fast.com/";
const FIREBASE_DB_URL = "https://gnb1-81da9-default-rtdb.firebaseio.com";

function cleanName(str) {
  return String(str || "")
    .toUpperCase()
    .replace(/[.\-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// STRICT WHITELIST: 113 Source Games (GANDHI BAZAAR & New Admin/Staff Games Excluded!)
const RAW_GAMES = [
  { name: "NOIDA KING",        key: "noida_king",        time: "01:15 AM" },
  { name: "BIKANER SUPER",     key: "bikaner_super",     time: "02:20 AM" },
  { name: "DESAWAR",           key: "desawar",           time: "05:00 AM", aliases: ["DISAWAR", "DESAWER"] },
  { name: "CHOTTA BAZAR",      key: "chotta_bazar",      time: "05:30 AM", aliases: ["CHOTA BAZAR", "CHOTTA BAZAAR"] },
  { name: "NEW PUNJAB",        key: "new_punjab",        time: "11:10 AM" },
  { name: "GAJ KESRI",         key: "gaj_kesri",         time: "01:15 PM", aliases: ["GAJKESRI"] },
  { name: "ROYAL BAZAR",       key: "royal_bazar",       time: "01:15 PM", aliases: ["ROYAL BAZAAR"] },
  { name: "SUPER KING",        key: "super_king",        time: "01:45 PM" },
  { name: "MATKA SONE KA",     key: "matka_sone_ka",     time: "01:55 PM" },
  { name: "U.P KING",          key: "up_king",           time: "02:00 PM", aliases: ["UP KING", "U P KING"] },
  { name: "AGRA BAZAR",        key: "agra_bazar",        time: "02:00 PM" },
  { name: "RAJDHANI JAIPUR",   key: "rajdhani_jaipur",   time: "02:00 PM" },
  { name: "JANTA CITY",        key: "janta_city",        time: "02:00 PM" },
  { name: "MUMBAI BAZAAR",     key: "mumbai_bazaar",     time: "02:00 PM", aliases: ["MUMBAI BAZAR"] },
  { name: "UJALA SUPER",       key: "ujala_super",       time: "02:00 PM" },
  { name: "NEW JAIPUR KING",   key: "new_jaipur_king",   time: "02:00 PM" },
  { name: "BURJ KHALIFA - BK", key: "burj_khalifa_bk",   time: "02:10 PM", aliases: ["BURJ KHALIFA BK"] },
  { name: "SHREE GANGA NAGAR", key: "shree_ganga_nagar", time: "02:10 PM", aliases: ["SHRI GANGA NAGAR"] },
  { name: "KHATU DARBAR",      key: "khatu_darbar",      time: "02:10 PM" },
  { name: "MATKA KING",        key: "matka_king",        time: "02:15 PM" },
  { name: "JD DURGA",          key: "jd_durga",          time: "02:15 PM" },
  { name: "JAIPUR KING",       key: "jaipur_king",       time: "02:20 PM" },
  { name: "KALKA BAZAR",       key: "kalka_bazar",       time: "02:30 PM" },
  { name: "SAVERA",            key: "savera",            time: "02:30 PM" },
  { name: "SUPER DELHI",       key: "super_delhi",       time: "02:30 PM" },
  { name: "DELHI CITY",        key: "delhi_city",        time: "02:30 PM" },
  { name: "DEEP SAGAR",        key: "deep_sagar",        time: "02:40 PM" },
  { name: "DELHI DREAM",       key: "delhi_dream",       time: "02:40 PM" },
  { name: "SUPER TAJ",         key: "super_taj",         time: "02:40 PM" },
  { name: "MEERUT METRO",      key: "meerut_metro",      time: "02:45 PM" },
  { name: "DELHI BAZAR",       key: "delhi_bazar",       time: "03:00 PM", aliases: ["DELHI BAZAAR"] },
  { name: "MEERUT CITY",       key: "meerut_city",       time: "03:00 PM" },
  { name: "MOHALI",            key: "mohali",            time: "03:00 PM" },
  { name: "NEW DELHI DARBAR",  key: "new_delhi_darbar",  time: "03:00 PM" },
  { name: "NEW TAJ",           key: "new_taj",           time: "03:00 PM" },
  { name: "CHENNAI",           key: "chennai",           time: "03:05 PM" },
  { name: "ROYAL CHALLENGE",   key: "royal_challenge",   time: "03:10 PM" },
  { name: "TAJ",               key: "taj",               time: "03:15 PM" },
  { name: "SUPER BAZAR",       key: "super_bazar",       time: "03:15 PM" },
  { name: "DELHI BAZAR DAY",   key: "delhi_bazar_day",   time: "03:15 PM" },
  { name: "MAA BHAGWATI",      key: "maa_bhagwati",      time: "03:30 PM" },
  { name: "ANARKALI",          key: "anarkali",          time: "03:30 PM" },
  { name: "DUBAI DELHI",       key: "dubai_delhi",       time: "03:45 PM" },
  { name: "UDAAN KING",        key: "udaan_king",        time: "04:00 PM" },
  { name: "CHAND TARA",        key: "chand_tara",        time: "04:00 PM" },
  { name: "SHIV SHAKTI",       key: "shiv_shakti",       time: "04:05 PM" },
  { name: "SHRI GANESH",       key: "shri_ganesh",       time: "04:30 PM", aliases: ["SHREE GANESH"] },
  { name: "GHAZIABAD DIN",     key: "ghaziabad_din",     time: "04:35 PM" },
  { name: "SHRI NAGAR",        key: "shri_nagar",        time: "04:35 PM", aliases: ["SHREE NAGAR"] },
  { name: "DS NUMBER 1",       key: "ds_number_1",       time: "05:00 PM" },
  { name: "MAHALAXMI BAZAR",   key: "mahalaxmi_bazar",   time: "05:05 PM", aliases: ["MAHALAKSHMI BAZAR"] },
  { name: "AHMEDABAD",         key: "ahmedabad",         time: "05:10 PM" },
  { name: "MAHARAJ",           key: "maharaj",           time: "05:15 PM" },
  { name: "UTTARAKHAND - UK",  key: "uttarakhand_uk",    time: "05:30 PM", aliases: ["UTTARAKHAND UK"] },
  { name: "FARIDABAD",         key: "faridabad",         time: "06:00 PM" },
  { name: "OLD FARIDABAD",     key: "old_faridabad",     time: "06:00 PM" },
  { name: "DESAWAR SAAM",      key: "desawar_saam",      time: "06:00 PM", aliases: ["DESAWER SAAM", "DISAWAR SAAM"] },
  { name: "CHANDIGARH",        key: "chandigarh",        time: "07:00 PM" },
  { name: "PUNJAB KING",       key: "punjab_king",       time: "07:15 PM" },
  { name: "NEELKANTH",         key: "neelkanth",         time: "07:20 PM" },
  { name: "CHOTI GHAZIABAD",   key: "choti_ghaziabad",   time: "07:30 PM", aliases: ["CHHOTI GHAZIABAD"] },
  { name: "MINI DESAWER",      key: "mini_desawer",      time: "07:30 PM", aliases: ["MINI DESAWAR", "MINI DISAWAR"] },
  { name: "OLD CITY",          key: "old_city",          time: "07:30 PM" },
  { name: "SAI RAJ",           key: "sai_raj",           time: "07:30 PM" },
  { name: "SHRI LAXMI",        key: "shri_laxmi",        time: "07:30 PM", aliases: ["SHREE LAXMI"] },
  { name: "GURGAON",           key: "gurgaon",           time: "07:35 PM" },
  { name: "FARIDA BAZAR",      key: "farida_bazar",      time: "07:40 PM" },
  { name: "PARAS",             key: "paras",             time: "07:40 PM" },
  { name: "VEERA KING",        key: "veera_king",        time: "07:40 PM" },
  { name: "DELHI GOLDEN",      key: "delhi_golden",      time: "07:45 PM" },
  { name: "MATHURA CITY",      key: "mathura_city",      time: "07:45 PM" },
  { name: "BHAVISHYAVANI",     key: "bhavishyavani",     time: "07:55 PM" },
  { name: "DHAN KUBER",        key: "dhan_kuber",        time: "07:55 PM" },
  { name: "BANGALORE",         key: "bangalore",         time: "08:00 PM" },
  { name: "BHARAT",            key: "bharat",            time: "08:00 PM" },
  { name: "GALI BAZAR",        key: "gali_bazar",        time: "08:00 PM" },
  { name: "MAGADH GOLD",       key: "magadh_gold",       time: "08:00 PM" },
  { name: "NAGPUR",            key: "nagpur",            time: "08:00 PM" },
  { name: "NEW SAHIBABAD",     key: "new_sahibabad",     time: "08:00 PM" },
  { name: "PUNJAB LAXMI",      key: "punjab_laxmi",      time: "08:00 PM" },
  { name: "SADABAHAR",         key: "sadabahar",         time: "08:00 PM" },
  { name: "SHIV SHANKAR",      key: "shiv_shankar",      time: "08:00 PM" },
  { name: "SHRI JI",           key: "shri_ji",           time: "08:00 PM", aliases: ["SHREE JI"] },
  { name: "MG PRIME",          key: "mg_prime",          time: "08:05 PM" },
  { name: "VIP AGRA",          key: "vip_agra",          time: "08:05 PM" },
  { name: "BOMBAY SUPER",      key: "bombay_super",      time: "08:15 PM" },
  { name: "DELHI KING",        key: "delhi_king",        time: "08:15 PM" },
  { name: "GALI DISAWAR MIX",  key: "gali_disawar_mix",  time: "08:15 PM", aliases: ["GALI DESAWAR MIX"] },
  { name: "HINDUSTAN",         key: "hindustan",         time: "08:15 PM" },
  { name: "MAA LAKSHMI DELHI", key: "maa_lakshmi_delhi", time: "08:15 PM" },
  { name: "MOTI CITY",         key: "moti_city",         time: "08:15 PM" },
  { name: "SUPER",             key: "super",             time: "08:15 PM" },
  { name: "UP BAZAR",          key: "up_bazar",          time: "08:15 PM", aliases: ["U P BAZAR"] },
  { name: "SHIVRAJ 786",       key: "shivraj_786",       time: "08:20 PM" },
  { name: "GHAZIABAD NIGHT",   key: "ghaziabad_night",   time: "08:30 PM" },
  { name: "INDIA KING",        key: "india_king",        time: "08:30 PM" },
  { name: "SHRI KANAK",        key: "shri_kanak",        time: "08:30 PM", aliases: ["SHREE KANAK"] },
  { name: "GOLD BAZAR",        key: "gold_bazar",        time: "08:35 PM" },
  { name: "FARIDABAD SUPER",   key: "faridabad_super",   time: "08:40 PM" },
  { name: "MAHASHIV",          key: "mahashiv",          time: "08:40 PM" },
  { name: "GALI GOLD",         key: "gali_gold",         time: "08:45 PM" },
  { name: "BHAGYA LAKSHMI",    key: "bhagya_lakshmi",    time: "09:00 PM" },
  { name: "CHITRA",            key: "chitra",            time: "09:00 PM" },
  { name: "SAI DARBAR",        key: "sai_darbar",        time: "09:00 PM" },
  { name: "NEPAL",             key: "nepal",             time: "09:30 PM" },
  { name: "NEW GHAZIABAD",     key: "new_ghaziabad",     time: "09:45 PM" },
  { name: "GHAZIABAD",         key: "ghaziabad",         time: "09:55 PM" },
  { name: "JAISALMER",         key: "jaisalmer",         time: "10:40 PM" },
  { name: "NEW GALI",          key: "new_gali",          time: "11:00 PM" },
  { name: "SHALIMAR",          key: "shalimar",          time: "11:00 PM" },
  { name: "DELHI EVENING",     key: "delhi_evening",     time: "11:10 PM" },
  { name: "GALI",              key: "gali",              time: "11:25 PM" },
  { name: "CHOTI GALI",        key: "choti_gali",        time: "11:50 PM", aliases: ["CHHOTI GALI"] }
];

const WHITELIST_MAP = new Map();
for (const g of RAW_GAMES) {
  WHITELIST_MAP.set(cleanName(g.name), g);
  if (g.aliases) {
    for (const al of g.aliases) WHITELIST_MAP.set(cleanName(al), g);
  }
}

const MONTHS_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function getISTNow() {
  const now = new Date();
  return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5.5 * 3600000);
}
function pad2(n) { return String(n).padStart(2, "0"); }
function formatYYYYMMDD(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function getOrdinal(n) {
  if (n > 3 && n < 21) return n + "th";
  switch (n % 10) {
    case 1: return n + "st";
    case 2: return n + "nd";
    case 3: return n + "rd";
    default: return n + "th";
  }
}
function parseTimeToMinutes(timeStr) {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 9999;
  let hh = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === "PM" && hh < 12) hh += 12;
  if (ap === "AM" && hh === 12) hh = 0;
  return hh * 60 + mm;
}
function verifySourceHasTodayDate(pageText, istNow) {
  const mName = MONTHS_FULL[istNow.getMonth()];
  const day = istNow.getDate();
  const yr = istNow.getFullYear();
  const dayShort = DAYS_SHORT[istNow.getDay()];
  const ord = getOrdinal(day);
  const checks = [
    `${mName} ${pad2(day)}, ${yr}`,
    `${mName} ${day}, ${yr}`,
    `${dayShort}. ${ord}`,
    `${dayShort} ${ord}`
  ];
  const lower = pageText.toLowerCase();
  return checks.some(c => lower.includes(c.toLowerCase()));
}

async function runBot() {
  const istNow = getISTNow();
  const todayStr = formatYYYYMMDD(istNow);
  const nowMins = istNow.getHours() * 60 + istNow.getMinutes();

  console.log(`[BOT START] IST Time: ${todayStr} ${pad2(istNow.getHours())}:${pad2(istNow.getMinutes())}`);

  const resp = await axios.get(SOURCE_URL, {
    timeout: 20000,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml"
    }
  });

  const $ = cheerio.load(resp.data);

  $("table").each((_, tbl) => {
    const firstHeader = $(tbl).find("th, tr").first().text().toUpperCase();
    if (firstHeader.includes("DATE") || firstHeader.includes("JAN") || firstHeader.includes("DSWR")) {
      $(tbl).remove();
    }
  });

  if (!verifySourceHasTodayDate($("body").text(), istNow)) {
    console.log("⚠️ Source page does not show Today's IST date yet. Exiting safely.");
    return;
  }

  const parsedRows = [];

  $("tr").each((_, row) => {
    const tds = $(row).find("td");
    if (tds.length < 3) return;
    const infoText = tds.eq(0).text();
    if (!/at\s+\d{1,2}:\d{2}\s*(AM|PM)/i.test(infoText)) return;
    const rawName = infoText.split(/at\s+\d{1,2}:\d{2}\s*(AM|PM)/i)[0];
    const todayVal = tds.eq(tds.length - 1).text().replace(/\s+/g, "").trim();
    parsedRows.push({ rawName, todayVal });
  });

  $("div").each((_, div) => {
    const children = $(div).children("div, span, p");
    if (children.length < 3 || children.length > 5) return;
    const firstText = children.eq(0).text();
    if (!/at\s+\d{1,2}:\d{2}\s*(AM|PM)/i.test(firstText)) return;
    if ((firstText.match(/at\s+\d{1,2}:\d{2}\s*(AM|PM)/gi) || []).length > 1) return;
    const rawName = firstText.split(/at\s+\d{1,2}:\d{2}\s*(AM|PM)/i)[0];
    const todayVal = children.eq(children.length - 1).text().replace(/\s+/g, "").trim();
    parsedRows.push({ rawName, todayVal });
  });

  console.log(`Total live draw rows parsed from source: ${parsedRows.length}`);

  const matchedResults = new Map();
  const unmatchedWithNumber = [];

  for (const row of parsedRows) {
    const cName = cleanName(row.rawName.replace(/Record Chart.*/i, ""));
    if (!/^\d{2}$/.test(row.todayVal)) continue;

    const cfg = WHITELIST_MAP.get(cName);
    if (cfg) {
      matchedResults.set(cfg.key, { cfg, numVal: row.todayVal });
    } else {
      unmatchedWithNumber.push(`${cName} = ${row.todayVal}`);
    }
  }

  console.log(`Matched whitelist games with 2-digit Today result: ${matchedResults.size}`);
  if (unmatchedWithNumber.length > 0) {
    console.log(`[INFO - Ignored/Unmatched]: ${unmatchedWithNumber.join(" | ")}`);
  }

  if (matchedResults.size === 0) return;

  const existingResp = await axios.get(`${FIREBASE_DB_URL}/records/${todayStr}.json`, { timeout: 10000 });
  const existingToday = existingResp.data || {};

  let uploadedCount = 0;

  for (const [gKey, item] of matchedResults.entries()) {
    const { cfg, numVal } = item;
    const drawMins = parseTimeToMinutes(cfg.time);

    if (nowMins < drawMins - 1) {
      console.log(`⏳ SKIP (Draw time ${cfg.time} not reached): ${cfg.name}`);
      continue;
    }

    const already = existingToday[gKey];
    if (already && /^\d{2}$/.test(String(already))) {
      continue;
    }

    await axios.put(
      `${FIREBASE_DB_URL}/records/${todayStr}/${gKey}.json`,
      JSON.stringify(numVal),
      { headers: { "Content-Type": "application/json" }, timeout: 10000 }
    );
    uploadedCount++;
    console.log(`✅ UPLOADED: ${cfg.name} (${gKey}) = ${numVal} for ${todayStr}`);
  }

  console.log(`[BOT DONE] Total New Results Uploaded: ${uploadedCount}`);
}

runBot().catch(err => {
  console.error("❌ Bot Error:", err.message);
  process.exit(1);
});
