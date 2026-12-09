// Congregations (Constitution Article 8: Region → District → Division → Branch).
// TERIn's congregations gather in "Revival Camps" (never "Revival Church"). Every camp meets on
// Sunday 9:00 AM – 1:00 PM and for fellowship on Friday 2:00 PM – 5:00 PM (confirmed Dec 2026).
// Regions and their chairpersons are confirmed (Dec 2026); chairpersons' names come from
// src/_settings/leaders.json. The REVIVAL CAMPS below are still SAMPLE placeholders: replace them with
// the list from TERIn's strategic plan, then set `confirmed: true` so each camp is also published as
// Church structured data for Google.
// lat/lng: decimal degrees (in Google Maps, press and hold a place and copy the two numbers).
import { readFileSync } from "node:fs";
import { regionNames, campName } from "../_config/regions.js";

const leaders = JSON.parse(readFileSync(new URL("../_settings/leaders.json", import.meta.url), "utf8"));
const settings = JSON.parse(readFileSync(new URL("../_settings/site.json", import.meta.url), "utf8"));

const gs = leaders.executive.find((p) => p.role === "General Secretary") || {};
const phone = ""; // TBC: each camp leader's phone or WhatsApp (empty: visitors are sent to the head office)

// The same meeting times in every Revival Camp
const sunday = { day: "Sunday", label: "Service", time: "9:00 AM – 1:00 PM" };
const friday = { day: "Friday", label: "Fellowship", time: "2:00 PM – 5:00 PM" };
const meets = [sunday, friday];

// Regions (confirmed). `areas` is a short note shown beside the name on the Contact page.
const regionAreas = {
  acholi: "Northern Uganda",
  lango: "Northern Uganda",
  bunyoro: "Western Uganda",
  "west-nile": "North-western Uganda",
  madi: "North-western Uganda",
  drc: "",
  "south-sudan": "",
};
const regions = Object.entries(regionNames).map(([id, name]) => {
  const chair = leaders.regional.find((r) => r.region === id) || {};
  return {
    id,
    name,
    areas: regionAreas[id] || "",
    contact: { name: chair.name || "", role: "Regional Assembly chairperson", phone: chair.phone || "", vacant: !chair.name },
  };
});

const branches = [
    {
      // The head office (confirmed). It is listed with the camps so the map and the Contact page can show it.
      id: "head-office",
      name: "TERIn Head Office",
      hq: true,
      region: "lango",
      district: "Lira",
      division: "Adekokwok",
      place: "Abori ‘A’ Cell, Adekokwok, Lira",
      lat: 2.2396,
      lng: 32.9559,
      meets: [],
      leader: { role: "General Secretary", name: gs.name || "", phone: settings.contact?.phone || "" },
    },
    {
      id: "lira-city",
      name: "Lira City",
      region: "lango",
      district: "Lira",
      division: "Lira City East",
      place: "Lira City East",
      lat: 2.235,
      lng: 32.9097,
      meets,
      leader: { role: "Revival team leader", name: "Auma Betty", phone },
    },
    {
      id: "kitgum-central",
      name: "Kitgum Central",
      region: "acholi",
      district: "Kitgum",
      division: "Central Division",
      place: "Kitgum town, near the main market",
      lat: 3.2912,
      lng: 32.8778,
      meets,
      leader: { role: "Revival team leader", name: "Lamwaka Esther", phone },
    },
    {
      id: "padibe",
      name: "Padibe",
      region: "acholi",
      district: "Lamwo",
      division: "Padibe",
      place: "Padibe trading centre",
      lat: 3.4745,
      lng: 32.8261,
      meets,
      leader: { role: "Revival team leader", name: "Komakech Joseph", phone },
    },
    {
      id: "pader-town",
      name: "Pader Town",
      region: "acholi",
      district: "Pader",
      division: "Pader Town Council",
      place: "Pader town centre",
      lat: 2.88,
      lng: 33.0852,
      meets,
      leader: { role: "Revival team leader", name: "Opiyo Daniel", phone },
    },
    {
      id: "gulu-laroo",
      name: "Gulu Laroo",
      region: "acholi",
      district: "Gulu",
      division: "Laroo-Pece Division",
      place: "Laroo, Gulu City",
      lat: 2.7746,
      lng: 32.299,
      meets,
      leader: { role: "Revival team leader", name: "Ocen Moses", phone },
    },
];

const directions = (b) => `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;

// Map pins with ready-made popup HTML (JSON, safe to place inside <script type="application/json">)
const pins = (list) =>
  JSON.stringify(
    list.map((b) => ({
      id: b.id,
      name: b.name,
      lat: b.lat,
      lng: b.lng,
      hq: !!b.hq,
      popup:
        `<strong>${campName(b)}</strong><p>${b.place}</p>` +
        b.meets.map((m) => `<p>${m.day}: ${m.time}</p>`).join("") +
        `<a href="${directions(b)}" target="_blank" rel="noopener">Get directions</a>`,
    })),
  ).replace(/</g, "\\u003c");

export default {
  confirmed: false,
  regions,
  campName: Object.fromEntries(branches.map((b) => [b.id, campName(b)])),
  regionName: Object.fromEntries(regions.map((r) => [r.id, r.name])),
  branches,
  mapData: pins(branches),
  hqMapData: pins(branches.filter((b) => b.hq)),
  meetings: meets,

  // Administrative units by country (Vision 2050 strategic plan, structure summary)
  structure: [
    { country: "Uganda", regions: 5, districts: 21, divisions: 48 },
    { country: "Democratic Republic of Congo", regions: 1, districts: 1, divisions: 4 },
    { country: "South Sudan", regions: 1, districts: 1, divisions: 1 },
  ],

  // "Plan your visit": what a first-time visitor can expect
  visit: [
    { icon: "clock", title: "Sunday, 9:00 AM to 1:00 PM", text: "The Sunday service in every Revival Camp brings songs, prayer and the preaching of the Word. On Friday, the camp gathers again for fellowship from 2:00 PM to 5:00 PM." },
    { icon: "music-note-beamed", title: "Simple, heartfelt worship", text: "Hymns and choruses in English and local languages, prayer together, and Bible teaching you can follow." },
    { icon: "people", title: "Children are welcome", text: "Families worship together, and children are cared for and taught the Word during the service." },
    { icon: "person-check", title: "Come as you are", text: "Many members dress modestly, as Scripture teaches, but no one will turn you away. A brother or sister will welcome you at the door." },
    { icon: "signpost-2", title: "Arriving", text: "Arrive about ten minutes early to find a seat. If you are unsure of the way, call or WhatsApp us and we will direct you." },
    { icon: "chat-heart", title: "Questions after", text: "Stay after the service to meet the revival team leaders, ask questions or ask for prayer." },
  ],
};
