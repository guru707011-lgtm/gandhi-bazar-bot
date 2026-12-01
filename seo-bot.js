const fs = require("fs");
const axios = require("axios");

const DOMAIN = "https://gandhi-bazar-satta.com";
const FIREBASE_DB_URL = "https://gnb1-81da9-default-rtdb.firebaseio.com";

function getISTNow() {
  const now = new Date();
  return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5.5 * 3600000);
}
function pad2(n) { return String(n).padStart(2, "0"); }

async function runSeoBot() {
  const ist = getISTNow();
  const yyyy = ist.getFullYear();
  const mm = pad2(ist.getMonth() + 1);
  const dd = pad2(ist.getDate());
  const todayISO = `${yyyy}-${mm}-${dd}`;
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const monthName = months[ist.getMonth()];

  // 1. Update sitemap.xml with today's IST date
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${DOMAIN}/</loc>
    <lastmod>${todayISO}</lastmod>
    <changefreq>hourly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${DOMAIN}/#chart</loc>
    <lastmod>${todayISO}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${DOMAIN}/#regional-board</loc>
    <lastmod>${todayISO}</lastmod>
    <changefreq>hourly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>
`;
  fs.writeFileSync("sitemap.xml", sitemapXml, "utf8");

  // 2. Update robots.txt
  const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${DOMAIN}/sitemap.xml
`;
  fs.writeFileSync("robots.txt", robotsTxt, "utf8");

  // 3. Fresh Daily Multi-Language SEO Pulse (English + Hindi + Hinglish)
  const seoPulse = {
    updatedAtIST: `${todayISO} ${pad2(ist.getHours())}:${pad2(ist.getMinutes())} IST`,
    targetDomain: DOMAIN,
    headline: `Gandhi Bazaar Satta Result Today ${dd} ${monthName} ${yyyy} (08:00 PM) | गांधी बाजार सट्टा किंग`,
    keywords: [
      `gandhi bazar satta ${yyyy}`,
      `gandhi bazaar result ${dd} ${monthName} ${yyyy}`,
      "गांधी बाजार सट्टा रिजल्ट आज का",
      "gandhi bazar 8pm live number",
      "gandhi-bazar-satta.com",
      `satta king fast ${monthName} ${yyyy} chart`
    ]
  };
  fs.writeFileSync("seo-pulse.json", JSON.stringify(seoPulse, null, 2), "utf8");

  // 4. Push fresh daily SEO text to Firebase so live site updates automatically
  const freshSeoDesc = `Gandhi Bazaar Satta Result Today ${dd} ${monthName} ${yyyy} (08:00 PM IST), Gandhi Bazar Satta King, गांधी बाजार सट्टा चार्ट ${yyyy}, Gali, Desawar, Faridabad & Ghaziabad Live Result on gandhi-bazar-satta.com.`;
  await axios.put(
    `${FIREBASE_DB_URL}/settings/seoDesc.json`,
    JSON.stringify(freshSeoDesc),
    { headers: { "Content-Type": "application/json" }, timeout: 10000 }
  );

  console.log(`✅ SEO Bot updated sitemap.xml, robots.txt, seo-pulse.json & Firebase SEO for ${todayISO}`);
}

runSeoBot().catch(err => {
  console.error("❌ SEO Bot Error:", err.message);
  process.exit(1);
});
