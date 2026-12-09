// Prayer Request page. Each category shows a KJV promise when chosen.
// Prayer times are SAMPLES (TBC); each one also becomes a downloadable calendar file (.ics).

export default {
  categories: [
    { id: "salvation", label: "Salvation", verse: "For whosoever shall call upon the name of the Lord shall be saved.", ref: "Romans 10:13" },
    { id: "healing", label: "Healing", verse: "Heal me, O LORD, and I shall be healed; save me, and I shall be saved: for thou art my praise.", ref: "Jeremiah 17:14" },
    { id: "family", label: "Family", verse: "But as for me and my house, we will serve the LORD.", ref: "Joshua 24:15" },
    { id: "provision", label: "Provision", verse: "But my God shall supply all your need according to his riches in glory by Christ Jesus.", ref: "Philippians 4:19" },
    { id: "guidance", label: "Guidance", verse: "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.", ref: "Proverbs 3:5–6" },
    { id: "peace", label: "Peace of mind", verse: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", ref: "Philippians 4:6" },
    { id: "thanksgiving", label: "Thanksgiving", verse: "In every thing give thanks: for this is the will of God in Christ Jesus concerning you.", ref: "1 Thessalonians 5:18" },
    { id: "other", label: "Something else", verse: "Casting all your care upon him; for he careth for you.", ref: "1 Peter 5:7" },
  ],

  // start: the first occurrence (local time, Africa/Kampala); rrule: how it repeats
  times: [
    { id: "midweek-prayer", title: "Midweek prayer", when: "Every Wednesday, 5:00 PM", where: "Every congregation", start: "2026-10-28T17:00", minutes: 90, rrule: "FREQ=WEEKLY;BYDAY=WE", text: "Congregations gather to pray for one another, for the sick and for the nations." },
    { id: "intercessors-dawn", title: "Intercessors' dawn prayer", when: "Monday to Saturday, 6:00 AM", where: "Head office, Adekokwok, Lira", start: "2026-10-26T06:00", minutes: 60, rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA", text: "The Revival Team Intercessors pray through every request received that week." },
    { id: "night-of-prayer", title: "Night of prayer", when: "Last Friday of the month, 9:00 PM", where: "Each region", start: "2026-10-30T21:00", minutes: 300, rrule: "FREQ=MONTHLY;BYDAY=-1FR", text: "A night of worship, the Word and intercession, ending at about 2:00 AM." },
  ],
};
