// Labels and icons for Phase 4 content types (events, news, sermons, gallery).

export default {
  // Constitution Article 18: annual meetings, crusades, conventions, fellowships, mission days
  eventTypes: {
    crusade: { label: "Crusade", plural: "Crusades", icon: "megaphone" },
    convention: { label: "Convention", plural: "Conventions", icon: "people" },
    fellowship: { label: "Fellowship", plural: "Fellowships", icon: "heart" },
    mission: { label: "Mission day", plural: "Mission days", icon: "signpost-2" },
    prayer: { label: "Prayer", plural: "Prayer", icon: "moon-stars" },
    assembly: { label: "Assembly", plural: "Assemblies", icon: "diagram-3" },
    training: { label: "Training", plural: "Training", icon: "mortarboard" },
    conference: { label: "Conference", plural: "Conferences", icon: "mic" },
  },

  newsCategories: {
    "revival-news": { label: "Revival news", icon: "megaphone" },
    devotional: { label: "Devotionals", icon: "book" },
    testimony: { label: "Testimonies", icon: "chat-quote" },
    announcement: { label: "Announcements", icon: "bell" },
  },

  sermonSeries: {
    revival: { title: "Revival in Our Day", text: "A call to return to the Lord with all our heart.", tone: "navy" },
    foundations: { title: "Foundations of Faith", text: "The truths every believer stands on.", tone: "royal" },
    family: { title: "The Christian Home", text: "God's design for marriage, parents and children.", tone: "ocean" },
  },

  galleryTypes: {
    crusade: "Crusades",
    convention: "Conventions",
    baptism: "Baptisms",
    department: "Departments",
    outreach: "Outreach",
  },
};
