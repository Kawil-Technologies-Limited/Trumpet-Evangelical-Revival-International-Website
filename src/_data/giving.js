// Giving (Constitution Article 19). Online gifts go through KawilPay's secure hosted page;
// this site never sees card or Mobile Money PINs.
//
// TO GO LIVE:
//   1. Paste TERIn's real KawilPay payment link into `kawilpay.link` (one link for all causes,
//      or give each cause its own `link` below).
//   2. If KawilPay payment links accept a pre-filled amount, set `prefill` (e.g. { amount: "amount",
//      note: "description" }) with the exact query-parameter names, and the chosen amount and cause
//      are passed along. Until then the giver types them on the KawilPay page.
//   3. Replace the Mobile Money and bank placeholders, then set `confirmed: true`.

export default {
  confirmed: false,
  currency: "UGX",

  kawilpay: {
    link: "https://kawilpay.com/payment-link/ehuajdgupl5cdwqdvyih14el", // sample link from Kawil; replace with TERIn's
    prefill: null,
  },

  amounts: [10000, 20000, 50000, 100000, 200000],

  causes: [
    { id: "general", name: "Tithes & offerings", short: "General fund", icon: "heart", text: "Worship, teaching and the everyday work of every congregation.", ref: "Malachi 3:10" },
    { id: "crusades", name: "Crusades & mission days", short: "Crusades", icon: "megaphone", text: "Taking the gospel to new communities through crusades, conventions and mission days.", ref: "Romans 10:15" },
    { id: "school", name: "Christian school", short: "School", icon: "mortarboard", text: "Classrooms for a nursery and primary school centred on God's Word.", ref: "Proverbs 22:6", project: "Kitgum Christian Nursery & Primary School" },
    { id: "care", name: "Health & orphan care", short: "Care", icon: "heart-pulse", text: "School fees, food and visits for widows, orphans and the sick.", ref: "James 1:27", project: "Widows and orphans support" },
    { id: "convention", name: "Central convention", short: "Convention", icon: "people", text: "Bringing believers from every region together to worship and be taught.", ref: "Psalm 133:1" },
  ],

  // Mobile Money merchant codes (TBC)
  mobileMoney: [
    { id: "mtn", network: "MTN MoMo", code: "000000", dial: "*165*3#", steps: ["Dial *165*3# (MoMo Pay)", "Enter the merchant code", "Enter the amount and your PIN", "Keep the SMS as your receipt"] },
    { id: "airtel", network: "Airtel Money", code: "000000", dial: "*185*9#", steps: ["Dial *185*9# (Pay merchant)", "Enter the merchant code", "Enter the amount and your PIN", "Keep the SMS as your receipt"] },
  ],

  bank: {
    accountName: "Trumpet Evangelical Revival International",
    bank: "Bank name (TBC)",
    branch: "Branch (TBC)",
    accountNumber: "0000000000",
    swift: "XXXXUGKA",
    currency: "UGX",
  },

  frequencies: ["One time", "Every month", "Every quarter", "Every year"],

  // Accountability: straight from the constitution
  accountability: [
    { icon: "people", title: "Two signatures on every payment", text: "TERIn's bank account is in the organisation's name, and any two of four approved signatories must sign each transaction.", ref: "Article 19" },
    { icon: "journal-text", title: "Reports every quarter and year", text: "The Treasurer keeps all accounts and reports the organisation's finances quarterly and annually.", ref: "Article 11.5" },
    { icon: "hand-thumbs-up", title: "No salaries for leaders", text: "Revival team leaders serve without pay. Only transport for essential duties may be refunded.", ref: "Article 15" },
    { icon: "clipboard-check", title: "Pledges followed up faithfully", text: "The Fundraising Committee records pledges, follows them up and hands every gift to the Treasurer.", ref: "Article 17" },
  ],
};
