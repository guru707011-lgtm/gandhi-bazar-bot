const axios = require("axios");
const cheerio = require("cheerio");

const SOURCE_URL = "https://satta-king-fast.com/";
const FIREBASE_DB_URL = "https://gnb1-81da9-default-rtdb.firebaseio.com";

// STRICT WHITELIST: Sirf yahi 76 games bot check karega.
// GANDHI BAZAAR aur koi bhi nayi added game yahan nahi hai (sirf Admin/Staff upload karenge).
const GAMES_WHITELIST = {
  "NOIDA KING":        { key: "noida_king",        time: "01:15 AM" },
  "BIKANER SUPER":     { key: "bikaner_super",     time: "02:20 AM" },
  "DESAWAR":           { key: "desawar",           time: "05:00 AM" },
  "CHOTTA BAZAR":      { key: "chotta_bazar",      time: "05:30 AM" },
  "NEW PUNJAB":        { key: "new_punjab",        time: "11:10 AM" },
  "GAJ KESRI":         { key: "gaj_kesri",         time: "01:15 PM" },
  "ROYAL BAZAR":       { key: "royal_bazar",       time: "01:15 PM" },
  "SUPER KING":        { key: "super_king",        time: "01:45 PM" },
  "MATKA SONE KA":     { key: "matka_sone_ka",     time: "01:55 PM" },
  "U.P KING":          { key: "up_king",           time: "02:00 PM" },
  "DELHI BAZAR":       { key: "delhi_bazar",       time: "03:00 PM" },
  "MEERUT CITY":       { key: "meerut_city",       time: "03:00 PM" },
  "MOHALI":            { key: "mohali",            time: "03:00 PM" },
  "NEW DELHI DARBAR":  { key: "new_delhi_darbar",  time: "03:00 PM" },
  "NEW TAJ":           { key: "new_taj",           time: "03:00 PM" },
  "CHENNAI":           { key: "chennai",           time: "03:05 PM" },
  "ROYAL CHALLENGE":   { key: "royal_challenge",   time: "03:10 PM" },
  "TAJ":               { key: "taj",               time: "03:15 PM" },
  "SHRI GANESH":       { key: "shri_ganesh",       time: "04:30 PM" },
  "FARIDABAD":         { key: "faridabad",         time: "06:00 PM" },
  "CHANDIGARH":        { key: "chandigarh",        time: "07:00 PM" },
  "PUNJAB KING":       { key: "punjab_king",       time: "07:15 PM" },
  "NEELKANTH":         { key: "neelkanth",         time: "07:20 PM" },
  "CHOTI GHAZIABAD":   { key: "choti_ghaziabad",   time: "07:30 PM" },
  "MINI DESAWER":      { key: "mini_desawer",      time: "07:30 PM" },
  "OLD CITY":          { key: "old_city",          time: "07:30 PM" },
  "SAI RAJ":           { key: "sai_raj",           time: "07:30 PM" },
  "SHRI LAXMI":        { key: "shri_laxmi",        time: "07:30 PM" },
  "GURGAON":           { key: "gurgaon",           time: "07:35 PM" },
  "FARIDA BAZAR":      { key: "farida_bazar",      time: "07:40 PM" },
  "PARAS":             { key: "paras",             time: "07:40 PM" },
  "VEERA KING":        { key: "veera_king",        time: "07:40 PM" },
  "DELHI GOLDEN":      { key: "delhi_golden",      time: "07:45 PM" },
  "MATHURA CITY":      { key: "mathura_city",      time: "07:45 PM" },
  "BHAVISHYAVANI":     { key: "bhavishyavani",     time: "07:55 PM" },
  "DHAN KUBER":        { key: "dhan_kuber",        time: "07:55 PM" },
  "BANGALORE":         { key: "bangalore",         time: "08:00 PM" },
  "BHARAT":            { key: "bharat",            time: "08:00 PM" },
  "GALI BAZAR":        { key: "gali_bazar",        time: "08:00 PM" },
  "MAGADH GOLD":       { key: "magadh_gold",       time: "08:00 PM" },
  "NAGPUR":            { key: "nagpur",            time: "08:00 PM" },
  "NEW SAHIBABAD":     { key: "new_sahibabad",     time: "08:00 PM" },
  "PUNJAB LAXMI":      { key: "punjab_laxmi",      time: "08:00 PM" },
  "SADABAHAR":         { key: "sadabahar",         time: "08:00 PM" },
  "SHIV SHANKAR":      { key: "shiv_shankar",      time: "08:00 PM" },
  "SHRI JI":           { key: "shri_ji",           time: "08:00 PM" },
  "MG PRIME":          { key: "mg_prime",          time: "08:05 PM" },
  "VIP AGRA":          { key: "vip_agra",          time: "08:05 PM" },
  "BOMBAY SUPER":      { key: "bombay_super",      time: "08:15 PM" },
  "DELHI KING":        { key: "delhi_king",        time: "08:15 PM" },
  "GALI DISAWAR MIX":  { key: "gali_disawar_mix",  time: "08:15 PM" },
  "HINDUSTAN":         { key: "hindustan",         time: "08:15 PM" },
  "MAA LAKSHMI DELHI": { key: "maa_lakshmi_delhi", time: "08:15 PM" },
  "MOTI CITY":         { key: "moti_city",         time: "08:15 PM" },
  "SUPER":             { key: "super",             time: "08:15 PM" },
  "UP BAZAR":          { key: "up_bazar",          time: "08:15 PM" },
  "SHIVRAJ 786":       { key: "shivraj_786",       time: "08:20 PM" },
  "GHAZIABAD NIGHT":   { key: "ghaziabad_night",   time: "08:30 PM" },
  "INDIA KING":        { key: "india_king",        time: "08:30 PM" },
  "SHRI KANAK":        { key: "shri_kanak",        time: "08:30 PM" },
  "GOLD BAZAR":        { key: "gold_bazar",        time: "08:35 PM" },
  "FARIDABAD SUPER":   { key: "faridabad_super",   time: "08:40 PM" },
  "MAHASHIV":          { key: "mahashiv",          time: "08:40 PM" },
  "GALI GOLD":         { key: "gali_gold",         time: "08:45 PM" },
  "BHAGYA LAKSHMI":    { key: "bhagya_lakshmi",    time: "09:00 PM" },
  "CHITRA":            { key: "chitra",            time: "09:00 PM" },
  "SAI DARBAR":        { key: "sai_darbar",        time: "09:00 PM" },
  "NEPAL":             { key: "nepal",             time: "09:30 PM" },
  "NEW GHAZIABAD":     { key: "new_ghaziabad",     time: "09:45 PM" },
  "GHAZIABAD":         { key: "ghaziabad",         time: "09:55 PM" },
  "JAISALMER":         { key: "jaisalmer",         time: "10:40 PM" },
  "NEW GALI":          { key: "new_gali",          time: "11:00 PM" },
  "SHALIMAR":          { key: "shalimar",          time: "11:00 PM" },
  "DELHI EVENING":     { key: "delhi_evening",     time: "11:10 PM" },
  "GALI":              { key: "gali",              time: "11:25 PM" },
  "CHOTI GALI":        { key: "choti_gali",        time: "11:50 PM" }
};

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
function normalizeName(str) {
  return String(str || "").replace(/\s+/g, " ").trim().toUpperCase();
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

  // 1. Fetch source HTML
  const resp = await axios.get(SOURCE_URL, {
    timeout: 20000,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml"
    }
  });

  const $ = cheerio.load(resp.data);

  // 2. STRICT RULE: Remove any Monthly/Yearly Chart tables before scanning!
  $("table").each((_, tbl) => {
    const firstHeader = $(tbl).find("th, tr").first().text().toUpperCase();
    if (firstHeader.includes("DATE") || firstHeader.includes("JAN") || firstHeader.includes("DSWR")) {
      $(tbl).remove();
    }
  });

  const bodyText = $("body").text();
  if (!verifySourceHasTodayDate(bodyText, istNow)) {
    console.log("⚠️ Source website has NOT updated to Today's IST date yet. Exiting safely (no stale uploads).");
    return;
  }

  // 3. Extract Live Board rows (ONLY rows that look like live draws with time + 2 columns)
  const foundTodayResults = new Map();

  $("tr").each((_, row) => {
    const tds = $(row).find("td");
    if (tds.length < 3) return;

    const infoText = tds.eq(0).text();
    // Must look like a live draw row (contains draw time like "at 05:00 AM" or "Record Chart")
    if (!/at\s+\d{1,2}:\d{2}\s*(AM|PM)/i.test(infoText)) return;

    // Extract pure Game Name before "at HH:MM" / "Record Chart"
    const rawTitle = tds.eq(0).find("h1,h2,h3,h4,strong,b,.game-name").first().text() || infoText.split(/at\s+\d{1,2}:\d{2}/i)[0];
    const exactName = normalizeName(rawTitle.replace(/Record Chart.*/i, ""));

    // STRICT EXACT FULL NAME CHECK
    if (!GAMES_WHITELIST[exactName]) return;

    // Rightmost cell = TODAY's result column
    const todayVal = tds.eq(tds.length - 1).text().replace(/\s+/g, "").trim();

    // STRICT 2-DIGIT VALIDATION (00-99 only)
    if (/^\d{2}$/.test(todayVal)) {
      foundTodayResults.set(exactName, todayVal);
    }
  });

  console.log(`Found ${foundTodayResults.size} valid 2-digit Today results matching whitelist.`);
  if (foundTodayResults.size === 0) return;

  // 4. Fetch existing Today records from Firebase so we NEVER overwrite
  const existingResp = await axios.get(`${FIREBASE_DB_URL}/records/${todayStr}.json`, { timeout: 10000 });
  const existingToday = existingResp.data || {};

  let uploadedCount = 0;

  for (const [gameName, numVal] of foundTodayResults.entries()) {
    const cfg = GAMES_WHITELIST[gameName];
    const drawMins = parseTimeToMinutes(cfg.time);

    // Check Draw Time (1-minute tolerance for server clock sync)
    if (nowMins < drawMins - 1) {
      console.log(`⏳ SKIP (Not draw time yet): ${gameName} (${cfg.time})`);
      continue;
    }

    // Check if already uploaded by Admin, Staff, or earlier Bot run
    const already = existingToday[cfg.key];
    if (already && /^\d{2}$/.test(String(already))) {
      continue;
    }

    // Upload to Firebase Realtime Database
    await axios.put(
      `${FIREBASE_DB_URL}/records/${todayStr}/${cfg.key}.json`,
      JSON.stringify(numVal),
      { headers: { "Content-Type": "application/json" }, timeout: 10000 }
    );
    uploadedCount++;
    console.log(`✅ UPLOADED: ${gameName} (${cfg.key}) = ${numVal} for ${todayStr}`);
  }

  console.log(`[BOT DONE] Total New Results Uploaded: ${uploadedCount}`);
}

runBot().catch(err => {
  console.error("❌ Bot Error:", err.message);
  process.exit(1);
});
