export const CLINIC = {
  name: "Brightside Dental",
  phone: "(512) 555-0142",
  tel: "+15125550142",
  email: "hello@brightsidedental.com",
  address: "2104 S Lamar Blvd, Austin, TX 78704",
  addressShort: "2104 S Lamar Blvd",
  city: "Austin, TX 78704",
  mapQuery: "2104 S Lamar Blvd, Austin, TX 78704",
};

// 0 = Sunday
export const HOURS: { day: string; short: string; open: string | null; close: string | null; label: string }[] = [
  { day: "Sunday", short: "Sun", open: null, close: null, label: "Closed" },
  { day: "Monday", short: "Mon", open: "07:00", close: "18:00", label: "7 AM – 6 PM" },
  { day: "Tuesday", short: "Tue", open: "07:00", close: "18:00", label: "7 AM – 6 PM" },
  { day: "Wednesday", short: "Wed", open: "07:00", close: "18:00", label: "7 AM – 6 PM" },
  { day: "Thursday", short: "Thu", open: "07:00", close: "18:00", label: "7 AM – 6 PM" },
  { day: "Friday", short: "Fri", open: "07:00", close: "14:00", label: "7 AM – 2 PM" },
  { day: "Saturday", short: "Sat", open: null, close: null, label: "By appointment" },
];

export const INSURERS = ["Delta Dental", "Cigna", "Aetna", "MetLife", "Guardian", "United Concordia", "Humana", "Ameritas", "Principal"];

export type Person = { slug: string; name: string; role: string; creds?: string; img: string; fact: string; bio: string };

export const TEAM: Person[] = [
  { slug: "maya", name: "Dr. Maya Okafor", creds: "DDS", role: "Founder & General Dentist", img: "/img/team-maya.jpg", fact: "Runs Lady Bird Lake every morning", bio: "Maya opened Brightside in 2011 after a decade in hospital dentistry. She trained at UT Health San Antonio and still sees patients four days a week." },
  { slug: "daniel", name: "Dr. Daniel Reyes", creds: "DMD", role: "Pediatric Dentist", img: "/img/team-daniel.jpg", fact: "Knows every Bluey episode by heart", bio: "Daniel completed his pediatric residency at Texas A&M and has a gift for turning nervous kids into proud patients." },
  { slug: "hannah", name: "Dr. Hannah Lee", creds: "DDS", role: "Cosmetic & Implant Dentist", img: "/img/team-hannah.jpg", fact: "Ceramicist on weekends", bio: "Hannah leads our Invisalign, veneer, and implant work, and designs every smile with a 3D preview first." },
  { slug: "priya", name: "Priya Shah", creds: "RDH", role: "Lead Hygienist", img: "/img/team-priya.jpg", fact: "Has a 400-day Wordle streak", bio: "Priya has cleaned more than 20,000 smiles and is famous for the gentlest scaling in South Austin." },
  { slug: "tom", name: "Tom Becker", creds: "RDH", role: "Hygienist", img: "/img/team-tom.jpg", fact: "Plays bass in a Sixth Street cover band", bio: "Tom makes cleanings fly by, usually with a recommendation for a new album." },
  { slug: "sofia", name: "Sofia Alvarez", role: "Dental Assistant", img: "/img/team-sofia.jpg", fact: "Makes the best breakfast tacos on staff", bio: "Sofia keeps every chair running and every patient comfortable. Fluent in English and Spanish." },
  { slug: "chris", name: "Chris Walker", role: "Patient Coordinator", img: "/img/team-chris.jpg", fact: "Can decode any insurance plan in 5 minutes", bio: "Chris builds your estimate, talks to your insurer, and makes sure there are no surprises." },
  { slug: "biscuit", name: "Biscuit", role: "Chief Morale Officer", img: "/img/team-biscuit.jpg", fact: "Accepts belly rubs as payment", bio: "Biscuit greets patients on Tuesdays and Thursdays. Certified therapy dog, very good boy." },
];

export const TESTIMONIALS = [
  { quote: "I hadn’t been to a dentist in six years because of anxiety. Dr. Okafor talked me through every step. I actually look forward to cleanings now.", name: "Jordan M.", hood: "Travis Heights" },
  { quote: "They told me the exact price of my crown before touching anything. Insurance covered what they said it would, to the dollar.", name: "Elena R.", hood: "Zilker" },
  { quote: "Our 4-year-old asks when she can go back. That says everything.", name: "The Nguyen family", hood: "Bouldin Creek" },
  { quote: "Cracked a molar on a Saturday, seen by 9 AM Monday. Fast, calm, and no upsell.", name: "Marcus T.", hood: "South Lamar" },
  { quote: "Booked online at 11 PM, got a text confirmation before breakfast. Easiest appointment of my life.", name: "Aisha K.", hood: "East Austin" },
  { quote: "The headphones and the sky ceiling sound gimmicky until you’re in the chair. Then they’re genius.", name: "Ben S.", hood: "Barton Hills" },
  { quote: "Dr. Lee showed me a 3D preview of my Invisalign result before I paid a cent.", name: "Rachel P.", hood: "Mueller" },
  { quote: "Moved from Seattle, needed a dentist for the whole family. Found it on the first try.", name: "Kevin & Laura D.", hood: "Circle C" },
];

export type ServiceItem = { name: string; desc: string; time: string; price: string; covered?: boolean; includes: string[] };
export type ServiceCat = { id: string; name: string; blurb: string; items: ServiceItem[] };

export const SERVICES: ServiceCat[] = [
  {
    id: "preventive", name: "Preventive", blurb: "The visits that keep the big ones from happening. Cleanings, exams, and digital X-rays with 80% less radiation.",
    items: [
      { name: "Cleaning & exam", desc: "Gentle cleaning, polish, and a full exam with your dentist.", time: "60 min", price: "from $149", covered: true, includes: ["Plaque and tartar removal", "Oral cancer screening", "Gum health check", "Personal care plan"] },
      { name: "Digital X-rays", desc: "Low-dose imaging you can see on screen in seconds.", time: "10 min", price: "from $79", covered: true, includes: ["Bitewing or full-mouth set", "80% less radiation than film", "Shared with you on screen"] },
      { name: "Fluoride & sealants", desc: "Extra protection for teeth that need it most.", time: "15 min", price: "from $45", covered: true, includes: ["Varnish application", "Sealants on molars", "Ideal for kids and teens"] },
      { name: "Custom night guard", desc: "Stop grinding damage while you sleep.", time: "2 visits", price: "from $389", includes: ["3D scan, no goopy molds", "Slim, comfortable fit", "Lab-made in 10 days"] },
    ],
  },
  {
    id: "kids", name: "Kids", blurb: "First visits by age one, a treasure chest at every checkout, and a pediatric dentist who speaks fluent five-year-old.",
    items: [
      { name: "First visit", desc: "A gentle, playful intro to the dental chair.", time: "30 min", price: "from $89", covered: true, includes: ["Ride in the chair", "Count-the-teeth exam", "Parent Q&A"] },
      { name: "Kids’ cleaning", desc: "Cleaning, exam, and a prize. In that order.", time: "45 min", price: "from $99", covered: true, includes: ["Flavored polish", "Brushing coaching", "Treasure chest pick"] },
      { name: "Sealants", desc: "Invisible armor for new molars.", time: "20 min", price: "from $45", covered: true, includes: ["No drilling, no shots", "Lasts up to 10 years"] },
      { name: "Space maintainers", desc: "Hold space for adult teeth after early loss.", time: "2 visits", price: "from $290", covered: true, includes: ["Custom-fit appliance", "Follow-up checks included"] },
    ],
  },
  {
    id: "cosmetic", name: "Cosmetic", blurb: "Brighter, straighter, more you. Every cosmetic plan starts with a preview, so you know what you’re getting.",
    items: [
      { name: "In-office whitening", desc: "Up to 8 shades brighter in a single visit.", time: "90 min", price: "from $349", includes: ["Sensitivity-safe gel", "Take-home touch-up kit", "Shade tracking photos"] },
      { name: "Take-home whitening", desc: "Custom trays for whitening on your schedule.", time: "2 weeks", price: "from $199", includes: ["3D-scanned trays", "Professional-strength gel"] },
      { name: "Porcelain veneers", desc: "Thin, natural-looking shells for a new smile.", time: "2–3 visits", price: "from $1,250 / tooth", includes: ["Digital smile design", "Try-in before bonding", "Hand-finished by our lab"] },
      { name: "Cosmetic bonding", desc: "Fix chips and gaps in one appointment.", time: "45 min", price: "from $280", includes: ["Color-matched resin", "No anesthesia for most cases"] },
    ],
  },
  {
    id: "invisalign", name: "Invisalign", blurb: "Clear aligners planned with a 3D scan you can watch before you commit.",
    items: [
      { name: "Consultation & 3D scan", desc: "See your projected result in 15 minutes.", time: "30 min", price: "Free", includes: ["iTero 3D scan", "Animated result preview", "Exact quote on the spot"] },
      { name: "Full treatment", desc: "Comprehensive aligner treatment with check-ins.", time: "6–18 months", price: "from $3,900", includes: ["All aligners and refinements", "Financing from $99/mo", "First set of retainers"] },
      { name: "Retainers", desc: "Keep your new smile right where it is.", time: "1 visit", price: "from $299", includes: ["Vivera clear retainers", "Set of 3"] },
    ],
  },
  {
    id: "restorative", name: "Restorative", blurb: "Repair and replace with materials that look and feel like your own teeth, often in a single visit.",
    items: [
      { name: "Tooth-colored fillings", desc: "Natural-looking repairs, done gently.", time: "45 min", price: "from $165", covered: true, includes: ["Numbing gel first", "Mercury-free composite"] },
      { name: "Same-day crowns", desc: "Designed and milled in-office while you wait.", time: "2 hours", price: "from $1,180", covered: true, includes: ["No temporary crown", "CEREC 3D design", "Lifetime-quality ceramic"] },
      { name: "Dental implants", desc: "A permanent, natural replacement for missing teeth.", time: "3–6 months", price: "from $3,600", covered: true, includes: ["3D-guided placement", "Implant, abutment, and crown", "Financing available"] },
      { name: "Root canal therapy", desc: "Save the tooth and stop the pain.", time: "90 min", price: "from $890", covered: true, includes: ["Rotary instruments for speed", "Nitrous available"] },
    ],
  },
  {
    id: "emergency", name: "Emergency", blurb: "Toothache at 7 AM? We hold same-day slots every morning. Call and we’ll get you in.",
    items: [
      { name: "Same-day emergency exam", desc: "Diagnosis and pain relief, today.", time: "30 min", price: "from $99", covered: true, includes: ["Focused X-ray", "Pain relief", "Clear next steps"] },
      { name: "Tooth extraction", desc: "Quick, comfortable removal when needed.", time: "45 min", price: "from $225", covered: true, includes: ["Thorough numbing", "Aftercare kit"] },
    ],
  },
];

export const FAQ_SERVICES = [
  { q: "Do you take my insurance?", a: "We’re in-network with most PPO plans, including Delta Dental, Cigna, Aetna, MetLife, Guardian, and United Concordia. Send us your plan details and Chris will confirm your coverage before your visit." },
  { q: "What if I don’t have insurance?", a: "Join Brightside Membership for $29 a month. It covers two cleanings, exams, and X-rays per year, plus 15% off every other treatment. No deductibles, no waiting periods." },
  { q: "Do you see kids?", a: "Yes, from their very first tooth. Dr. Reyes is a board-certified pediatric dentist, and our kids’ room comes with a ceiling full of clouds and a treasure chest." },
  { q: "I’m nervous about the dentist. Can you help?", a: "That’s most of our patients, honestly. We offer numbing gel before every injection, noise-cancelling headphones, nitrous on request, and a hand signal that stops everything, instantly." },
  { q: "Do you offer financing?", a: "Yes. Treatments over $500 can be split into 6 or 12 interest-free monthly payments through CareCredit or Sunbit, with a decision in about a minute." },
  { q: "What counts as a dental emergency?", a: "Severe pain, swelling, a knocked-out or cracked tooth, or bleeding that won’t stop. Call us right away: we keep same-day slots open every morning." },
];

export const FAQ_CONTACT = [
  { q: "What’s your cancellation policy?", a: "Life happens. Just give us 24 hours’ notice by text or phone so we can offer your time to someone else." },
  { q: "What should I bring to my first visit?", a: "A photo ID and your insurance card. Everything else, including your forms, is done online before you arrive." },
  { q: "Where do I park?", a: "Free parking in our lot behind the building, entrance on Oltorf St. There’s also a bike rack by the front door." },
];
