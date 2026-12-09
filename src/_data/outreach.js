// Outreach & impact — from Constitution Article 5 (objectives) and Article 17.
// Figures, projects and stories are SAMPLE placeholders until TERIn confirms them.

export default {
  stats: [
    { value: 48, suffix: "", label: "Crusades held" },
    { value: 3200, suffix: "+", label: "People who responded to the gospel" },
    { value: 640, suffix: "", label: "Baptisms" },
    { value: 1500, suffix: "+", label: "People helped" },
  ],

  areas: [
    {
      id: "evangelism",
      title: "Evangelism",
      icon: "megaphone",
      photo: "crowd",
      lead: "We spread the gospel through crusades, conventions, mission days and personal witnessing to our neighbours and beyond.",
      points: ["Revival crusades and conventions", "Mission days in new communities", "Door-to-door and personal witnessing", "Pastoral visits to every region"],
      refs: "Matthew 28:19–20 · Romans 10:14–15 · 1 Peter 3:15",
    },
    {
      id: "education",
      title: "Christian education",
      icon: "mortarboard",
      photo: "bible",
      lead: "We are working towards a Christian school centred on God's Word and focused on the Lord Jesus Christ, from nursery to secondary.",
      points: ["Nursery and primary school (planned)", "Secondary school (future)", "Scholarships for vulnerable children", "Bible teaching in every class"],
      refs: "Proverbs 22:6",
    },
    {
      id: "health",
      title: "Health & care",
      icon: "heart-pulse",
      photo: "family",
      lead: "We care for the needy, the sick, the elderly, widows, orphans and persons with disabilities, and plan clinics, maternity care and orphanages.",
      points: ["Visiting and supporting the sick", "Care for widows and orphans", "Community dispensary (planned)", "Maternity care (future)"],
      refs: "James 1:27",
    },
    {
      id: "livelihoods",
      title: "Livelihoods",
      icon: "basket2",
      photo: "grain",
      lead: "Through farming, youth enterprise and women's savings groups, families become self-reliant and the church sustains its own work.",
      points: ["Demonstration farms", "Youth skills and enterprise", "Women's savings groups", "Harvest storage and markets"],
      refs: "Galatians 6:9",
    },
  ],

  projects: [
    { title: "Kitgum Christian Nursery & Primary School", status: "planned", progress: 15, place: "Kitgum", area: "Education", text: "Land identification and fundraising for the first classrooms." },
    { title: "Demonstration farm", status: "ongoing", progress: 60, place: "Pandwong Division, Kitgum", area: "Livelihoods", text: "A shared farm training members in modern methods." },
    { title: "Widows and orphans support", status: "ongoing", progress: 45, place: "All regions", area: "Health & care", text: "School fees, food and visits for vulnerable families." },
    { title: "Community dispensary", status: "planned", progress: 5, place: "Location TBC", area: "Health & care", text: "A small clinic serving members and neighbours." },
    { title: "Regional revival crusade", status: "completed", progress: 100, place: "Kitgum", area: "Evangelism", text: "Three days of preaching, prayer and baptisms." },
    { title: "Youth skills workshop", status: "completed", progress: 100, place: "Kitgum", area: "Livelihoods", text: "Training young people in practical trades." },
  ],

  // "Stories from the field" on the Outreach page are the latest Revival news articles (src/news/).
};
