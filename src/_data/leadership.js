// Leadership & structure — from Constitution Articles 8–15 and 17 (Section 1).
// Names and photos (confirmed Dec 2026) live in src/_settings/leaders.json, which the content admin edits
// (Settings → Leaders and photos). An empty name shows the office as vacant.
import { readFileSync } from "node:fs";
import { regionNames } from "../_config/regions.js";

const leaders = JSON.parse(readFileSync(new URL("../_settings/leaders.json", import.meta.url), "utf8"));

// What each office does (Constitution Article 11), shown under the person's name
const duties = {
  Chairperson: "Heads the Executive Committee, presides over meetings and represents the church.",
  "Vice Chairperson": "Acts as Chairperson whenever the Chairperson is absent.",
  "General Secretary": "Issues notices and agendas, keeps minutes and records, and publishes communication.",
  "Vice Secretary": "Supports the General Secretary and acts in their absence.",
  Treasurer: "Keeps all accounts and reports on the organisation's finances quarterly and annually.",
  Advisor: "Appointed by the Chairperson to advise the committee.",
};


export default {
  assemblies: [
    {
      id: "central",
      name: "Central Assembly",
      who: "Delegates of revival team leaders from every region. The highest administrative organ of TERIn.",
      meets: "Once a year, at a place and time agreed at the previous meeting. The Executive Committee may call it at any time for urgent matters.",
      does: [
        "Decides questions of significance to the organisation",
        "Issues statements on religious and moral questions",
        "Receives and discusses reports from the regions and the Executive Committee",
        "Elects the Executive Committee and schedules the central convention, mission days and pastoral visits",
        "Amends the constitution and bylaws when necessary",
      ],
    },
    {
      id: "regional",
      name: "Regional Assembly",
      who: "Delegates of revival team leaders from the districts in the region.",
      meets: "At least once a year at its annual general meeting.",
      does: [
        "Sends 5 or more delegates to the Central Assembly, plus one women's, one youth and one revival team promoter delegate",
        "Hosts the regional Fundraising Committee of nine members",
        "Leads the women's, youth and welfare committees, whose leadership runs up to regional level",
      ],
    },
    {
      id: "district",
      name: "District Assembly",
      who: "Delegates of revival team leaders from the divisions in the district.",
      meets: "At least once a year at its annual general meeting.",
      does: ["Coordinates the divisions in the district", "Sends delegates to the Regional Assembly"],
    },
    {
      id: "division",
      name: "Division Assembly",
      who: "Delegates of revival team leaders from the branches in the division.",
      meets: "At least once a year at its annual general meeting.",
      does: ["Coordinates the branches in the division", "Sends delegates to the District Assembly"],
    },
    {
      id: "branch",
      name: "Branch Assembly",
      who: "Revival team leaders elected from among the members of the branch: the local congregation.",
      meets: "At its annual general meeting, attended by all members together with their leaders.",
      does: [
        "Gathers members for worship, prayer, teaching and fellowship",
        "Elects its revival team leaders and its welfare committee",
        "Sends delegates to the Division Assembly",
      ],
    },
  ],

  executive: leaders.executive.map((p) => ({ ...p, vacant: !p.name, duty: duties[p.role] || "" })),

  executiveDuties: [
    "Oversees the affairs of the church and shepherds its members",
    "Protects the church from false teaching and upholds church discipline",
    "Guides regional leaders in caring for their flock",
    "Makes pastoral visits to each region to encourage members to stand firm in the faith",
  ],

  cpc: {
    members: leaders.cpc.map((p) => ({ ...p, vacant: !p.name })),
    roles: [
      { title: "Strategic plan", icon: "map", text: "Recommends direction on mission, vision, strategic initiatives and major programmes to the Central Assembly." },
      { title: "Annual work plan", icon: "calendar-week", text: "Ensures an annual work plan with measurable goals and time targets." },
      { title: "Review", icon: "arrow-repeat", text: "Reviews the mission, vision and strategic plan every year and recommends updates." },
      { title: "Performance", icon: "graph-up-arrow", text: "Keeps a dashboard of key indicators and monitors progress, such as growth in the number of believers." },
      { title: "Mobilisation", icon: "megaphone", text: "Mobilisers rally communities for evangelism and projects, including women, girls and persons with disabilities." },
      { title: "Partnerships", icon: "people", text: "Builds relationships with partners, local leaders and authorities so that work is sustained." },
    ],
  },

  // Regional Assembly chairpersons: they lead the regions and are not members of the Executive Committee
  regional: leaders.regional.map((p) => ({ ...p, vacant: !p.name, regionName: regionNames[p.region] || p.region })),

  qualifications: [
    { title: "Godly character", text: "As set out in Scripture for overseers and elders.", ref: "1 Timothy 3:1–7 · Titus 1:6–9" },
    { title: "An example to the believers", text: "Trustworthy and exemplary in faith, conduct, speech, love and purity.", ref: "1 Timothy 4:12" },
    { title: "A true follower of Jesus", text: "Someone who truly follows Christ and desires to serve God and the church diligently.", ref: "Article 12" },
  ],

  election: [
    { title: "Notice", text: "At least one month's notice of the date and venue; the congregation prays as it waits." },
    { title: "Prayer and the Word", text: "The day opens with prayer and Scripture on choosing good leaders." },
    { title: "Nomination", text: "Two or three members are nominated for each post, and each nomination is seconded." },
    { title: "Show of hands", text: "Members vote by show of hands; the highest vote wins." },
    { title: "Commissioning", text: "The new officer is prayed over and commissioned to begin." },
  ],
};
