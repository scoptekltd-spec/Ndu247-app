import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════
   NDU24/7 · ZAMBIA / SOUTHERN AFRICA PROPERTY PLATFORM
   Benchmarked against Zillow (valuation, mortgage calc, saved
   searches) and Property24 (map search, bond calculator, WhatsApp
   agent contact — the regional market leader across Southern Africa).
   Built for low-data use: images are optional per listing and a
   Data Saver mode can turn them off entirely.
   NOTE: All login here is a UX/data-model demo only — not secure
   authentication. Real auth needs a server outside this artifact.
═══════════════════════════════════════════ */

const T = {
  bg:"#F5EFE6", bgDeep:"#EDE4D8", bgPanel:"#FDFAF6", card:"#FFFFFF",
  border:"#DDD4C4", borderDk:"#C9BCA8",
  gold:"#C8901A", goldDk:"#A8720E", goldLt:"#E8B84A", copper:"#9B5E1C",
  ink:"#1C1410", inkMd:"#4A3C2E", inkLt:"#8A7660", inkFade:"#B8A898",
  avail:"#1B7F4A", neg:"#C85A00", taken:"#B02020", vac:"#1565A8",
  shadow:"rgba(60,40,10,0.10)", shadowMd:"rgba(60,40,10,0.18)",
};

const STATUS = {
  available:   {dot:"#2ECC71", label:"Available",    bg:"#E6F5EC", tx:"#1B7F4A"},
  negotiating: {dot:"#FF8C00", label:"Negotiating",  bg:"#FFF0E6", tx:"#C85A00"},
  taken:       {dot:"#E53935", label:"Sold / Taken", bg:"#FDECEC", tx:"#B02020"},
  vacant_soon: {dot:"#1E88E5", label:"Vacating Soon",bg:"#E6F0FF", tx:"#1565A8"},
};

const CATEGORIES = {
  house:      {label:"House",                 icon:"🏠"},
  apartment:  {label:"Apartment",              icon:"🏢"},
  land:       {label:"Land",                   icon:"🌳"},
  farm:       {label:"Farm",                   icon:"🌾"},
  commercial: {label:"Commercial Building",    icon:"🏬"},
  student:    {label:"Student Accommodation",  icon:"🎓"},
  office:     {label:"Office",                 icon:"💼"},
  warehouse:  {label:"Warehouse",              icon:"📦"},
};

const STORAGE_LISTINGS  = "ndu247-listings-v1";
const STORAGE_ADMIN     = "ndu247-admin-creds-v1";
const STORAGE_USER      = "ndu247-user-profile-v1";
const STORAGE_DATASAVER = "ndu247-datasaver-v1";

const DEFAULT_PROPS = [
  {id:1, lat:-15.411, lng:28.283, title:"3-Bed House, Kabulonga",    price:"K2,100,000", type:"Sale", category:"house",      status:"available",   agent:"Mwamba Zulu",   agentPhone:"+260971234501", listerRole:"agent", verified:true,  beds:3, baths:2, area:220,  desc:"Premier suburb. Walled & gated, borehole, solar backup. Title deed.", image:""},
  {id:2, lat:-15.420, lng:28.295, title:"2-Bed Flat, Woodlands",     price:"K7,500/mo",  type:"Rent", category:"apartment",  status:"negotiating",  agent:"Chanda Phiri",  agentPhone:"+260971234502", listerRole:"agent", verified:true,  beds:2, baths:1, area:95,   desc:"Fitted kitchen, 24hr security, fibre-ready. Very popular area.", image:""},
  {id:3, lat:-15.407, lng:28.276, title:"Plot 800m², Ibex Hill",     price:"K480,000",   type:"Sale", category:"land",       status:"taken",        agent:"Nkosi Banda",   agentPhone:"+260971234503", listerRole:"agent", verified:false, beds:0, baths:0, area:800,  desc:"Corner serviced plot. Fast-growing investment zone.", image:""},
  {id:4, lat:-15.433, lng:28.305, title:"Office Suite, Cairo Rd",    price:"K25,000/mo", type:"Rent", category:"office",     status:"vacant_soon",  agent:"Thandiwe M.",   agentPhone:"+260971234504", listerRole:"agent", verified:true,  beds:0, baths:2, area:310,  desc:"Grade A CBD office. Fibre, generator, 6 parking bays.", image:""},
  {id:5, lat:-15.416, lng:28.270, title:"5-Bed Mansion, Rhodes Pk",  price:"K4,800,000", type:"Sale", category:"house",      status:"available",   agent:"Mwamba Zulu",   agentPhone:"+260971234501", listerRole:"agent", verified:true,  beds:5, baths:4, area:520,  desc:"Pool, staff quarters, 3-phase power, smart security system.", image:""},
  {id:6, lat:-15.426, lng:28.289, title:"Studio, Longacres",         price:"K4,200/mo",  type:"Rent", category:"apartment",  status:"negotiating",  agent:"Chanda Phiri",  agentPhone:"+260971234502", listerRole:"agent", verified:false, beds:1, baths:1, area:45,   desc:"Central location. Water & electricity included.", image:""},
  {id:7, lat:-15.409, lng:28.302, title:"Commercial Plot, Levy Jn",  price:"K1,200,000", type:"Sale", category:"land",       status:"vacant_soon",  agent:"Nkosi Banda",   agentPhone:"+260971234503", listerRole:"agent", verified:true,  beds:0, baths:0, area:1200, desc:"High-visibility land near Levy Junction. Retail or warehouse.", image:""},
  {id:8, lat:-15.431, lng:28.279, title:"3-Bed Townhouse, Northmead",price:"K9,800/mo",  type:"Rent", category:"house",      status:"available",   agent:"Thandiwe M.",   agentPhone:"+260971234504", listerRole:"agent", verified:true,  beds:3, baths:2, area:170,  desc:"Gated complex, pool & gym access, DSTV ready.", image:""},
  {id:9, lat:-15.414, lng:28.292, title:"4-Bed + Pool, Avondale",    price:"K3,300,000", type:"Sale", category:"house",      status:"available",   agent:"Mwamba Zulu",   agentPhone:"+260971234501", listerRole:"agent", verified:true,  beds:4, baths:3, area:380,  desc:"Heated pool, double garage, lush tropical garden.", image:""},
  {id:10,lat:-15.422, lng:28.276, title:"Garden Flat, Chelstone",    price:"K3,500/mo",  type:"Rent", category:"apartment",  status:"available",   agent:"Chanda Phiri",  agentPhone:"+260971234502", listerRole:"agent", verified:true,  beds:1, baths:1, area:62,   desc:"Ground floor, private garden. Quiet & secure complex.", image:""},
  {id:11,lat:-15.180, lng:28.100, title:"50-Hectare Farm, Chisamba", price:"K3,800,000", type:"Sale", category:"farm",       status:"available",   agent:"Nkosi Banda",   agentPhone:"+260971234503", listerRole:"landlord", verified:true,  beds:0, baths:0, area:500000, desc:"Fertile land, borehole irrigation, tobacco barn, farmhouse. 90 mins from Lusaka.", image:""},
  {id:12,lat:-15.398, lng:28.318, title:"Single Room, Near UNZA",    price:"K1,800/mo",  type:"Rent", category:"student",    status:"available",   agent:"Thandiwe M.",   agentPhone:"+260971234504", listerRole:"agent", verified:true,  beds:1, baths:1, area:18,   desc:"Walking distance to campus. Shared kitchen, 24hr water, study desk included.", image:""},
  {id:13,lat:-15.444, lng:28.250, title:"Industrial Warehouse, Heavy Industrial Area", price:"K18,000,000", type:"Sale", category:"warehouse", status:"available", agent:"Mwamba Zulu", agentPhone:"+260971234501", listerRole:"agent", verified:true, beds:0, baths:1, area:2200, desc:"High-clearance warehouse, loading bays, 3-phase power, secure yard.", image:""},
  {id:14,lat:-15.417, lng:28.284, title:"3-Storey Commercial Building, Cairo Rd", price:"K6,200,000", type:"Sale", category:"commercial", status:"negotiating", agent:"Chanda Phiri", agentPhone:"+260971234502", listerRole:"landlord", verified:true, beds:0, baths:4, area:900, desc:"CBD frontage, ground-floor retail, two floors of offices, lift.", image:""},
];

const MOCK_REPLIES = [
  "🔌 (offline demo reply) Kabulonga and Rhodes Park are Lusaka's premium suburbs — expect K1.5M+ for a house. Woodlands and Northmead are more affordable for renting.",
  "🔌 (offline demo reply) For rentals, Woodlands runs roughly K5,000–K14,000/month depending on size and finish. Northmead is similar for families.",
  "🔌 (offline demo reply) On the Copperbelt, Nkana East and Riverside in Kitwe are popular residential areas; Ndola's Dag Hammarskjold area is a common choice too.",
  "🔌 (offline demo reply) I couldn't reach the live AI just now, but generally: green pins mean available, orange means under negotiation, red means sold, blue means vacating soon.",
];

/* ── VALUATION ESTIMATE ──
   Simplified placeholder formula — NOT a trained model, NOT validated
   against real market data (unlike Zillow's Zestimate, which uses a
   neural network over tax records, MLS feeds, and comparables — data
   that doesn't exist in a structured form for Zambia yet). Replace
   with a real comparables-based model once that data exists. */
function aiVal(area, locScore, type, beds, yr=2012) {
  if (!area || area<=0 || locScore<0 || locScore>10 || beds<0) return null;
  const age = Math.max(0.72, 1-((2025-yr)*0.005));
  const tm  = type==="Sale" ? 1.0 : 0.078;
  const bp  = 1+(beds*0.12);
  return Math.round(((area*5000)+(locScore*10000))*age*tm*bp);
}

/* ── WhatsApp deep link — Property24's most-praised recent feature,
   adapted for a region where WhatsApp is the default way people
   already talk to agents. No backend needed: it's just a URL. ── */
function waLink(phone, listing) {
  if (!phone) return null;
  const clean = phone.replace(/[^\d+]/g, "");
  const msg = `Hi, I'm interested in "${listing.title}" (${listing.price}) that I saw on NDU24/7.`;
  return `https://wa.me/${clean.replace("+","")}?text=${encodeURIComponent(msg)}`;
}

const STORAGE_BOOKINGS = "ndu247-bookings-v1";

function parsePriceNumber(priceStr) {
  const digits = (priceStr || "").replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/* ── DUPLICATE PHOTO DETECTION ──
   Computes a simple perceptual fingerprint (average hash) of a listing
   photo and compares it against every other listing's fingerprint to
   flag reused/stolen images. This is a real, working check — but it
   can only read pixel data from images whose host allows cross-origin
   access. When it can't, it fails safely (resolves null) rather than
   pretending to have checked. That gap is exactly why admin review
   still matters — the machine catches what it can, a human catches
   the rest. */
function computeImageHash(url) {
  return new Promise((resolve) => {
    if (!url) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 6000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const c = document.createElement("canvas");
        c.width = 8; c.height = 8;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, 8, 8);
        const data = ctx.getImageData(0, 0, 8, 8).data;
        let sum = 0;
        const gray = [];
        for (let i=0; i<data.length; i+=4) {
          const g = (data[i]+data[i+1]+data[i+2]) / 3;
          gray.push(g);
          sum += g;
        }
        const avg = sum / gray.length;
        resolve(gray.map(g => g >= avg ? "1" : "0").join(""));
      } catch {
        resolve(null); // image host blocked pixel access — can't fingerprint this one
      }
    };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = url;
  });
}

function hashDistance(a, b) {
  if (!a || !b || a.length !== b.length) return 64;
  let d = 0;
  for (let i=0; i<a.length; i++) if (a[i]!==b[i]) d++;
  return d;
}

function findDuplicateMatch(listing, all) {
  if (!listing.imageHash) return null;
  for (const other of all) {
    if (other.id === listing.id || !other.imageHash) continue;
    if (hashDistance(listing.imageHash, other.imageHash) <= 6) return other;
  }
  return null;
}

/* ── LOGO SVG ── */
function Logo({ size=44, dark=false }) {
  const id = `L${size}${dark?"D":"L"}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id={id+"g"} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0C76A"/>
          <stop offset="55%" stopColor="#C8901A"/>
          <stop offset="100%" stopColor="#9B5E1C"/>
        </linearGradient>
        <radialGradient id={id+"b"} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={dark?"#0F1C2E":"#FDFAF6"}/>
          <stop offset="100%" stopColor={dark?"#050A10":"#EDE4D8"}/>
        </radialGradient>
        <filter id={id+"f"}>
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#C8901A" floodOpacity="0.3"/>
        </filter>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${id}b)`} stroke={`url(#${id}g)`} strokeWidth="1.5"/>
      <path d="M50 17C54 17 61 22 63 28C66 31 69 36 67 42C69 47 68 53 65 58C62 64 59 69 57 74C55 79 53 83 50 85C47 83 45 79 43 74C41 69 38 64 35 58C32 53 31 47 33 42C31 36 34 31 37 28C39 22 46 17 50 17Z"
        fill={`url(#${id}g)`} filter={`url(#${id}f)`} opacity="0.93"/>
      <circle cx="50" cy="47" r="6" fill={dark?"#0A1018":"#EDE4D8"}/>
      <circle cx="50" cy="47" r="3.5" fill="#2ECC71"/>
      <path d="M63 21A22 22 0 0 1 80 43" stroke={`url(#${id}g)`} strokeWidth="3" strokeLinecap="round" fill="none"/>
      <circle cx="80.5" cy="44" r="3" fill="#F0C76A"/>
      <circle cx="50" cy="50" r="46" stroke={`url(#${id}g)`} strokeWidth="1" strokeDasharray="4 3.5" opacity="0.4"/>
    </svg>
  );
}

/* ══════════════════════════════════════ CANVAS MAP ══════════════════════════════════════ */
const MAP_BOUNDS = { minLat:-15.440, maxLat:-15.400, minLng:28.262, maxLng:28.312 };

function ll2xy(lat, lng, W, H) {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * W;
  const y = H - ((lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * H;
  return { x: Math.max(0, Math.min(W, x)), y: Math.max(0, Math.min(H, y)) };
}

function CanvasMap({ props, userPos, selected, onSelect, mode, dataSaver=false }) {
  const canvasRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const W = 339, H = 270;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dataSaver ? 1 : 2);
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    if (mode === "satellite") {
      ctx.fillStyle = "#1A2535";
      ctx.fillRect(0,0,W,H);
      const zones = [
        {x:0,   y:0,   w:W*0.35, h:H*0.4,  c:"#1E2D1E"},
        {x:W*0.65,y:0, w:W*0.35, h:H*0.45, c:"#1E2B1E"},
        {x:0,   y:H*0.6,w:W*0.4, h:H*0.4,  c:"#1C2A1C"},
        {x:W*0.5,y:H*0.55,w:W*0.5,h:H*0.45,c:"#1D2C1D"},
        {x:W*0.25,y:H*0.2,w:W*0.5,h:H*0.5, c:"#202835"},
      ];
      zones.forEach(z=>{ ctx.fillStyle=z.c; ctx.fillRect(z.x,z.y,z.w,z.h); });

      ctx.fillStyle = "#28354A";
      const blocks = [
        [W*0.28,H*0.22,W*0.08,H*0.06],[W*0.40,H*0.25,W*0.12,H*0.05],
        [W*0.55,H*0.22,W*0.10,H*0.07],[W*0.30,H*0.38,W*0.15,H*0.06],
        [W*0.50,H*0.35,W*0.18,H*0.08],[W*0.28,H*0.55,W*0.12,H*0.05],
        [W*0.45,H*0.52,W*0.10,H*0.06],[W*0.62,H*0.48,W*0.14,H*0.07],
        [W*0.32,H*0.68,W*0.10,H*0.05],[W*0.55,H*0.65,W*0.12,H*0.06],
        [W*0.70,H*0.30,W*0.08,H*0.08],[W*0.18,H*0.40,W*0.08,H*0.06],
      ];
      blocks.forEach(([bx,by,bw,bh])=>{ ctx.fillRect(bx,by,bw,bh); });

      const roads = [
        {pts:[[W*0.05,H*0.5],[W*0.95,H*0.5]],    w:5, c:"#3A4A5C"},
        {pts:[[W*0.5,H*0.02],[W*0.5,H*0.98]],     w:5, c:"#3A4A5C"},
        {pts:[[W*0.1,H*0.2],[W*0.9,H*0.8]],       w:3, c:"#304055"},
        {pts:[[W*0.15,H*0.75],[W*0.85,H*0.25]],   w:3, c:"#304055"},
        {pts:[[W*0.05,H*0.32],[W*0.95,H*0.32]],   w:2.5,c:"#2A3848"},
        {pts:[[W*0.05,H*0.68],[W*0.95,H*0.68]],   w:2.5,c:"#2A3848"},
        {pts:[[W*0.25,H*0.02],[W*0.25,H*0.98]],   w:2.5,c:"#2A3848"},
        {pts:[[W*0.75,H*0.02],[W*0.75,H*0.98]],   w:2.5,c:"#2A3848"},
        {pts:[[W*0.05,H*0.15],[W*0.95,H*0.15]],   w:1.5,c:"#243040"},
        {pts:[[W*0.05,H*0.85],[W*0.95,H*0.85]],   w:1.5,c:"#243040"},
      ];
      roads.forEach(r=>{
        ctx.strokeStyle=r.c; ctx.lineWidth=r.w; ctx.lineCap="round";
        ctx.beginPath();
        r.pts.forEach(([px,py],i)=>i===0?ctx.moveTo(px,py):ctx.lineTo(px,py));
        ctx.stroke();
      });

      ctx.fillStyle="rgba(180,200,220,0.55)";
      ctx.font="bold 8px monospace";
      ctx.textAlign="center";
      ctx.fillText("CAIRO ROAD",W*0.5,H*0.48);
      ctx.fillText("INDEPENDENCE AVE",W*0.5,H*0.52);

      ctx.fillStyle="#1E3A5A";
      ctx.beginPath();
      ctx.ellipse(W*0.82,H*0.18,W*0.06,H*0.04,0,0,Math.PI*2);
      ctx.fill();

      if (!dataSaver) {
        // Extra detail shown only when not saving data — costs zero
        // network bytes either way (still just canvas drawing), but
        // keeps the leaner mode visually simpler for lower-end devices.
        const fineRoads = [
          {pts:[[W*0.12,H*0.05],[W*0.35,H*0.95]], w:1, c:"#2A3644"},
          {pts:[[W*0.6,H*0.05],[W*0.85,H*0.95]],   w:1, c:"#2A3644"},
          {pts:[[W*0.02,H*0.55],[W*0.98,H*0.42]],  w:1, c:"#2A3644"},
        ];
        fineRoads.forEach(r=>{
          ctx.strokeStyle=r.c; ctx.lineWidth=r.w; ctx.lineCap="round";
          ctx.beginPath();
          r.pts.forEach(([px,py],i)=>i===0?ctx.moveTo(px,py):ctx.lineTo(px,py));
          ctx.stroke();
        });
        ctx.fillStyle="rgba(160,180,200,0.4)";
        ctx.font="7px monospace";
        ctx.textAlign="left";
        ["KABULONGA","WOODLANDS","IBEX HILL","NORTHMEAD"].forEach((lbl,i)=>{
          const lx = [W*0.72,W*0.10,W*0.60,W*0.30][i];
          const ly = [H*0.14,H*0.62,H*0.85,H*0.28][i];
          ctx.fillText(lbl, lx, ly);
        });
        // Scale indicator
        ctx.strokeStyle="rgba(255,255,255,0.35)"; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.moveTo(W*0.06,H*0.94); ctx.lineTo(W*0.06+30,H*0.94); ctx.stroke();
        ctx.fillStyle="rgba(255,255,255,0.4)"; ctx.font="7px monospace"; ctx.textAlign="center";
        ctx.fillText("~1.5km", W*0.06+15, H*0.965);
      }
    } else {
      ctx.fillStyle="#F0E8D8";
      ctx.fillRect(0,0,W,H);
      const parks=[
        [W*0.05,H*0.05,W*0.18,H*0.2],[W*0.78,H*0.65,W*0.18,H*0.2],
        [W*0.35,H*0.72,W*0.12,H*0.15],[W*0.62,H*0.05,W*0.15,H*0.12],
      ];
      parks.forEach(([px,py,pw,ph])=>{ ctx.fillStyle="#C8DFC0"; ctx.fillRect(px,py,pw,ph); });

      const roads2 = [
        {pts:[[0,H*0.5],[W,H*0.5]],           w:5, c:"#D4C4A0", lbl:"Cairo Rd", lx:W*0.75,ly:H*0.48},
        {pts:[[W*0.5,0],[W*0.5,H]],            w:5, c:"#D4C4A0", lbl:"Independence Ave", lx:W*0.52,ly:H*0.25},
        {pts:[[0,H*0.3],[W,H*0.3]],            w:3, c:"#DDD0B4"},
        {pts:[[0,H*0.7],[W,H*0.7]],            w:3, c:"#DDD0B4"},
        {pts:[[W*0.25,0],[W*0.25,H]],          w:3, c:"#DDD0B4"},
        {pts:[[W*0.75,0],[W*0.75,H]],          w:3, c:"#DDD0B4"},
        {pts:[[0,H*0.15],[W*0.4,H*0.55]],      w:2, c:"#E4D8C0"},
        {pts:[[W*0.6,H*0.45],[W,H*0.85]],      w:2, c:"#E4D8C0"},
        {pts:[[0,H*0.85],[W,H*0.15]],          w:2, c:"#E4D8C0"},
      ];
      roads2.forEach(r=>{
        ctx.strokeStyle=r.c; ctx.lineWidth=r.w; ctx.lineCap="round";
        ctx.beginPath();
        r.pts.forEach(([px,py],i)=>i===0?ctx.moveTo(px,py):ctx.lineTo(px,py));
        ctx.stroke();
        if(r.lbl){
          ctx.fillStyle="#9A8A70"; ctx.font="bold 8px monospace"; ctx.textAlign="center";
          ctx.fillText(r.lbl, r.lx, r.ly);
        }
      });

      ctx.fillStyle="#EAE0CC";
      [[W*0.26,H*0.31,W*0.23,H*0.18],[W*0.51,H*0.31,W*0.23,H*0.18],
       [W*0.26,H*0.51,W*0.23,H*0.18],[W*0.51,H*0.51,W*0.23,H*0.18],
       [W*0.02,H*0.31,W*0.22,H*0.38],[W*0.76,H*0.31,W*0.22,H*0.38]].forEach(([bx,by,bw,bh])=>{
        ctx.fillRect(bx,by,bw,bh);
      });
    }

    props.forEach(p => {
      const {x,y} = ll2xy(p.lat,p.lng,W,H);
      const st = STATUS[p.status] || STATUS.available;
      const grad = ctx.createRadialGradient(x,y,0,x,y,42);
      grad.addColorStop(0, st.dot+"55");
      grad.addColorStop(0.6, st.dot+"22");
      grad.addColorStop(1, st.dot+"00");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x,y,42,0,Math.PI*2); ctx.fill();
    });

    props.forEach(p => {
      const {x,y} = ll2xy(p.lat,p.lng,W,H);
      const st = STATUS[p.status] || STATUS.available;
      const isSel = selected?.id === p.id;
      const isHov = hovered === p.id;
      const sc = isSel ? 1.35 : isHov ? 1.15 : 1;
      const ph = 22*sc, py2 = y - ph - 4*sc;

      ctx.save();
      ctx.shadowColor = st.dot;
      ctx.shadowBlur  = isSel ? 18 : isHov ? 10 : 5;
      ctx.fillStyle = isSel ? "#FFFFFF" : st.dot;
      ctx.beginPath();
      ctx.arc(x, py2, 11*sc, 0, Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 5*sc, py2 + 7*sc);
      ctx.lineTo(x, y - 2);
      ctx.lineTo(x + 5*sc, py2 + 7*sc);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, py2, 4*sc, 0, Math.PI*2);
      ctx.fill();
      if (p.verified && (isSel || isHov)) {
        ctx.fillStyle = "#F0C76A";
        ctx.font = `bold ${11*sc}px serif`;
        ctx.textAlign = "center";
        ctx.fillText("★", x + 13*sc, py2 - 9*sc);
      }
      ctx.restore();
    });

    if (userPos) {
      const {x,y} = ll2xy(userPos.lat, userPos.lng, W, H);
      ctx.save();
      ctx.shadowColor = "#1E88E5"; ctx.shadowBlur = 18;
      ctx.fillStyle = "#1E88E5";
      ctx.beginPath(); ctx.arc(x,y,9,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = "rgba(30,136,229,0.35)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x,y,18,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    ctx.shadowBlur = 0;
  }, [props, userPos, selected, hovered, mode]);

  function getPropAt(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (const p of props) {
      const {x,y} = ll2xy(p.lat, p.lng, W, H);
      if (Math.hypot(mx-x, my-(y-15)) < 20) return p;
    }
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      style={{ width:"100%", height:H, display:"block", borderRadius:14, cursor:"pointer" }}
      onClick={e => { const h=getPropAt(e); onSelect(h || null); }}
      onMouseMove={e => { const h=getPropAt(e); setHovered(h?.id || null); }}
      onMouseLeave={() => setHovered(null)}
    />
  );
}

/* ── SPLASH ── */
function Splash({ onDone }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 950),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 2900),
      setTimeout(onDone, 3500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div style={{
      position:"absolute", inset:0,
      background:"linear-gradient(165deg,#080C10 0%,#0F1820 55%,#080E06 100%)",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      opacity: phase===4 ? 0 : 1, transition:"opacity 0.6s ease", zIndex:10,
    }}>
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 42%,rgba(200,144,26,0.14) 0%,transparent 68%)",pointerEvents:"none"}}/>
      <div style={{
        transform: phase>=1 ? "scale(1) translateY(0)" : "scale(0.35) translateY(24px)",
        opacity: phase>=1 ? 1 : 0,
        transition:"all 0.75s cubic-bezier(0.34,1.56,0.64,1)",
        marginBottom:30,
      }}>
        <Logo size={108} dark/>
      </div>
      <div style={{
        opacity: phase>=2 ? 1 : 0,
        transform: phase>=2 ? "translateY(0)" : "translateY(16px)",
        transition:"all 0.55s ease",
        display:"flex", alignItems:"baseline", gap:5,
      }}>
        <span style={{fontFamily:"'Palatino Linotype',serif",fontSize:46,fontWeight:"bold",letterSpacing:5,background:"linear-gradient(135deg,#F0C76A,#C8901A,#9B5E1C)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>NDU</span>
        <span style={{fontFamily:"'Courier New',monospace",fontSize:21,fontWeight:"bold",color:"#2ECC71",letterSpacing:2,paddingBottom:9}}>24/7</span>
      </div>
      <div style={{
        opacity: phase>=3 ? 1 : 0,
        transform: phase>=3 ? "translateY(0)" : "translateY(10px)",
        transition:"all 0.5s ease 0.1s",
        marginTop:14, fontFamily:"'Courier New',monospace", fontSize:10,
        letterSpacing:4.5, color:"rgba(200,144,26,0.65)", textAlign:"center",
      }}>SOUTHERN AFRICA'S PROPERTY PLATFORM</div>
      <div style={{position:"absolute",bottom:64,width:110,height:2,background:"rgba(200,144,26,0.18)",borderRadius:2,opacity:phase>=2?1:0,transition:"opacity 0.4s"}}>
        <div style={{height:"100%",borderRadius:2,background:"linear-gradient(90deg,#C8901A,#F0C76A)",width:phase>=3?"100%":"28%",transition:"width 1.3s ease"}}/>
      </div>
    </div>
  );
}

/* ── ONBOARDING ── */
const OB_SLIDES = [
  { bg:"linear-gradient(165deg,#0D1F0A,#1A3A10)", acc:"#2ECC71", icon:"🛰", title:"Live Property\nHeatmap", sub:"Colour-coded pins on a Lusaka map. Green = available. One tap shows price, agent, and an estimated value." },
  { bg:"linear-gradient(165deg,#1A0F00,#3A2005)", acc:"#E8B84A", icon:"🧮", title:"Bond & Price\nEstimator",   sub:"Get a rough price estimate and a monthly bond/rent calculator — a starting point, not a bank quote." },
  { bg:"linear-gradient(165deg,#001220,#003050)", acc:"#25D366", icon:"💬", title:"WhatsApp\nAgent Contact",  sub:"Reach any agent directly on WhatsApp, prefilled with the property you're asking about — no forms, no email." },
];

function Onboarding({ onDone }) {
  const [slide, setSlide] = useState(0);
  const [visible, setVisible] = useState(true);
  const s = OB_SLIDES[slide];

  function next() {
    if (slide < OB_SLIDES.length - 1) {
      setSlide(v => v + 1);
    } else {
      setVisible(false);
      setTimeout(onDone, 420);
    }
  }
  function skip() {
    setVisible(false);
    setTimeout(onDone, 400);
  }

  return (
    <div style={{
      position:"absolute", inset:0, background:s.bg,
      display:"flex", flexDirection:"column",
      transition:"background 0.5s, opacity 0.45s",
      opacity: visible ? 1 : 0,
    }}>
      <div style={{padding:"16px 20px", display:"flex", justifyContent:"flex-end"}}>
        <button onClick={skip} style={{background:"rgba(255,255,255,0.10)",border:"1px solid rgba(255,255,255,0.14)",borderRadius:16,padding:"5px 14px",color:"rgba(255,255,255,0.55)",fontSize:12,fontFamily:"'Courier New',monospace",cursor:"pointer"}}>Skip</button>
      </div>
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:80,filter:"drop-shadow(0 6px 24px rgba(0,0,0,0.5))",marginBottom:20}}>{s.icon}</div>
          <div style={{width:160,height:3,background:"rgba(255,255,255,0.08)",borderRadius:2,margin:"0 auto"}}>
            <div style={{height:"100%",background:s.acc,borderRadius:2,width:`${((slide+1)/OB_SLIDES.length)*100}%`,transition:"width 0.5s ease"}}/>
          </div>
        </div>
      </div>
      <div style={{padding:"20px 28px 22px"}}>
        <div style={{fontSize:31,fontWeight:"bold",color:"#fff",fontFamily:"'Palatino Linotype',serif",lineHeight:1.22,marginBottom:12,whiteSpace:"pre-line"}}>{s.title}</div>
        <div style={{fontSize:14,color:"rgba(255,255,255,0.62)",lineHeight:1.68,marginBottom:26,fontFamily:"'Palatino Linotype',serif"}}>{s.sub}</div>
        <div style={{display:"flex",gap:6,marginBottom:22}}>
          {OB_SLIDES.map((_,i) => (
            <div key={i} style={{height:4,borderRadius:2,width:i===slide?28:8,background:i===slide?s.acc:"rgba(255,255,255,0.2)",transition:"all 0.3s"}}/>
          ))}
        </div>
        <button onClick={next} style={{width:"100%",padding:"17px",background:s.acc+"CC",border:`1px solid ${s.acc}55`,borderRadius:16,fontSize:16,fontWeight:"bold",color:"#fff",cursor:"pointer",fontFamily:"'Palatino Linotype',serif"}}>
          {slide < OB_SLIDES.length-1 ? "Continue →" : "Get Started"}
        </button>
      </div>
    </div>
  );
}

/* ── USER AUTH SCREEN (login or register, buyer or agent role) ── */
function UserAuth({ hasAccount, onSubmit, busy, error }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("buyer");

  const inputStyle = {width:"100%",background:"#fff",border:`1.5px solid ${T.border}`,borderRadius:12,padding:"12px 14px",fontSize:13,color:T.ink,outline:"none",fontFamily:"'Palatino Linotype',serif",boxSizing:"border-box"};
  const labelStyle = {fontSize:11,color:T.inkLt,fontFamily:"'Courier New',monospace",marginBottom:5,display:"block"};

  return (
    <div style={{padding:"30px 22px",maxWidth:340,margin:"0 auto"}}>
      <div style={{textAlign:"center",marginBottom:22}}>
        <Logo size={48}/>
        <div style={{fontSize:17,fontWeight:"bold",color:T.ink,marginTop:10,fontFamily:"'Palatino Linotype',serif"}}>
          {hasAccount ? "Welcome Back" : "Create Your Account"}
        </div>
        <div style={{fontSize:11,color:T.inkLt,marginTop:4}}>
          {hasAccount ? "Log in to continue" : "Save favourites, book viewings, or list properties as an agent"}
        </div>
      </div>

      {error && <div style={{background:"#FDECEC",border:"1px solid #F5C6C6",borderRadius:8,padding:"8px 12px",fontSize:11,color:T.taken,marginBottom:14}}>{error}</div>}

      {!hasAccount && (
        <>
          <div style={{marginBottom:12}}>
            <label style={labelStyle}>Full Name</label>
            <input style={inputStyle} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Chipo Mumba"/>
          </div>
          <div style={{marginBottom:14}}>
            <label style={labelStyle}>Account Type</label>
            <div style={{display:"flex",gap:6}}>
              {[["buyer","🙋 Buyer/Tenant"],["agent","🏷 Agent"],["landlord","🏠 Owner"]].map(([v,lbl]) => (
                <button key={v} onClick={()=>setRole(v)} style={{
                  flex:1, padding:"10px 6px", borderRadius:10, fontSize:10, cursor:"pointer",
                  background: role===v ? `linear-gradient(135deg,${T.gold},${T.goldDk})` : T.card,
                  color: role===v ? "#fff" : T.inkMd,
                  border:`1.5px solid ${role===v?T.goldDk:T.border}`,
                }}>{lbl}</button>
              ))}
            </div>
          </div>
        </>
      )}
      <div style={{marginBottom:12}}>
        <label style={labelStyle}>Phone Number (used for WhatsApp too, if you're an agent)</label>
        <input style={inputStyle} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="e.g. +260 97 123 4567"/>
      </div>
      <div style={{marginBottom:18}}>
        <label style={labelStyle}>Password</label>
        <input type="password" style={inputStyle} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Choose a password"/>
      </div>

      <button
        disabled={busy}
        onClick={()=>onSubmit({name, phone, password, role})}
        style={{width:"100%",padding:"14px",background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,border:"none",borderRadius:14,color:"#fff",fontWeight:"bold",fontSize:14,cursor:busy?"default":"pointer",opacity:busy?0.6:1,fontFamily:"'Palatino Linotype',serif"}}
      >
        {busy ? "Please wait…" : hasAccount ? "Log In" : "Create Account"}
      </button>

      <div style={{fontSize:9,color:T.inkFade,textAlign:"center",marginTop:16,lineHeight:1.5,fontFamily:"'Courier New',monospace"}}>
        Demo prototype account — not securely encrypted. Don't reuse a real password here.
      </div>
    </div>
  );
}

/* ── shared listing thumbnail — respects Data Saver mode ── */
function Thumb({ listing, height=108, emojiSize=50, dataSaver=false }) {
  const [broken, setBroken] = useState(false);
  const st = STATUS[listing.status] || STATUS.available;
  const showImage = listing.image && !broken && !dataSaver;
  if (showImage) {
    return (
      <div style={{height, position:"relative", overflow:"hidden"}}>
        <img src={listing.image} onError={()=>setBroken(true)} alt={listing.title} loading="lazy"
          style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
        <div style={{position:"absolute",inset:0,background:`linear-gradient(180deg,transparent 60%,rgba(0,0,0,0.35))`}}/>
      </div>
    );
  }
  return (
    <div style={{height,background:`linear-gradient(135deg,${T.bgDeep},${T.bgPanel})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:emojiSize,position:"relative"}}>
      <div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at 60% 40%,${st.dot}18 0%,transparent 70%)`}}/>
      {(CATEGORIES[listing.category]||{}).icon || (listing.status==="available"?"🏡":listing.status==="negotiating"?"🏢":listing.type==="Rent"?"🏬":"🌿")}
      {dataSaver && listing.image && <div style={{position:"absolute",bottom:6,right:8,fontSize:8,color:T.inkFade,fontFamily:"'Courier New',monospace",background:"rgba(255,255,255,0.6)",borderRadius:4,padding:"1px 5px"}}>Data Saver: photo hidden</div>}
    </div>
  );
}

/* ── BOND / AFFORDABILITY CALCULATOR ──
   Benchmarked against Zillow's mortgage calculator and Property24's
   bond calculator. Rates vary a lot by bank and change over time, so
   this asks for a rate rather than assuming one. */
function BondCalculator() {
  const [price, setPrice] = useState("1500000");
  const [downPct, setDownPct] = useState("20");
  const [rate, setRate] = useState("22");
  const [years, setYears] = useState("20");

  const P = Math.max(0, Number(price)||0) * (1 - (Math.max(0,Number(downPct)||0)/100));
  const r = (Math.max(0,Number(rate))||0) / 100 / 12;
  const n = (Math.max(1,Number(years))||1) * 12;
  const monthly = r>0 ? (P * r * Math.pow(1+r,n)) / (Math.pow(1+r,n)-1) : P/n;

  const inputStyle = {width:"100%",background:"#fff",border:`1.5px solid ${T.border}`,borderRadius:10,padding:"10px 12px",fontSize:14,color:T.ink,outline:"none",fontFamily:"'Palatino Linotype',serif",boxSizing:"border-box"};
  const labelStyle = {fontSize:11,color:T.inkLt,fontFamily:"'Courier New',monospace",marginBottom:5,display:"block"};

  return (
    <div style={{padding:"22px 18px 40px"}}>
      <div style={{fontSize:15,fontWeight:"bold",color:T.ink,marginBottom:4,fontFamily:"'Palatino Linotype',serif"}}>Bond / Affordability Calculator</div>
      <div style={{fontSize:11,color:T.inkLt,marginBottom:18,lineHeight:1.5}}>Estimate a monthly payment. Interest rates vary by bank and change over time — check current rates with your lender before relying on this.</div>

      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:18,marginBottom:18}}>
        <div style={{marginBottom:14}}>
          <label style={labelStyle}>Property Price (K)</label>
          <input style={inputStyle} type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <div>
            <label style={labelStyle}>Down Payment (%)</label>
            <input style={inputStyle} type="number" min="0" max="100" value={downPct} onChange={e=>setDownPct(e.target.value)}/>
          </div>
          <div>
            <label style={labelStyle}>Interest Rate (% / year)</label>
            <input style={inputStyle} type="number" min="0" value={rate} onChange={e=>setRate(e.target.value)}/>
          </div>
        </div>
        <div style={{marginBottom:4}}>
          <label style={labelStyle}>Term (years)</label>
          <input style={inputStyle} type="number" min="1" value={years} onChange={e=>setYears(e.target.value)}/>
        </div>
      </div>

      <div style={{background:"linear-gradient(135deg,#0D1F0A,#1A3A10)",borderRadius:16,padding:20,textAlign:"center"}}>
        <div style={{fontSize:10,color:"rgba(46,204,113,0.8)",fontFamily:"'Courier New',monospace",letterSpacing:2,marginBottom:8}}>ESTIMATED MONTHLY PAYMENT</div>
        <div style={{fontSize:28,fontWeight:"bold",color:"#fff",fontFamily:"'Palatino Linotype',serif"}}>
          K{Number.isFinite(monthly) ? monthly.toLocaleString(undefined,{maximumFractionDigits:0}) : "—"}
        </div>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:8,fontFamily:"'Courier New',monospace"}}>
          Loan amount: K{P.toLocaleString(undefined,{maximumFractionDigits:0})}
        </div>
      </div>
    </div>
  );
}

/* ── HOME SCREEN ── */
function HomeScreen({ listings, onSaveListing, onDeleteListing, listingSaving, listingSaveError }) {
  const [navTab,   setNavTab]   = useState("home");
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [userPos,  setUserPos]  = useState(null);
  const [mapMode,  setMapMode]  = useState("satellite");
  const [locMsg,   setLocMsg]   = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput,setChatInput]= useState("");
  const [chats,    setChats]    = useState([
    {from:"bot", text:"👋 Muli bwanji! I'm your NDU24/7 AI guide.\n\nAsk me about prices, areas, or any listing in Zambia — I'm here 24/7!"}
  ]);
  const [busy, setBusy] = useState(false);
  const chatEndRef = useRef(null);

  const [userProfile, setUserProfile]   = useState(null);
  const [isUserAuthed, setIsUserAuthed] = useState(false);
  const [authBusy, setAuthBusy]         = useState(false);
  const [authError, setAuthError]       = useState(null);

  const [dataSaver, setDataSaver] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingFormOpenFor, setBookingFormOpenFor] = useState(null);
  const [bookingStartDate, setBookingStartDate] = useState("");
  const [bookingMonths, setBookingMonths] = useState("1");
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingMsg, setBookingMsg] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_BOOKINGS, true);
        setBookings(res?.value ? JSON.parse(res.value) : []);
      } catch {
        setBookings([]);
      }
    })();
  }, []);

  async function submitBooking(listing) {
    if (!isUserAuthed) { setNavTab("me"); return; }
    setBookingBusy(true);
    setBookingMsg(null);
    const monthlyBase = parsePriceNumber(listing.price);
    const months = listing.type === "Rent" ? Math.max(1, Number(bookingMonths)||1) : 1;
    const totalEstimate = listing.type === "Rent" ? monthlyBase * months : monthlyBase;
    const newBooking = {
      id: Date.now(),
      listingId: listing.id,
      listingTitle: listing.title,
      listingType: listing.type,
      agentName: listing.agent,
      buyerName: userProfile.name,
      buyerPhone: userProfile.phone,
      startDate: bookingStartDate,
      months: listing.type==="Rent" ? months : null,
      totalEstimate,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    try {
      const res = await window.storage.get(STORAGE_BOOKINGS, true);
      const current = res?.value ? JSON.parse(res.value) : [];
      const next = [...current, newBooking];
      await window.storage.set(STORAGE_BOOKINGS, JSON.stringify(next), true);
      setBookings(next);
      setBookingMsg({ok:true, text:"Reservation request sent! The agent/landlord will confirm and arrange payment with you directly — no payment happens in-app yet."});
    } catch {
      setBookingMsg({ok:false, text:"Couldn't send the request — try again."});
    }
    setBookingBusy(false);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_USER, false);
        if (res?.value) setUserProfile(JSON.parse(res.value));
      } catch {}
      try {
        const res2 = await window.storage.get(STORAGE_DATASAVER, false);
        if (res2?.value) setDataSaver(res2.value === "true");
      } catch {}
    })();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [chats]);

  async function toggleDataSaver() {
    const next = !dataSaver;
    setDataSaver(next);
    try { await window.storage.set(STORAGE_DATASAVER, String(next), false); } catch {}
  }

  async function handleAuthSubmit({ name, phone, password, role }) {
    if (!phone.trim() || !password.trim() || (!userProfile && !name.trim())) {
      setAuthError("Please fill in all fields.");
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (userProfile) {
        if (phone.trim() === userProfile.phone && password === userProfile.password) {
          setIsUserAuthed(true);
        } else {
          setAuthError("Phone or password doesn't match our records.");
        }
      } else {
        const profile = { name: name.trim(), phone: phone.trim(), password, role: role||"buyer", favorites: [] };
        const result = await window.storage.set(STORAGE_USER, JSON.stringify(profile), false);
        if (!result) {
          setAuthError("Could not create your account — try again.");
        } else {
          setUserProfile(profile);
          setIsUserAuthed(true);
        }
      }
    } catch {
      setAuthError("Something went wrong — try again.");
    }
    setAuthBusy(false);
  }

  async function toggleFavorite(id) {
    if (!isUserAuthed) { setNavTab("me"); return; }
    const favs = userProfile.favorites || [];
    const nextFavs = favs.includes(id) ? favs.filter(f=>f!==id) : [...favs, id];
    const nextProfile = { ...userProfile, favorites: nextFavs };
    setUserProfile(nextProfile);
    try { await window.storage.set(STORAGE_USER, JSON.stringify(nextProfile), false); } catch {}
  }

  const shown = listings.filter(p =>
    (filter==="All"   || p.type===filter || (filter==="Available" && p.status==="available")) &&
    (categoryFilter==="All" || p.category===categoryFilter) &&
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  const totalListings = listings.length;
  const verifiedPct = totalListings ? Math.round((listings.filter(l=>l.verified).length/totalListings)*100) : 0;
  const favIds = userProfile?.favorites || [];

  function locateMe() {
    setLocMsg("Locating…");
    if (!navigator.geolocation) {
      setUserPos({lat:-15.4167, lng:28.2833});
      setLocMsg("Demo: Lusaka CBD");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      r => { setUserPos({lat:r.coords.latitude, lng:r.coords.longitude}); setLocMsg("Your live position"); },
      () => { setUserPos({lat:-15.4167, lng:28.2833}); setLocMsg("Demo: Lusaka CBD"); },
      { timeout:7000 }
    );
  }

  function buildListingsSummary() {
    if (!listings.length) return "No live listings currently in the system.";
    return listings.slice(0, 25).map(l =>
      `- ${l.title} [${(CATEGORIES[l.category]||{}).label || "Uncategorized"}]: ${l.price} (${l.type}, ${(STATUS[l.status]||{}).label || l.status}${l.verified ? ", Verified" : ""})`
    ).join("\n");
  }

  function pickMockReply(msg) {
    const lower = msg.toLowerCase();
    const hit = MOCK_REPLIES.find(r => ["kabulonga","woodlands","kitwe","ndola","northmead"].some(k => lower.includes(k) && r.toLowerCase().includes(k)));
    const base = hit || MOCK_REPLIES[Math.floor(Math.random()*MOCK_REPLIES.length)];
    const availableCount = listings.filter(l=>l.status==="available").length;
    return `📊 Right now there are ${listings.length} listings in the system, ${availableCount} marked Available. ${base}`;
  }

  async function sendChat() {
    const m = chatInput.trim();
    if (!m || busy) return;
    setChatInput("");
    setChats(p => [...p, {from:"user", text:m}]);
    setBusy(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6",
          max_tokens:600,
          system:`You are NDU24/7, Zambia's smartest property AI.
LUSAKA areas: Kabulonga (premium K1.5M-K5M+), Rhodes Park (executive), Woodlands (rentals K5k-K14k/mo), Ibex Hill (growing), Northmead (family K8k-K15k/mo), Longacres (CBD offices), Chelstone, Chilenje, Avondale.
COPPERBELT: Ndola (Dag Hammarskjold), Kitwe (Nkana East, Riverside).
OTHERS: Livingstone (tourism), Chipata (Eastern gateway).
Map colours: Green=Available, Orange=Negotiating, Red=Sold, Blue=Vacating Soon.
Be warm, brief, WhatsApp-style. Use K (Kwacha). Zambian friendliness.

CURRENT LIVE LISTINGS (real data — reference these by name and price when relevant to what the person is asking. Do not invent listings that aren't in this list. If nothing in the list matches what they're asking about, say so honestly instead of making something up):
${buildListingsSummary()}`,
          messages: [...chats, {from:"user",text:m}]
            .map(x => ({role: x.from==="user" ? "user" : "assistant", content: x.text})),
        }),
      });
      const d = await res.json();
      const reply = (d?.content||[]).map(b => b?.text||"").join("") || pickMockReply(m);
      setChats(p => [...p, {from:"bot", text:reply}]);
    } catch {
      setChats(p => [...p, {from:"bot", text:pickMockReply(m)}]);
    }
    setBusy(false);
  }

  const NAV = [
    {id:"home",  icon:"⊞", label:"Home"},
    {id:"map",   icon:"◉", label:"Map"},
    {id:"calc",  icon:"🧮", label:"Calc"},
    {id:"saved", icon:"♡", label:"Saved"},
    ...(userProfile?.role==="agent" ? [{id:"agent", icon:"🏷", label:"Agent"}] : []),
    ...(userProfile?.role==="landlord" ? [{id:"agent", icon:"🏠", label:"My Property"}] : []),
    {id:"me",    icon:"◎", label:"Me"},
  ];

  const safeStatus = (s) => STATUS[s] || STATUS.available;

  function waButton(listing, small) {
    const href = waLink(listing.agentPhone, listing);
    const style = small
      ? {background:href?"#25D366":T.bgDeep,color:href?"#fff":T.inkFade,border:href?"none":`1px solid ${T.border}`,borderRadius:11,padding:"10px 14px",fontSize:12,cursor:href?"pointer":"default",textDecoration:"none",display:"inline-flex",alignItems:"center",justifyContent:"center"}
      : {flexShrink:0,background:href?"#25D366":T.bgDeep,color:href?"#fff":T.inkFade,border:href?"none":`1px solid ${T.border}`,borderRadius:11,padding:"11px 15px",fontSize:13,cursor:href?"pointer":"default",textDecoration:"none",display:"inline-flex",alignItems:"center",justifyContent:"center"};
    return href
      ? <a href={href} target="_blank" rel="noopener noreferrer" style={style}>💬 WA</a>
      : <span style={style} title="Agent has no phone number on file">💬 WA</span>;
  }

  function renderFeed() {
    return (
      <>
        <div style={{padding:"10px 18px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div>
              <div style={{fontSize:11,color:T.inkLt,fontFamily:"'Courier New',monospace",marginBottom:2}}>📍 Lusaka, Zambia</div>
              <div style={{display:"flex",alignItems:"baseline",gap:3}}>
                <span style={{fontFamily:"'Palatino Linotype',serif",fontSize:22,fontWeight:"bold",background:`linear-gradient(135deg,${T.goldLt},${T.gold},${T.copper})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:1}}>NDU</span>
                <span style={{fontFamily:"'Courier New',monospace",fontSize:11,color:T.avail,fontWeight:"bold",letterSpacing:1}}>24/7</span>
              </div>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={toggleDataSaver} title="Data Saver: hide property photos to use less data" style={{height:40,borderRadius:20,background:dataSaver?T.avail:T.bgDeep,border:`1px solid ${dataSaver?T.avail:T.border}`,color:dataSaver?"#fff":T.inkMd,fontSize:10,fontFamily:"'Courier New',monospace",fontWeight:"bold",cursor:"pointer",padding:"0 12px",display:"flex",alignItems:"center",gap:5}}>
                📶 {dataSaver ? "Data Saver ON" : "Data Saver"}
              </button>
              <button onClick={()=>setChatOpen(o=>!o)} style={{width:40,height:40,borderRadius:"50%",background:chatOpen?"#075E54":"#128C7E",border:"none",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>💬</button>
              <button onClick={()=>setNavTab("me")} style={{width:40,height:40,borderRadius:"50%",background:`linear-gradient(135deg,${T.gold},${T.copper})`,border:"none",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,cursor:"pointer",flexShrink:0}}>👤</button>
            </div>
          </div>

          <div style={{display:"flex",alignItems:"center",gap:10,background:T.card,border:`1.5px solid ${T.border}`,borderRadius:16,padding:"11px 15px",marginBottom:12,boxShadow:`0 2px 12px ${T.shadow}`}}>
            <span style={{fontSize:15,opacity:0.4}}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search Lusaka, Kitwe, Ndola…"
              style={{flex:1,border:"none",background:"transparent",fontSize:13,color:T.ink,outline:"none",fontFamily:"'Palatino Linotype',serif"}}
            />
            {search && <button onClick={()=>setSearch("")} style={{background:"none",border:"none",color:T.inkFade,cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>}
          </div>

          <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:4,marginBottom:10}}>
            {["All","Sale","Rent","Available"].map(f => (
              <button key={f} onClick={()=>setFilter(f)} style={{
                background: filter===f ? `linear-gradient(135deg,${T.gold},${T.goldDk})` : "transparent",
                color: filter===f ? "#fff" : T.inkMd,
                border:`1.5px solid ${filter===f?T.goldDk:T.border}`,
                borderRadius:20, padding:"6px 15px", fontSize:11, cursor:"pointer",
                fontFamily:"'Courier New',monospace", whiteSpace:"nowrap", transition:"all 0.2s",
              }}>{f}</button>
            ))}
          </div>

          <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:4,marginBottom:14}}>
            <button onClick={()=>setCategoryFilter("All")} style={{
              background: categoryFilter==="All" ? `linear-gradient(135deg,${T.avail},#155C36)` : "transparent",
              color: categoryFilter==="All" ? "#fff" : T.inkMd,
              border:`1.5px solid ${categoryFilter==="All"?"#155C36":T.border}`,
              borderRadius:20, padding:"6px 13px", fontSize:11, cursor:"pointer",
              fontFamily:"'Courier New',monospace", whiteSpace:"nowrap",
            }}>All Types</button>
            {Object.entries(CATEGORIES).map(([k,v]) => (
              <button key={k} onClick={()=>setCategoryFilter(k)} style={{
                background: categoryFilter===k ? `linear-gradient(135deg,${T.avail},#155C36)` : "transparent",
                color: categoryFilter===k ? "#fff" : T.inkMd,
                border:`1.5px solid ${categoryFilter===k?"#155C36":T.border}`,
                borderRadius:20, padding:"6px 13px", fontSize:11, cursor:"pointer",
                fontFamily:"'Courier New',monospace", whiteSpace:"nowrap",
              }}>{v.icon} {v.label}</button>
            ))}
          </div>
        </div>

        <div style={{margin:"0 18px 18px",borderRadius:22,overflow:"hidden",position:"relative",height:172,boxShadow:`0 8px 32px ${T.shadowMd}`}}>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,#0D1F0A,#1A3A10 60%,#0D2A10)"}}/>
          <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 75% 50%,rgba(46,204,113,0.18) 0%,transparent 70%)"}}/>
          <div style={{position:"absolute",top:18,left:18}}>
            <div style={{fontSize:9,color:"rgba(46,204,113,0.85)",fontFamily:"'Courier New',monospace",letterSpacing:2.5,marginBottom:5}}>✦ FEATURED LISTING</div>
            <div style={{fontSize:19,fontWeight:"bold",color:"#fff",fontFamily:"'Palatino Linotype',serif",lineHeight:1.25,marginBottom:5}}>{"5-Bed Mansion\nRhodes Park, Lusaka"}</div>
            <div style={{fontSize:18,color:T.goldLt,fontWeight:"bold",fontFamily:"'Palatino Linotype',serif"}}>K4,800,000</div>
          </div>
          <div style={{position:"absolute",bottom:14,left:18,display:"flex",gap:7}}>
            {["🛏 5","🚿 4","📐 520m²"].map(x=>(
              <div key={x} style={{background:"rgba(255,255,255,0.12)",borderRadius:8,padding:"3px 9px",fontSize:10,color:"#fff"}}>{x}</div>
            ))}
          </div>
          <div style={{position:"absolute",top:16,right:16,fontSize:54}}>🏰</div>
          <button onClick={()=>{const feat=listings.find(l=>l.id===5); if(feat) setSelected(feat);}} style={{position:"absolute",bottom:14,right:16,background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,borderRadius:12,padding:"8px 14px",fontSize:11,color:"#fff",fontWeight:"bold",fontFamily:"'Courier New',monospace",border:"none",cursor:"pointer"}}>View →</button>
        </div>

        <div style={{display:"flex",gap:10,padding:"0 18px",marginBottom:18}}>
          {[[`${totalListings}`,"Listings"],[`${verifiedPct}%`,"Verified"],["24/7","AI Help"]].map(([v,l]) => (
            <div key={l} style={{flex:1,background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 8px",textAlign:"center",boxShadow:`0 2px 8px ${T.shadow}`}}>
              <div style={{fontSize:16,fontWeight:"bold",color:T.gold,fontFamily:"'Palatino Linotype',serif"}}>{v}</div>
              <div style={{fontSize:9,color:T.inkLt,fontFamily:"'Courier New',monospace"}}>{l}</div>
            </div>
          ))}
        </div>

        <div style={{padding:"0 18px",marginBottom:18}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:15,fontWeight:"bold",color:T.ink,fontFamily:"'Palatino Linotype',serif"}}>Neighbourhood Heatmap</div>
            <button onClick={locateMe} style={{background:userPos?T.gold:T.bgDeep,color:userPos?"#fff":T.inkMd,border:`1px solid ${userPos?T.goldDk:T.border}`,borderRadius:8,padding:"5px 11px",fontSize:10,cursor:"pointer",fontFamily:"'Courier New',monospace",fontWeight:"bold"}}>
              {userPos ? "📍 Located" : "📍 Locate Me"}
            </button>
          </div>
          {locMsg && <div style={{fontSize:10,color:T.vac,fontFamily:"'Courier New',monospace",marginBottom:8}}>ℹ {locMsg}</div>}

          <div style={{borderRadius:16,overflow:"hidden",border:`1.5px solid ${T.borderDk}`,boxShadow:`0 6px 24px ${T.shadowMd}`,position:"relative"}}>
            <CanvasMap props={shown} userPos={userPos} selected={selected} onSelect={setSelected} mode={mapMode} dataSaver={dataSaver}/>
            <div style={{position:"absolute",top:10,left:10,display:"flex",borderRadius:10,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,0.4)"}}>
              {[["satellite","🛰 Satellite"],["street","🗺 Street"]].map(([m,lbl]) => (
                <button key={m} onClick={e=>{e.stopPropagation();setMapMode(m);}} style={{
                  background:mapMode===m?"rgba(200,144,26,0.96)":"rgba(10,10,10,0.78)",
                  color:mapMode===m?"#fff":"rgba(255,255,255,0.7)",
                  border:"none", padding:"5px 11px", fontSize:10, cursor:"pointer",
                  fontFamily:"'Courier New',monospace", fontWeight:mapMode===m?"bold":"normal",
                }}>{lbl}</button>
              ))}
            </div>
            <div style={{position:"absolute",top:10,right:10,background:"rgba(8,8,8,0.80)",borderRadius:10,padding:"8px 11px"}}>
              {Object.entries(STATUS).map(([k,v]) => (
                <div key={k} style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:v.dot,flexShrink:0}}/>
                  <span style={{fontSize:9,color:"rgba(255,255,255,0.85)",fontFamily:"'Courier New',monospace"}}>{v.label}</span>
                </div>
              ))}
              {userPos && (
                <div style={{display:"flex",alignItems:"center",gap:5,marginTop:5,paddingTop:5,borderTop:"1px solid rgba(255,255,255,0.1)"}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:"#1E88E5",border:"2px solid #fff",flexShrink:0}}/>
                  <span style={{fontSize:9,color:"#90CAF9",fontFamily:"'Courier New',monospace"}}>You</span>
                </div>
              )}
            </div>
            <div style={{position:"absolute",bottom:5,right:8,fontSize:8,color:"rgba(255,255,255,0.4)",fontFamily:"monospace"}}>
              {mapMode==="satellite" ? "NDU24/7 Satellite View" : "NDU24/7 Street View"} · Lusaka
            </div>
          </div>

          {selected && (
            <div style={{marginTop:12,background:T.card,border:`2px solid ${safeStatus(selected.status).dot}`,borderRadius:16,overflow:"hidden",boxShadow:`0 6px 20px ${T.shadowMd}`}}>
              <Thumb listing={selected} height={130} emojiSize={44} dataSaver={dataSaver}/>
              <div style={{padding:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:"bold",color:T.ink,marginBottom:3}}>{selected.title}</div>
                    <div style={{fontSize:20,color:T.gold,fontWeight:"bold",fontFamily:"'Palatino Linotype',serif"}}>{selected.price}</div>
                  </div>
                  <button onClick={()=>setSelected(null)} style={{background:T.bgDeep,border:`1px solid ${T.border}`,borderRadius:8,padding:"4px 10px",fontSize:12,color:T.inkLt,cursor:"pointer",flexShrink:0}}>✕</button>
                </div>
                <div style={{fontSize:12,color:T.inkMd,lineHeight:1.6,marginBottom:10,padding:"8px 10px",background:T.bg,borderRadius:8}}>{selected.desc}</div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10,flexWrap:"wrap"}}>
                  <div style={{background:safeStatus(selected.status).bg,border:`1px solid ${safeStatus(selected.status).tx}44`,borderRadius:6,padding:"3px 9px",fontSize:10,color:safeStatus(selected.status).tx,fontFamily:"'Courier New',monospace",fontWeight:"bold"}}>
                    <span style={{color:safeStatus(selected.status).dot}}>●</span> {safeStatus(selected.status).label}
                  </div>
                  {selected.verified && <span style={{fontSize:10,color:T.avail,background:"#E6F5EC",border:"1px solid #BDE4CE",borderRadius:5,padding:"2px 7px",fontFamily:"'Courier New',monospace"}}>⭐ VERIFIED</span>}
                  <span style={{fontSize:10,color:selected.listerRole==="landlord"?T.vac:T.copper,background:selected.listerRole==="landlord"?"#E6F0FF":"#FFF3E0",border:`1px solid ${selected.listerRole==="landlord"?"#B8D4F5":"#F5D8A8"}`,borderRadius:5,padding:"2px 7px",fontFamily:"'Courier New',monospace"}}>{selected.listerRole==="landlord"?"🏠 OWNER":"🏷 AGENT"}</span>
                  <span style={{fontSize:11,color:T.inkMd}}>{selected.agent}</span>
                </div>
                {(()=>{
                  const v = aiVal(selected.area,6.5,selected.type,selected.beds);
                  return v ? (
                    <div style={{background:"#F0FAF4",border:"1px solid #BDE4CE",borderRadius:8,padding:"6px 10px",fontSize:11,color:T.avail,fontFamily:"'Courier New',monospace",marginBottom:12}}>
                      🧠 Estimated Value: K{v.toLocaleString()} · {selected.type}
                    </div>
                  ) : null;
                })()}
                {(selected.beds>0||selected.baths>0||selected.area>0) && (
                  <div style={{display:"flex",gap:12,marginBottom:12,flexWrap:"wrap"}}>
                    {selected.beds>0  && <span style={{fontSize:12,color:T.inkMd}}>🛏 {selected.beds} beds</span>}
                    {selected.baths>0 && <span style={{fontSize:12,color:T.inkMd}}>🚿 {selected.baths} baths</span>}
                    {selected.area>0  && <span style={{fontSize:12,color:T.inkMd}}>📐 {selected.area}m²</span>}
                  </div>
                )}
                {bookingFormOpenFor === selected.id && (
                  <div style={{background:T.bg,borderRadius:12,padding:12,marginBottom:9}}>
                    <div style={{fontSize:11,color:T.inkLt,marginBottom:8,lineHeight:1.5}}>⚠ Payment isn't processed in-app yet — once the agent/landlord confirms, they'll arrange payment with you directly (mobile money or bank transfer).</div>
                    <label style={{fontSize:10,color:T.inkLt,fontFamily:"'Courier New',monospace",display:"block",marginBottom:4}}>Preferred Start Date</label>
                    <input type="date" value={bookingStartDate} onChange={e=>setBookingStartDate(e.target.value)} style={{width:"100%",background:"#fff",border:`1.5px solid ${T.border}`,borderRadius:8,padding:"8px 10px",fontSize:12,marginBottom:10,boxSizing:"border-box"}}/>
                    {selected.type==="Rent" && (
                      <>
                        <label style={{fontSize:10,color:T.inkLt,fontFamily:"'Courier New',monospace",display:"block",marginBottom:4}}>Duration (months)</label>
                        <input type="number" min="1" value={bookingMonths} onChange={e=>setBookingMonths(e.target.value)} style={{width:"100%",background:"#fff",border:`1.5px solid ${T.border}`,borderRadius:8,padding:"8px 10px",fontSize:12,marginBottom:10,boxSizing:"border-box"}}/>
                      </>
                    )}
                    <div style={{fontSize:13,color:T.avail,fontWeight:"bold",marginBottom:10}}>
                      Estimated total: K{(parsePriceNumber(selected.price) * (selected.type==="Rent" ? Math.max(1,Number(bookingMonths)||1) : 1)).toLocaleString()}
                    </div>
                    {bookingMsg && <div style={{fontSize:11,color:bookingMsg.ok?T.avail:T.taken,marginBottom:10}}>{bookingMsg.text}</div>}
                    <div style={{display:"flex",gap:8}}>
                      <button onClick={()=>submitBooking(selected)} disabled={bookingBusy} style={{flex:1,background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,color:"#fff",border:"none",borderRadius:10,padding:"10px",fontSize:12,fontWeight:"bold",cursor:"pointer"}}>{bookingBusy?"Sending…":"Confirm Reservation Request"}</button>
                      <button onClick={()=>setBookingFormOpenFor(null)} style={{background:T.bgDeep,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 14px",fontSize:12,cursor:"pointer"}}>Cancel</button>
                    </div>
                  </div>
                )}
                <div style={{display:"flex",gap:9}}>
                  <button onClick={()=>{
                    if (!isUserAuthed) { setNavTab("me"); return; }
                    setBookingFormOpenFor(bookingFormOpenFor===selected.id?null:selected.id); setBookingMsg(null); setBookingStartDate(""); setBookingMonths("1");
                  }} style={{flex:1,background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,color:"#fff",border:"none",borderRadius:11,padding:"11px",fontSize:13,fontWeight:"bold",cursor:"pointer"}}>Reserve</button>
                  {waButton(selected)}
                  <button onClick={()=>toggleFavorite(selected.id)} style={{background:favIds.includes(selected.id)?"#FDECEC":T.bgDeep,border:`1px solid ${favIds.includes(selected.id)?"#F5C6C6":T.border}`,color:favIds.includes(selected.id)?T.taken:T.inkLt,borderRadius:11,padding:"11px 12px",fontSize:13,cursor:"pointer"}}>{favIds.includes(selected.id)?"♥":"♡"}</button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{padding:"0 18px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13}}>
            <div style={{fontSize:15,fontWeight:"bold",color:T.ink,fontFamily:"'Palatino Linotype',serif"}}>Latest Properties</div>
            <div onClick={()=>{setFilter("All"); setSearch("");}} style={{fontSize:11,color:T.gold,fontFamily:"'Courier New',monospace",cursor:"pointer"}}>See All →</div>
          </div>
          {shown.length === 0 && (
            <div style={{textAlign:"center",padding:"30px 0",color:T.inkFade,fontFamily:"'Palatino Linotype',serif",fontSize:14}}>
              No properties match your search.
            </div>
          )}
          {shown.map(p => {
            const st = safeStatus(p.status);
            const v  = aiVal(p.area, 6.5, p.type, p.beds);
            const isFav = favIds.includes(p.id);
            return (
              <div key={p.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:20,marginBottom:15,overflow:"hidden",boxShadow:`0 3px 14px ${T.shadow}`}}>
                <div style={{position:"relative"}}>
                  <Thumb listing={p} dataSaver={dataSaver}/>
                  <div style={{position:"absolute",top:10,left:10,background:st.bg,border:`1px solid ${st.tx}44`,borderRadius:8,padding:"3px 10px",fontSize:9,color:st.tx,fontFamily:"'Courier New',monospace",fontWeight:"bold"}}>
                    <span style={{color:st.dot}}>●</span> {st.label}
                  </div>
                  <div style={{position:"absolute",top:10,right:10,background:"rgba(253,250,246,0.94)",border:`1px solid ${T.border}`,borderRadius:8,padding:"3px 10px",fontSize:9,color:T.inkMd,fontFamily:"'Courier New',monospace"}}>{p.type}</div>
                </div>
                <div style={{padding:"13px 15px"}}>
                  <div style={{fontSize:13,fontWeight:"bold",color:T.ink,marginBottom:3}}>{p.title}</div>
                  <div style={{fontSize:19,color:T.gold,fontWeight:"bold",fontFamily:"'Palatino Linotype',serif",marginBottom:v?8:10}}>{p.price}</div>
                  {v && <div style={{background:"#F0FAF4",border:"1px solid #BDE4CE",borderRadius:8,padding:"5px 10px",fontSize:10,color:T.avail,fontFamily:"'Courier New',monospace",marginBottom:10}}>🧠 Est: K{v.toLocaleString()} · {p.type}</div>}
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>{setSelected(p);}} style={{flex:1,background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,color:"#fff",border:"none",borderRadius:11,padding:"10px",fontSize:12,fontWeight:"bold",cursor:"pointer"}}>View on Map</button>
                    {waButton(p, true)}
                    <button onClick={()=>toggleFavorite(p.id)} style={{background:isFav?"#FDECEC":T.bgDeep,border:`1px solid ${isFav?"#F5C6C6":T.border}`,color:isFav?T.taken:T.inkLt,borderRadius:11,padding:"10px 12px",fontSize:12,cursor:"pointer"}}>{isFav?"♥":"♡"}</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  function renderSaved() {
    if (!isUserAuthed) {
      return (
        <div style={{padding:"60px 22px",textAlign:"center"}}>
          <div style={{fontSize:40,marginBottom:12}}>🔒</div>
          <div style={{fontSize:15,fontWeight:"bold",color:T.ink,marginBottom:8,fontFamily:"'Palatino Linotype',serif"}}>Log in to see saved properties</div>
          <div style={{fontSize:12,color:T.inkLt,marginBottom:20}}>Your favourites are kept on your account.</div>
          <button onClick={()=>setNavTab("me")} style={{background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,border:"none",borderRadius:12,padding:"10px 22px",color:"#fff",fontWeight:"bold",fontSize:13,cursor:"pointer"}}>Go to Log In</button>
        </div>
      );
    }
    const favs = listings.filter(l => favIds.includes(l.id));
    return (
      <div style={{padding:"20px 18px"}}>
        <div style={{fontSize:15,fontWeight:"bold",color:T.ink,marginBottom:14,fontFamily:"'Palatino Linotype',serif"}}>Saved Properties ({favs.length})</div>
        {favs.length===0 && <div style={{textAlign:"center",padding:30,color:T.inkFade,fontSize:13}}>No favourites yet — tap the heart on any listing.</div>}
        {favs.map(p => (
          <div key={p.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:14,marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{fontSize:13,fontWeight:"bold",color:T.ink}}>{p.title}</div>
              <div style={{fontSize:15,color:T.gold,fontWeight:"bold",fontFamily:"'Palatino Linotype',serif"}}>{p.price}</div>
            </div>
            <button onClick={()=>toggleFavorite(p.id)} style={{background:"#FDECEC",border:"1px solid #F5C6C6",color:T.taken,borderRadius:10,padding:"8px 10px",cursor:"pointer"}}>♥</button>
          </div>
        ))}
      </div>
    );
  }

  function renderMe() {
    if (!isUserAuthed) {
      return <UserAuth hasAccount={!!userProfile} onSubmit={handleAuthSubmit} busy={authBusy} error={authError}/>;
    }
    return (
      <div style={{padding:"30px 22px",textAlign:"center"}}>
        <div style={{width:70,height:70,borderRadius:"50%",background:`linear-gradient(135deg,${T.gold},${T.copper})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 14px"}}>👤</div>
        <div style={{fontSize:17,fontWeight:"bold",color:T.ink,fontFamily:"'Palatino Linotype',serif"}}>{userProfile.name}</div>
        <div style={{fontSize:12,color:T.inkLt,marginBottom:6}}>{userProfile.phone}</div>
        <div style={{display:"inline-block",background:userProfile.role==="agent"?"#FFF0E6":userProfile.role==="landlord"?"#E6F0FF":"#E6F5EC",color:userProfile.role==="agent"?T.neg:userProfile.role==="landlord"?T.vac:T.avail,borderRadius:8,padding:"3px 10px",fontSize:10,fontFamily:"'Courier New',monospace",marginBottom:20}}>
          {userProfile.role==="agent" ? "🏷 PROPERTY AGENT" : userProfile.role==="landlord" ? "🏠 PROPERTY OWNER" : "🙋 BUYER / TENANT"}
        </div>
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14,marginBottom:20,fontSize:12,color:T.inkMd,textAlign:"left"}}>
          ♥ {(userProfile.favorites||[]).length} saved properties
        </div>
        {userProfile.role==="buyer" && (
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14,marginBottom:20,fontSize:12,color:T.inkMd,textAlign:"left"}}>
            <div style={{fontWeight:"bold",marginBottom:8}}>My Reservation Requests</div>
            {bookings.filter(b=>b.buyerPhone===userProfile.phone).length===0 && <div style={{color:T.inkFade,fontSize:11}}>None yet.</div>}
            {bookings.filter(b=>b.buyerPhone===userProfile.phone).map(b=>(
              <div key={b.id} style={{marginBottom:8,paddingBottom:8,borderBottom:`1px solid ${T.border}`}}>
                <div style={{fontWeight:"bold"}}>{b.listingTitle}</div>
                <div style={{fontSize:10,color:T.inkLt}}>K{b.totalEstimate.toLocaleString()} · {b.status==="pending"?"⏳ Pending":b.status==="confirmed"?"✅ Confirmed":"❌ Declined"}</div>
              </div>
            ))}
          </div>
        )}
        <button onClick={()=>setIsUserAuthed(false)} style={{background:T.bgDeep,border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 24px",color:T.inkMd,fontSize:13,cursor:"pointer"}}>Log Out</button>
      </div>
    );
  }

  function renderAgentTab() {
    if (!isUserAuthed) return <UserAuth hasAccount={!!userProfile} onSubmit={handleAuthSubmit} busy={authBusy} error={authError}/>;
    return (
      <AgentDashboard
        listings={listings}
        agentName={userProfile.name}
        agentPhone={userProfile.phone}
        listerRole={userProfile.role}
        onSave={onSaveListing}
        onDelete={onDeleteListing}
        saving={listingSaving}
        saveError={listingSaveError}
      />
    );
  }

  return (
    <div style={{position:"absolute",inset:0,background:T.bg,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:T.bg,padding:"11px 20px 4px",display:"flex",justifyContent:"space-between",alignItems:"center",position:"relative"}}>
        <div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:120,height:12,background:"#1C1C1E",borderRadius:"0 0 10px 10px"}}/>
        <span style={{fontSize:11,fontWeight:"bold",color:T.ink,fontFamily:"monospace"}}>9:41</span>
        <div style={{display:"flex",gap:5,fontSize:10,color:T.ink}}>●●●● WiFi 🔋</div>
      </div>

      <div style={{flex:1,overflowY:"auto",paddingBottom:70}}>
        {navTab==="saved" ? renderSaved() : navTab==="me" ? renderMe() : navTab==="agent" ? renderAgentTab() : navTab==="calc" ? <BondCalculator/> : renderFeed()}
      </div>

      {chatOpen && (
        <div style={{position:"absolute",bottom:66,left:0,right:0,background:"#fff",borderRadius:"22px 22px 0 0",boxShadow:"0 -8px 44px rgba(0,0,0,0.16)",zIndex:60,display:"flex",flexDirection:"column",maxHeight:"64%",overflow:"hidden"}}>
          <div style={{background:"#075E54",padding:"13px 16px",borderRadius:"22px 22px 0 0",display:"flex",gap:10,alignItems:"center"}}>
            <Logo size={28} dark/>
            <div>
              <div style={{fontSize:13,fontWeight:"bold",color:"#fff"}}>NDU AI Property Guide</div>
              <div style={{fontSize:9,color:"#9FE1D0",fontFamily:"'Courier New',monospace"}}>ZAMBIA REAL ESTATE EXPERT · 24/7</div>
            </div>
            <button onClick={()=>setChatOpen(false)} style={{marginLeft:"auto",background:"none",border:"none",color:"rgba(255,255,255,0.7)",fontSize:24,cursor:"pointer",lineHeight:1}}>×</button>
          </div>
          <div style={{background:"#ECE5DD",padding:"12px 10px",flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:8,minHeight:140}}>
            {chats.map((m,i) => (
              <div key={i} style={{display:"flex",justifyContent:m.from==="user"?"flex-end":"flex-start"}}>
                <div style={{background:m.from==="user"?"#DCF8C6":"#fff",color:"#111",borderRadius:m.from==="user"?"14px 14px 3px 14px":"14px 14px 14px 3px",padding:"9px 13px",maxWidth:"82%",fontSize:12,lineHeight:1.58,fontFamily:"sans-serif",whiteSpace:"pre-wrap"}}>{m.text}</div>
              </div>
            ))}
            {busy && <div style={{display:"flex"}}><div style={{background:"#fff",borderRadius:"14px 14px 14px 3px",padding:"10px 15px",color:"#aaa",fontSize:13}}>● ● ●</div></div>}
            <div ref={chatEndRef}/>
          </div>
          <div style={{background:"#F0F0F0",padding:"9px 11px",display:"flex",gap:7}}>
            <input value={chatInput} onChange={e=>setChatInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&sendChat()}
              placeholder="Ask about any area in Zambia…"
              style={{flex:1,background:"#fff",border:"none",borderRadius:22,padding:"10px 14px",fontSize:12,outline:"none",color:"#111",fontFamily:"sans-serif"}}
            />
            <button onClick={sendChat} disabled={busy} style={{background:"#128C7E",color:"#fff",border:"none",borderRadius:"50%",width:40,height:40,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>➤</button>
          </div>
        </div>
      )}

      <div style={{position:"absolute",bottom:0,left:0,right:0,background:T.card,borderTop:`1px solid ${T.border}`,display:"flex",paddingBottom:10,boxShadow:`0 -4px 22px ${T.shadow}`}}>
        {NAV.map(n => (
          <button key={n.id} onClick={()=>setNavTab(n.id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",padding:"10px 0 4px",background:"transparent",border:"none",cursor:"pointer"}}>
            <div style={{fontSize:21,marginBottom:2,opacity:navTab===n.id?1:0.32,transition:"opacity 0.2s"}}>{n.icon}</div>
            <div style={{fontSize:9,fontFamily:"'Courier New',monospace",color:navTab===n.id?T.gold:T.inkFade,fontWeight:navTab===n.id?"bold":"normal"}}>{n.label}</div>
            {navTab===n.id && <div style={{width:22,height:2.5,background:T.gold,borderRadius:2,marginTop:3}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── AGENT DASHBOARD — scoped to the logged-in agent's own listings.
   New agent listings are unverified until an admin approves them.
   Agent's WhatsApp number is pulled from their account automatically. ── */
function agentEmptyForm() {
  return { title:"", price:"", type:"Sale", status:"available", beds:"0", baths:"0", area:"0", desc:"", image:"" };
}

function AgentDashboard({ listings, agentName, agentPhone, listerRole, onSave, onDelete, saving, saveError }) {
  const [form, setForm] = useState(agentEmptyForm());
  const [editingId, setEditingId] = useState(null);
  const mine = listings.filter(l => l.agent === agentName);
  const isLandlord = listerRole === "landlord";
  const heading = isLandlord ? "My Property" : "Agent Dashboard";
  const badgeWord = isLandlord ? "owner" : "agent";

  const [bookings, setBookings] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_BOOKINGS, true);
        setBookings(res?.value ? JSON.parse(res.value) : []);
      } catch { setBookings([]); }
    })();
  }, []);
  const myListingIds = mine.map(l=>l.id);
  const myBookings = bookings.filter(b => myListingIds.includes(b.listingId));

  async function updateBookingStatus(id, status) {
    const next = bookings.map(b => b.id===id ? {...b, status} : b);
    setBookings(next);
    try { await window.storage.set(STORAGE_BOOKINGS, JSON.stringify(next), true); } catch {}
  }

  function startEdit(l) {
    setEditingId(l.id);
    setForm({ title:l.title, price:l.price, type:l.type, status:l.status, beds:String(l.beds), baths:String(l.baths), area:String(l.area), desc:l.desc, image:l.image||"" });
  }
  function cancelEdit() { setEditingId(null); setForm(agentEmptyForm()); }

  async function submit() {
    if (!form.title.trim() || !form.price.trim()) return;
    const ids = listings.map(l=>l.id);
    const id = editingId ?? (ids.length ? Math.max(...ids)+1 : 1);
    const existing = listings.find(l=>l.id===id);
    const trimmedImage = form.image.trim();
    const imageHash = trimmedImage
      ? (trimmedImage === existing?.image ? existing?.imageHash : await computeImageHash(trimmedImage))
      : null;
    onSave({
      id,
      lat: existing?.lat ?? -15.416,
      lng: existing?.lng ?? 28.283,
      title: form.title.trim(),
      price: form.price.trim(),
      type: form.type,
      status: form.status,
      agent: agentName,
      agentPhone: agentPhone || existing?.agentPhone || "",
      listerRole: listerRole || "agent",
      verified: existing ? existing.verified : false,
      beds: Number(form.beds)||0,
      baths: Number(form.baths)||0,
      area: Number(form.area)||0,
      desc: form.desc.trim(),
      image: trimmedImage,
      imageHash,
    });
    cancelEdit();
  }

  const inputStyle = {width:"100%",background:"#fff",border:`1.5px solid ${T.border}`,borderRadius:10,padding:"10px 12px",color:T.ink,fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box"};
  const labelStyle = {fontSize:10,color:T.inkLt,fontFamily:"'Courier New',monospace",marginBottom:4,display:"block"};

  return (
    <div style={{padding:"20px 18px 30px"}}>
      <div style={{fontSize:15,fontWeight:"bold",color:T.ink,marginBottom:4,fontFamily:"'Palatino Linotype',serif"}}>{heading}</div>
      <div style={{fontSize:11,color:T.inkLt,marginBottom:16}}>New listings show as "{badgeWord}"-listed and need admin approval before showing a Verified badge. Buyers will reach you on WhatsApp at {agentPhone||"(no phone on file)"}.</div>

      {saveError && <div style={{background:"#FDECEC",border:"1px solid #F5C6C6",borderRadius:8,padding:"8px 12px",marginBottom:14,color:T.taken,fontSize:12}}>⚠ {saveError}</div>}

      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:16,marginBottom:20}}>
        <div style={{fontSize:12,fontWeight:"bold",color:T.ink,marginBottom:12}}>{editingId ? `Editing Listing #${editingId}` : "Add New Listing"}</div>
        <div style={{marginBottom:10}}><label style={labelStyle}>Title</label><input style={inputStyle} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. 2-Bed Flat, Woodlands"/></div>
        <div style={{marginBottom:10}}><label style={labelStyle}>Price</label><input style={inputStyle} value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} placeholder="e.g. K7,500/mo"/></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div>
            <label style={labelStyle}>Type</label>
            <select style={inputStyle} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              <option value="Sale">Sale</option><option value="Rent">Rent</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:10}}>
          <div><label style={labelStyle}>Beds</label><input type="number" min="0" style={inputStyle} value={form.beds} onChange={e=>setForm(f=>({...f,beds:e.target.value}))}/></div>
          <div><label style={labelStyle}>Baths</label><input type="number" min="0" style={inputStyle} value={form.baths} onChange={e=>setForm(f=>({...f,baths:e.target.value}))}/></div>
          <div><label style={labelStyle}>Area (m²)</label><input type="number" min="0" style={inputStyle} value={form.area} onChange={e=>setForm(f=>({...f,area:e.target.value}))}/></div>
        </div>
        <div style={{marginBottom:10}}><label style={labelStyle}>Image URL (optional)</label><input style={inputStyle} value={form.image} onChange={e=>setForm(f=>({...f,image:e.target.value}))} placeholder="https://…"/></div>
        <div style={{marginBottom:14}}><label style={labelStyle}>Description</label><textarea style={{...inputStyle,resize:"vertical",minHeight:56}} value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))}/></div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={submit} disabled={saving} style={{flex:1,background:`linear-gradient(135deg,${T.gold},${T.goldDk})`,border:"none",borderRadius:10,padding:"11px",color:"#fff",fontWeight:"bold",fontSize:13,cursor:saving?"default":"pointer",opacity:saving?0.6:1}}>
            {saving ? "Saving…" : editingId ? "Save Changes" : "Add Listing"}
          </button>
          {editingId && <button onClick={cancelEdit} style={{background:T.bgDeep,border:`1px solid ${T.border}`,borderRadius:10,padding:"11px 16px",color:T.inkMd,fontSize:13,cursor:"pointer"}}>Cancel</button>}
        </div>
      </div>

      <div style={{fontSize:12,fontWeight:"bold",color:T.ink,marginBottom:10}}>Reservation Requests ({myBookings.filter(b=>b.status==="pending").length} pending)</div>
      {myBookings.length===0 && <div style={{textAlign:"center",padding:16,color:T.inkFade,fontSize:12,marginBottom:20}}>No requests yet.</div>}
      {myBookings.map(b => (
        <div key={b.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 14px",marginBottom:8}}>
          <div style={{fontSize:12,fontWeight:"bold",color:T.ink}}>{b.listingTitle}</div>
          <div style={{fontSize:11,color:T.inkLt,marginBottom:6}}>{b.buyerName} · {b.buyerPhone} · K{b.totalEstimate.toLocaleString()}{b.months?` · ${b.months} mo`:""}{b.startDate?` · from ${b.startDate}`:""}</div>
          {b.status==="pending" ? (
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>updateBookingStatus(b.id,"confirmed")} style={{flex:1,background:"#E6F5EC",border:"1px solid #BDE4CE",borderRadius:8,padding:"7px",color:T.avail,fontSize:11,fontWeight:"bold",cursor:"pointer"}}>Confirm</button>
              <button onClick={()=>updateBookingStatus(b.id,"declined")} style={{flex:1,background:"#FDECEC",border:"1px solid #F5C6C6",borderRadius:8,padding:"7px",color:T.taken,fontSize:11,cursor:"pointer"}}>Decline</button>
            </div>
          ) : (
            <div style={{fontSize:11,fontWeight:"bold",color:b.status==="confirmed"?T.avail:T.taken}}>{b.status==="confirmed"?"✅ Confirmed":"❌ Declined"}</div>
          )}
        </div>
      ))}

      <div style={{fontSize:12,fontWeight:"bold",color:T.ink,marginBottom:10,marginTop:22}}>My Listings ({mine.length})</div>
      {mine.map(l => {
        const st = STATUS[l.status] || STATUS.available;
        return (
          <div key={l.id} style={{background:T.card,border:`1px solid ${T.border}`,borderLeft:`3px solid ${st.dot}`,borderRadius:"0 12px 12px 0",padding:"12px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
            <div style={{flex:1,minWidth:150}}>
              <div style={{fontSize:12,fontWeight:"bold",color:T.ink}}>{l.title} {l.verified ? <span style={{color:T.avail,fontSize:10}}>⭐ Verified</span> : <span style={{color:T.neg,fontSize:10}}>⏳ Pending review</span>}</div>
              <div style={{fontSize:10,color:T.inkLt}}>{l.price} · {st.label}</div>
            </div>
            <button onClick={()=>startEdit(l)} style={{background:"#FFF3E0",border:"1px solid #F5D8A8",borderRadius:8,padding:"5px 11px",color:T.copper,fontSize:10,cursor:"pointer"}}>Edit</button>
            <button onClick={()=>onDelete(l.id)} style={{background:"#FDECEC",border:"1px solid #F5C6C6",borderRadius:8,padding:"5px 11px",color:T.taken,fontSize:10,cursor:"pointer"}}>Delete</button>
          </div>
        );
      })}
      {mine.length===0 && <div style={{textAlign:"center",padding:24,color:T.inkFade,fontSize:12}}>No listings yet — add your first one above.</div>}
    </div>
  );
}

/* ── PHONE SHELL ── */
function Phone({ children }) {
  const leftBtns  = [{t:118,h:38},{t:166,h:62},{t:238,h:62}];
  const rightBtns = [{t:160,h:82}];
  return (
    <div style={{width:375,height:812,background:"#1C1C1E",borderRadius:54,padding:"14px 8px",boxShadow:"0 50px 120px rgba(0,0,0,0.65),0 0 0 1.5px #2C2C2E,inset 0 0 0 1px #3A3A3C",position:"relative",flexShrink:0}}>
      {leftBtns.map((b,i) => (
        <div key={`L${i}`} style={{position:"absolute",left:-3,top:b.t,width:3,height:b.h,background:"#2A2A2C",borderRadius:"2px 0 0 2px"}}/>
      ))}
      {rightBtns.map((b,i) => (
        <div key={`R${i}`} style={{position:"absolute",right:-3,top:b.t,width:3,height:b.h,background:"#2A2A2C",borderRadius:"0 2px 2px 0"}}/>
      ))}
      <div style={{width:"100%",height:"100%",background:"#000",borderRadius:44,overflow:"hidden",position:"relative"}}>
        <div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:126,height:34,background:"#1C1C1E",borderRadius:"0 0 20px 20px",zIndex:25,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          <div style={{width:12,height:12,borderRadius:"50%",background:"#2A2A2C",border:"1px solid #333"}}/>
          <div style={{width:6,height:6,borderRadius:"50%",background:"#111"}}/>
        </div>
        <div style={{position:"absolute",inset:0}}>{children}</div>
      </div>
    </div>
  );
}

/* ── APP FLOW ── */
function AppFlow({ id, listings, onSaveListing, onDeleteListing, listingSaving, listingSaveError }) {
  const [screen, setScreen] = useState("splash");
  return (
    <Phone>
      {screen==="splash"   && <Splash      onDone={()=>setScreen("onboard")}/>}
      {screen==="onboard"  && <Onboarding  onDone={()=>setScreen("home")}/>}
      {screen==="home"     && <HomeScreen listings={listings} onSaveListing={onSaveListing} onDeleteListing={onDeleteListing} listingSaving={listingSaving} listingSaveError={listingSaveError}/>}
    </Phone>
  );
}

/* ── ADMIN LOGIN — authenticates against a team of department accounts ── */
function AdminLogin({ admins, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  function submit() {
    const match = admins.find(a => a.username === username && a.password === password);
    if (match) {
      setError(null);
      onLogin(match);
    } else {
      setError("Incorrect username or password.");
    }
  }

  const inputStyle = {width:"100%",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,padding:"10px 12px",color:"#fff",fontSize:13,outline:"none",boxSizing:"border-box"};

  return (
    <div style={{maxWidth:340,margin:"60px auto",padding:"0 20px"}}>
      <div style={{textAlign:"center",marginBottom:20}}>
        <div style={{fontSize:34,marginBottom:8}}>🔐</div>
        <div style={{fontSize:16,fontWeight:"bold",color:"#fff"}}>Team Login</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>Back Office access is restricted by department</div>
      </div>
      {error && <div style={{background:"rgba(176,32,32,0.15)",border:"1px solid rgba(176,32,32,0.4)",borderRadius:8,padding:"8px 12px",marginBottom:12,color:"#FF8A80",fontSize:12}}>{error}</div>}
      <div style={{marginBottom:10}}>
        <label style={{fontSize:10,color:"rgba(255,255,255,0.45)",display:"block",marginBottom:4}}>Username</label>
        <input style={inputStyle} value={username} onChange={e=>setUsername(e.target.value)}/>
      </div>
      <div style={{marginBottom:16}}>
        <label style={{fontSize:10,color:"rgba(255,255,255,0.45)",display:"block",marginBottom:4}}>Password</label>
        <input type="password" style={inputStyle} value={password} onChange={e=>setPassword(e.target.value)}/>
      </div>
      <button onClick={submit} style={{width:"100%",background:"linear-gradient(135deg,#C8901A,#A8720E)",border:"none",borderRadius:10,padding:"11px",color:"#fff",fontWeight:"bold",fontSize:13,cursor:"pointer"}}>Log In</button>
      <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",textAlign:"center",marginTop:14,lineHeight:1.7}}>
        Demo accounts:<br/>
        admin / admin123 (Super Admin)<br/>
        verify / verify123 (Verification)<br/>
        support / support123 (Support)<br/>
        finance / finance123 (Finance)<br/>
        sales / sales123 (Sales)<br/>
        legal / legal123 (Legal)
      </div>
    </div>
  );
}

const DEPARTMENTS = {
  superadmin:  {label:"Super Admin",  color:"#C8901A"},
  verification:{label:"Verification", color:"#1B7F4A"},
  support:     {label:"Support",      color:"#1565A8"},
  finance:     {label:"Finance",      color:"#7B1FA2"},
  sales:       {label:"Sales",        color:"#0891B2"},
  legal:       {label:"Legal",        color:"#6D28D9"},
};

/* ── SALES PIPELINE — read-only view derived from existing listing
   statuses. No fake CRM here; just honest numbers from real data. ── */
function SalesPipeline({ listings }) {
  const byStatus = {};
  Object.keys(STATUS).forEach(k => byStatus[k] = listings.filter(l=>l.status===k).length);
  const byType = { Sale: listings.filter(l=>l.type==="Sale").length, Rent: listings.filter(l=>l.type==="Rent").length };
  const negotiating = listings.filter(l=>l.status==="negotiating");

  return (
    <div>
      <div style={{fontSize:13,fontWeight:"bold",color:"#fff",marginBottom:4}}>Sales Pipeline</div>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:18}}>Derived from current listing statuses — there's no separate lead/CRM system yet, so this is your real pipeline view for now.</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:10,marginBottom:20}}>
        {Object.entries(STATUS).map(([k,v]) => (
          <div key={k} style={{background:v.dot+"14",border:`1px solid ${v.dot}44`,borderRadius:10,padding:"12px 8px",textAlign:"center"}}>
            <div style={{fontSize:20,fontWeight:"bold",color:v.dot}}>{byStatus[k]}</div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.5)",fontFamily:"'Courier New',monospace"}}>{v.label}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:10,marginBottom:24}}>
        <div style={{flex:1,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,padding:12,textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:"bold",color:"#E8B84A"}}>{byType.Sale}</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>For Sale</div>
        </div>
        <div style={{flex:1,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,padding:12,textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:"bold",color:"#E8B84A"}}>{byType.Rent}</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>For Rent</div>
        </div>
      </div>
      <div style={{fontSize:12,fontWeight:"bold",color:"#fff",marginBottom:10}}>Active Negotiations ({negotiating.length})</div>
      {negotiating.length===0 && <div style={{color:"rgba(255,255,255,0.3)",fontSize:12,textAlign:"center",padding:20}}>None right now.</div>}
      {negotiating.map(l => (
        <div key={l.id} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderLeft:"3px solid #FF8C00",borderRadius:"0 8px 8px 0",padding:"10px 12px",marginBottom:8}}>
          <div style={{fontSize:12,fontWeight:"bold",color:"#fff"}}>{l.title}</div>
          <div style={{fontSize:11,color:"rgba(255,255,255,0.4)"}}>{l.price} · {l.agent}</div>
        </div>
      ))}
    </div>
  );
}

/* ── LEGAL ASSISTANT ──
   Internal-staff-only tool. This is a general-knowledge assistant,
   NOT a licensed lawyer, and must never be presented as one — Claude's
   knowledge of Zambian statutes may be incomplete or outdated. The
   "knowledge notes" section below is an editable reference library
   the legal department can grow over time — that's a real, honest
   substitute for "the AI learning," not actual model retraining,
   which isn't something buildable here. */
function LegalAssistant({ canEditNotes }) {
  const [notes, setNotes] = useState("");
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);
  const [chats, setChats] = useState([
    {from:"bot", text:"I'm an internal legal-research assistant — I can help explain general Zambian property, tenancy, and land law concepts, and flag things worth checking. I'm not a licensed lawyer and can't give binding legal advice. Always have a licensed Zambian lawyer review anything before it's used in a real contract or dispute."}
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("ndu247-legal-notes-v1", true);
        setNotes(res?.value || "");
      } catch {}
      setNotesLoaded(true);
    })();
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({behavior:"smooth"}); }, [chats]);

  async function saveNotes() {
    setNotes(notesDraft);
    setEditingNotes(false);
    try { await window.storage.set("ndu247-legal-notes-v1", notesDraft, true); } catch {}
  }

  async function send() {
    const m = input.trim();
    if (!m || busy) return;
    setInput("");
    setChats(p=>[...p, {from:"user", text:m}]);
    setBusy(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6",
          max_tokens:700,
          system:`You are an internal legal-research assistant for NDU24/7, a Zambian property platform. You are speaking to internal staff only, never customers.
You are NOT a licensed lawyer. You do not give binding legal advice. For anything that will affect a real contract, tenancy dispute, or compliance decision, explicitly recommend the team consult a licensed Zambian lawyer before acting.
Focus on general concepts: typical Zambian tenancy agreement structure, land law basics (customary vs statutory land), PACRA/ZRA compliance touchpoints, general dispute-resolution process. Be explicit when something may be outdated or jurisdiction-specific and needs verification.
Internal team notes to consider (may be empty): ${notes || "(none yet)"}`,
          messages: [...chats, {from:"user",text:m}].map(x=>({role:x.from==="user"?"user":"assistant", content:x.text})),
        }),
      });
      const d = await res.json();
      const reply = (d?.content||[]).map(b=>b?.text||"").join("") || "⚠ Couldn't reach the assistant — as a fallback: for anything binding, consult a licensed Zambian lawyer before proceeding.";
      setChats(p=>[...p, {from:"bot", text:reply}]);
    } catch {
      setChats(p=>[...p, {from:"bot", text:"⚠ Connection issue. Fallback reminder: for anything binding, consult a licensed Zambian lawyer before proceeding."}]);
    }
    setBusy(false);
  }

  return (
    <div>
      <div style={{fontSize:13,fontWeight:"bold",color:"#fff",marginBottom:4}}>Legal Assistant (Internal Use Only)</div>
      <div style={{background:"rgba(109,40,217,0.12)",border:"1px solid rgba(109,40,217,0.35)",borderRadius:10,padding:"10px 12px",fontSize:11,color:"#C4A8F0",marginBottom:16,lineHeight:1.6}}>
        ⚠ Not a licensed lawyer. General information only — verify anything binding with a real Zambian lawyer before acting on it. Never share this tool's output with customers as legal advice.
      </div>

      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:14,marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div style={{fontSize:12,fontWeight:"bold",color:"#fff"}}>Team Knowledge Notes</div>
          {canEditNotes && !editingNotes && <button onClick={()=>{setNotesDraft(notes); setEditingNotes(true);}} style={{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:6,padding:"4px 10px",color:"rgba(255,255,255,0.7)",fontSize:10,cursor:"pointer"}}>Edit</button>}
        </div>
        {editingNotes ? (
          <>
            <textarea value={notesDraft} onChange={e=>setNotesDraft(e.target.value)} style={{width:"100%",minHeight:100,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,padding:10,color:"#fff",fontSize:12,resize:"vertical",boxSizing:"border-box"}} placeholder="Add reference notes, past precedents, or internal policy the assistant should consider…"/>
            <div style={{display:"flex",gap:8,marginTop:8}}>
              <button onClick={saveNotes} style={{background:"linear-gradient(135deg,#6D28D9,#4C1D95)",border:"none",borderRadius:8,padding:"6px 14px",color:"#fff",fontSize:11,cursor:"pointer"}}>Save</button>
              <button onClick={()=>setEditingNotes(false)} style={{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,padding:"6px 14px",color:"rgba(255,255,255,0.6)",fontSize:11,cursor:"pointer"}}>Cancel</button>
            </div>
          </>
        ) : (
          <div style={{fontSize:12,color:"rgba(255,255,255,0.5)",whiteSpace:"pre-wrap"}}>{notesLoaded ? (notes || "No notes added yet.") : "Loading…"}</div>
        )}
      </div>

      <div style={{background:"#0D0D14",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,overflow:"hidden"}}>
        <div style={{padding:"12px 14px",maxHeight:280,overflowY:"auto",display:"flex",flexDirection:"column",gap:8}}>
          {chats.map((m,i)=>(
            <div key={i} style={{display:"flex",just
