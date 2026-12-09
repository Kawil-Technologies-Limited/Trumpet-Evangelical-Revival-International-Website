// Get Involved page. Membership steps come from terin.membership (Article 7).

export default {
  pathways: [
    { id: "member", icon: "person-plus", title: "Become a member", text: "Confess Christ, be baptised and join a congregation's family.", link: "#member", cta: "See the steps" },
    { id: "department", icon: "grid", title: "Join a department", text: "Serve in worship, youth, women, welfare or farming.", link: "/ministries/", cta: "Explore departments" },
    { id: "volunteer", icon: "hand-thumbs-up", title: "Volunteer at events", text: "Help at crusades, conventions and mission days.", link: "#volunteer", cta: "Offer to help" },
    { id: "partner", icon: "globe2", title: "Partner with us", text: "Stand with the work in prayer, in giving or by sending a team.", link: "/outreach/#partner", cta: "Become a partner" },
    { id: "branch", icon: "house-add", title: "Start a fellowship", text: "No congregation near you? Ask us to help start one.", link: "/congregations/#start", cta: "Ask for a fellowship" },
  ],

  roles: [
    "Welcome & ushering",
    "Choir & music",
    "Prayer team",
    "Setting up & logistics",
    "Transport",
    "Media & photography",
    "Children's care",
    "Cooking & hospitality",
    "First aid",
    "Teaching & translation",
  ],

  availability: ["Sundays", "Weekdays", "Weekends", "Crusades & conventions only"],

  faq: [
    { q: "Do I need to be a member to volunteer?", a: "Anyone who loves the Lord can help at an event. Some roles, such as leading prayer or teaching, are for baptised members who are known to their congregation." },
    { q: "How soon will someone contact me?", a: "A revival team leader or department leader near you will usually call or send a WhatsApp message within a week." },
    { q: "Can I serve in more than one department?", a: "Yes. Many members serve in their own department, such as youth or women, and also help at crusades and conventions." },
    { q: "How do I get baptised?", a: "Tell us below or speak to the revival team leaders in your congregation. The Worship department will meet with you, teach you from the Word and arrange the baptism." },
  ],
};
