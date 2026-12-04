const axios = require("axios");

const FIREBASE_DB_URL = "https://gnb1-81da9-default-rtdb.firebaseio.com";
const START_YEAR = 2022;

function getISTNow() {
  const now = new Date();
  return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5.5 * 3600000);
}
function pad2(n) { return String(n).padStart(2, "0"); }
function random2Digit() { return pad2(Math.floor(Math.random() * 100)); }

async function runHistorySeed() {
  const istNow = getISTNow();
  // Strictly stop at the LAST DAY of the PREVIOUS month (never touch current month!)
  const prevMonthEnd = new Date(istNow.getFullYear(), istNow.getMonth(), 0);
  const maxYear = prevMonthEnd.getFullYear();
  const maxMonthIdx = prevMonthEnd.getMonth(); // 0-11

  console.log(`Seeding history from ${START_YEAR}-01 up to ${maxYear}-${pad2(maxMonthIdx + 1)} (Current month untouched!)`);

  // 1. Fetch ALL active games from Firebase (including GANDHI BAZAAR + all 114 games)
  const gamesResp = await axios.get(`${FIREBASE_DB_URL}/games.json`, { timeout: 15000 });
  const gamesObj = gamesResp.data || {};
  const gameKeys = Object.keys(gamesObj);

  if (gameKeys.length === 0) {
    console.log("❌ No games found in Firebase.");
    return;
  }
  console.log(`Loaded ${gameKeys.length} games from Firebase.`);

  let totalMonthsUploaded = 0;

  for (let yr = START_YEAR; yr <= maxYear; yr++) {
    for (let m = 0; m < 12; m++) {
      if (yr === maxYear && m > maxMonthIdx) break;

      const mm = pad2(m + 1);
      const monthStart = `${yr}-${mm}-01`;
      const daysInMonth = new Date(yr, m + 1, 0).getDate();
      const monthEnd = `${yr}-${mm}-${pad2(daysInMonth)}`;

      // Fetch existing records for this month so we NEVER overwrite existing real numbers
      const exResp = await axios.get(
        `${FIREBASE_DB_URL}/records.json?orderBy="$key"&startAt="${monthStart}"&endAt="${monthEnd}"`,
        { timeout: 15000 }
      );
      const existingMonth = exResp.data || {};
      const monthPatch = {};
      let missingDaysCount = 0;

      for (let d = 1; d <= daysInMonth; d++) {
        const dStr = `${yr}-${mm}-${pad2(d)}`;
        const existingDay = (existingMonth[dStr] && typeof existingMonth[dStr] === "object") ? existingMonth[dStr] : {};
        const mergedDay = { ...existingDay };
        let dayChanged = false;

        for (const gKey of gameKeys) {
          const cur = mergedDay[gKey];
          if (cur === undefined || cur === null || cur === "" || cur === "XX" || cur === "--") {
            mergedDay[gKey] = random2Digit();
            dayChanged = true;
          }
        }

        if (dayChanged) {
          monthPatch[dStr] = mergedDay;
          missingDaysCount++;
        }
      }

      if (missingDaysCount > 0) {
        await axios.patch(`${FIREBASE_DB_URL}/records.json`, monthPatch, {
          headers: { "Content-Type": "application/json" },
          timeout: 20000
        });
        totalMonthsUploaded++;
        console.log(`✅ Uploaded ${yr}-${mm} (${missingDaysCount} days x ${gameKeys.length} games)`);
      } else {
        console.log(`ℹ️ Skipped ${yr}-${mm} (Already filled)`);
      }
    }
  }

  console.log(`🎉 DONE! Total months updated: ${totalMonthsUploaded}`);
}

runHistorySeed().catch(err => {
  console.error("❌ History Seed Error:", err.message);
  process.exit(1);
});
