import { Sparkles, Building2, Hotel, Shield, Clock, Car, ClipboardCheck, BarChart3, Gauge, Shirt, UserCog, Users } from "lucide-react";

const PATROL_SITES = [
  { label: "Garden City", slug: "garden-city" },
  { label: "Regal Garden", slug: "regal-garden" },
  { label: "Nature Park", slug: "nature-park" },
  { label: "Wildflower", slug: "wildflower" },
  { label: "School", slug: "school" },
];

// Daily Report requires "edit" on the module — Coordinator's default
// permissions include edit on housekeeping/patrol/nightGuard, Security
// Manager's don't, so this preserves the original role split while now
// being driven by each user's actual permissions rather than their role name.

// Garden City's 100 housekeeping checkpoints are split across 3 public forms
// so no single person has to photograph all of them in one sitting — each
// form covers a fixed, non-overlapping checkpoint range. Mirrors
// server/constants/gcHousekeepingForms.js — kept in sync manually, same
// convention as PATROL_SITES above (static, rarely changes).
export const GC_HOUSEKEEPING_FORMS = [
  { formNumber: 1, label: "GC Form 1", checkpointStart: 1, checkpointEnd: 35 },
  { formNumber: 2, label: "GC Form 2", checkpointStart: 36, checkpointEnd: 70 },
  { formNumber: 3, label: "GC Form 3", checkpointStart: 71, checkpointEnd: 100 },
];

// Garden City Club forms — unlike Garden City's numbered Checkpoint-1..150
// split across fixed ranges, each Club form has its own named checklist (it
// varies per floor/area), so checkpoints are labels, not a numeric range.
// Each checkpoint has a type: "photo" (default, a CameraCapture) or "text"
// (a short free-text answer, e.g. a PH reading), and is required unless
// explicitly marked { required: false } (e.g. AC Duct Cleaning, only
// applicable on Sundays). Mirrors server/constants/gcClubForms.js — kept in
// sync manually. More forms get appended here as they're provided.
function photo(label, opts = {}) {
  return { label, type: "photo", ...opts };
}

export const GC_CLUB_FORMS = [
  {
    formNumber: 1,
    label: "First Floor Form",
    checkpoints: [
      "Gym",
      "Gym Light",
      "Resturant",
      "Resturant Reception",
      "Resturant Light",
      "Office Room",
      "Office Room Light",
      "Common Floor",
      "Stairs",
      "WC-1 (Male Washroom)",
      "WC-2 (Male Washroom)",
      "Urinal (Male Washroom)",
      "Shower Area (Male Washroom)",
      "Changing Room (Male Washroom)",
      "Washbasin or Mirror (Male Washroom)",
      "Floor (Male Washroom)",
      "Dustbin (Male Washroom)",
      "WC-1 (Female Washroom)",
      "WC-2 (Female Washroom)",
      "Washbasin or Mirror (Female Washroom)",
      "Dustbin (Female Washroom)",
      "Floor (Female Washroom)",
      "Shower Area (Female Washroom)",
      "Changing Room (Female Washroom)",
      "Utility Room (Female Washroom)",
      "Common area Light",
      "Open Terrace",
      "Store Room",
    ].map(photo),
  },
  {
    formNumber: 2,
    label: "Swimming Pool Form",
    checkpoints: [
      photo("Swimming Pool Image-1"),
      photo("Swimming Pool Image-2"),
      photo("Pool Outside area"),
      photo("Shower Area"),
      photo("PH level Pic"),
      { label: "PH level", type: "text" },
    ],
  },
  {
    formNumber: 3,
    label: "Room Floor Form",
    checkpoints: [
      "Bed (Room-1)",
      "Cabinet (Room-1)",
      "Dustbin (Room-1)",
      "Washroom WC (Room-1)",
      "Washbasin or mirror (Room-1)",
      "Bed (Room-2)",
      "Cabinet (Room-2)",
      "Dustbin (Room-2)",
      "Washroom WC (Room-2)",
      "Washbasin or mirror (Room-2)",
      "Bed (Room-3)",
      "Cabinet (Room-3)",
      "Dustbin (Room-3)",
      "Washroom WC (Room-3)",
      "Washbasin or mirror (Room-3)",
      "Bed (Room-4)",
      "Cabinet (Room-4)",
      "Dustbin (Room-4)",
      "Washroom WC (Room-4)",
      "Washbasin or mirror (Room-4)",
    ].map(photo),
  },
  {
    formNumber: 4,
    label: "Second Floor Form",
    checkpoints: [
      "Banquet Hall -1",
      "Banquet Hall-2",
      "Banquet Hall Light",
      "Floor Pic",
      "Open Terrace",
      "Stairs",
      "Store Room",
      "WC-1 (Male Washroom)",
      "WC-2 (Male Washroom)",
      "WC-3 (Male Washroom)",
      "Urinal (Male Washroom)",
      "Washbasin or Mirror (Male Washroom)",
      "Floor (Male Washroom)",
      "Dustbin (Male Washroom)",
      "WC-1 (Female Washroom)",
      "WC-2 (Female Washroom)",
      "Washbasin or Mirror (Female Washroom)",
      "Dustbin (Female Washroom)",
      "Floor (Female Washroom)",
      "Common Area Light",
    ].map(photo),
  },
  {
    formNumber: 5,
    label: "Terrace Floor Form",
    checkpoints: [
      photo("Party Hall"),
      photo("Party Hall Light"),
      photo("WC-1 (Washroom)"),
      photo("WC-2 (Washroom)"),
      photo("Washbasin or Mirror (Washroom)"),
      photo("Dustbin (Washroom)"),
      photo("Floor (Washroom)"),
      photo("Open Terrace -1"),
      photo("Open Terrace-2"),
      photo("Store Room"),
      photo("AC Duct Cleaning (Only Sunday) (Optional)", { required: false }),
    ],
  },
  {
    formNumber: 6,
    label: "Ground Floor Form",
    checkpoints: [
      photo("Front gate Mirror"),
      photo("Floor"),
      photo("Recption"),
      photo("Reception Chandelier Light"),
      photo("Cafeteria"),
      photo("Cafeteria Light"),
      photo("Banquet Hall"),
      photo("Banquet Hall Light (Optional)", { required: false }),
      photo("Kitchen"),
      photo("Stairs"),
      photo("WC-1 (Male Washroom)"),
      photo("WC-2 (Male Washroom)"),
      photo("WC-3 (Male Washroom)"),
      photo("Urinal (Male Washroom)"),
      photo("Washbasin or Mirror (Male Washroom)"),
      photo("Floor (Male Washroom)"),
      photo("Dustbin (Male Washroom)"),
      photo("WC-1 (Female Washroom)"),
      photo("WC-2 (Female Washroom)"),
      photo("Washbasin or Mirror (Female Washroom)"),
      photo("Dustbin (Female Washroom)"),
      photo("Floor (Female Washroom)"),
      photo("Main gate Light"),
      photo("Common Area Light"),
    ],
  },
];

// Neoteric Reserve Club forms — same shape as GC_CLUB_FORMS (named
// checklists per form, photo/text checkpoint types, optional checkpoints).
// Mirrors server/constants/reserveClubForms.js — kept in sync manually.
// Starts empty; 8 forms get appended here as they're provided.
export const RESERVE_CLUB_FORMS = [
  {
    formNumber: 1,
    label: "Room 1 & 2 Form",
    checkpoints: [
      photo("Bed Pic (Room-1)"),
      photo("Tea Table Pic (Room-1)"),
      photo("Dustbin Pic (Room-1)"),
      photo("Mirror Cabinet (Room-1)"),
      photo("WC (Room-1 Washroom)"),
      photo("Washbasin+Mirror (Room-1 Washroom)"),
      photo("Bed Pic (Room-2)", { required: false }),
      photo("Tea table (Room-2)", { required: false }),
      photo("Dustbin (Room-2)", { required: false }),
      photo("Mirror cabinet (Room-2)", { required: false }),
      photo("WC (Room 2 Washroom)", { required: false }),
      photo("Washbasin+Mirror (Room-2 Washroom)", { required: false }),
      photo("Floor"),
    ],
  },
  {
    formNumber: 2,
    label: "Meditation+E Lounge+Banquet Hall+Terrace+Fountain Form",
    checkpoints: [
      photo("Mirror(Meditation Room)"),
      photo("Floor (Meditation Room)"),
      photo("Cabin-1"),
      photo("Cabin-2"),
      photo("Cafe Area (E-Launge)"),
      photo("Floor (E-Launge)"),
      photo("Lights (E- Launge)"),
      photo("Lights (Conference Room)"),
      photo("Floor (Conference Room)"),
      photo("Banquet Hall -1"),
      photo("Banquet Hall-2"),
      photo("Banquet Hall -3"),
      photo("Banquet Hall -4"),
      photo("Fountain-1"),
      photo("Fountain-2"),
      photo("Fountain-3"),
      photo("Open Area"),
      photo("Terrace Kitchen"),
      photo("Jacuzzi Area"),
      photo("Upper Terrace Area"),
      photo("Stairs"),
      photo("AC Duct Cleaning (only Sunday)", { required: false }),
    ],
  },
  {
    formNumber: 3,
    label: "Second Floor Washroom Form",
    checkpoints: [
      "WC Pic (Male Washroom)",
      "Washbasin+Mirror (Male Washroom)",
      "Dustbin (Male Washroom)",
      "Floor (Male Washroom)",
      "Urinal -1+2+3 (Male Washroom)",
      "Shower Area (Male Washroom)",
      "Steam (Male Washroom)",
      "Sauna (Male Washroom)",
      "WC-1 (Female Washroom)",
      "WC-2 (Female Washroom)",
      "Washbasin-1 + Mirror (Female Washroom)",
      "Washbasin-2 +Mirror (Female Washroom)",
      "Dustbin (Female Washroom)",
      "Floor (Female Washroom)",
      "Shower Area (Female Washroom)",
      "Steam (Female Washroom)",
      "Sauna (Female Washroom)",
      "Floor",
      "Stair Case",
    ].map(photo),
  },
  {
    formNumber: 4,
    label: "Gym Form",
    checkpoints: ["Lights+Floor", "Machine", "(Accessories +Mirror)", "Fridge Bottle+Towel", "Dustbin"].map(photo),
  },
  {
    formNumber: 5,
    label: "Swimming Pool Form",
    checkpoints: [
      photo("Swimming Pool-1"),
      photo("Swimming Pool-2"),
      photo("Pool Outside Area"),
      photo("Shower Area"),
      photo("Mirror Pic"),
      { label: "PH Level (Short Answer)", type: "text" },
      photo("PH level"),
    ],
  },
  {
    formNumber: 6,
    label: "Ground Floor Washroom Form",
    checkpoints: [
      "WC-1 (Male Washroom)",
      "WC-2 (Male Washroom)",
      "Washbasin+Mirror (Male Washroom)",
      "Dustbin (Male Washroom)",
      "Floor (Male Washroom)",
      "Urinal -1+2 (Male Washroom)",
      "WC-1 (Female Washroom)",
      "WC-2 (Female Washroom)",
      "Washbasin+Mirror (Female Washroom)",
      "Dustbin (Female Washroom)",
      "Floor (Female Washroom)",
      "Sofa",
      "Floor",
      "Reception",
      "Front Gate Mirror",
      "Stair Case",
    ].map(photo),
  },
  {
    formNumber: 7,
    label: "First Floor Washroom Form",
    checkpoints: [
      "WC-1 (Male Washroom)",
      "WC-2 (Male Washroom)",
      "Washbasin 1,2+Mirror (Male Washroom)",
      "Dustbin (Male Washroom)",
      "Floor (Male Washroom)",
      "Urinal 1+2 (Male Washroom)",
      "WC-1 (Female Washroom)",
      "WC-2 (Female Washroom)",
      "Washbasin+Mirror (Female Washroom)",
      "Dustbin (Female Washroom)",
      "Floor (Female Washroom)",
      "Floor",
      "Stair Case",
    ].map(photo),
  },
  {
    formNumber: 8,
    label: "Terrace Washroom Form",
    checkpoints: [
      photo("WC (Male Washroom)"),
      photo("Washbasin+Mirror (Male Washroom)"),
      photo("Dustbin (Male Washroom)"),
      photo("Floor (Male Washroom)"),
      photo("Changing room (Male Washroom)"),
      photo("Urinal (Male Washroom)"),
      photo("WC (Female Washroom)"),
      photo("Washbasin+Mirror (Female Washroom)"),
      photo("Dustbin (Female Washroom)"),
      photo("Floor (Female Washroom)"),
      photo("Changing Room (Female Washroom)"),
      photo("WC (Common Washroom)"),
      photo("Mirror (Common Washroom)"),
      photo("Floor (Common Washroom)"),
      photo("Floor"),
      photo("Stair Case"),
      photo("Signage Board", { required: false }),
    ],
  },
];

// Regal Garden Club forms — same shape as RESERVE_CLUB_FORMS (named
// checklists per form). Mirrors server/constants/regalGardenClubForms.js —
// kept in sync manually. Starts empty; 2 forms get appended here as
// provided.
export const REGAL_GARDEN_CLUB_FORMS = [
  {
    formNumber: 1,
    label: "RG Club Form",
    checkpoints: [
      "Main Entrance Area (1st Floor)",
      "Lift Cleaning",
      "Zym Room Cleaning",
      "Resturant Room Cleaning (2nd Floor)-1",
      "Resturant Room Cleaning (2nd Floor)-2",
      "2nd Floor-1",
      "2nd Floor-2",
      "Terrace Image-1",
      "Terrace Image-2",
      "Swimming Pool Filter Room",
      "Sports Area",
    ].map(photo),
  },
  {
    formNumber: 2,
    label: "Swimming Pool Form",
    checkpoints: [
      photo("Swimming Pool Image-1"),
      photo("Swimming Pool Image-2"),
      { label: "PH Level (Short Answer)", type: "text" },
      photo("PH level Pic"),
      photo("Pool Outside Area"),
      photo("Shower Area", { required: false }),
    ],
  },
];

// One Business Center forms — same shape as RESERVE_CLUB_FORMS (named
// checklists per form). Mirrors server/constants/oneBusinessCenterForms.js —
// kept in sync manually. All 7 forms present.
export const ONE_BUSINESS_CENTER_FORMS = [
  {
    formNumber: 1,
    label: "Basement Form",
    checkpoints: [
      "Ramp (Basement-1)",
      "Basement Pic-1 (Basement-1)",
      "Basement Pic-2 (Basement-1)",
      "Basement Pic-3 (Basement-1)",
      "Basement Lift Lobby (Basement-1)",
      "Basement -(2) Pic 1 (Basement -2)",
      "Basement -(2) Pic 2 (Basement -2)",
      "Basement -(2) Lift Lobby (Basement -2)",
      "Fire Room (Basement-2)",
      "Mid Stair (Basement-2)",
      "Right Side Stair (Basement-2)",
      "Left Side Stair (Basement-2)",
    ].map(photo),
  },
  {
    formNumber: 2,
    label: "Ground Floor Form",
    checkpoints: [
      "Reception (Ground Floor)",
      "Lift Lobby (Ground Floor)",
      "Male Washroom (Ground Floor)",
      "Female Washroom (Ground Floor)",
      "Handicap Washroom (Ground Floor)",
      "Exit Ramp Terrace (Ground Floor)",
      "Washroom Terrace (Ground Floor)",
      "Back Side Floor (Ground Floor)",
      "Road Side Floor (Ground Floor)",
      "Right Side Floor (Ground Floor)",
      "Left Side Floor (Ground Floor)",
      "Control Room (Ground Floor)",
    ].map(photo),
  },
  {
    formNumber: 3,
    label: "First Floor Form",
    checkpoints: [
      "Lift Lobby (First Floor)",
      "Lift Lobby to Left Side (First Floor)",
      "Lift Lobby to Right Side (First Floor)",
      "CCTV Monitor Screen Pic",
    ].map(photo),
  },
  {
    formNumber: 4,
    label: "2nd and 3rd Floor",
    checkpoints: [
      "Lift Lobby (2nd Floor)",
      "Handicap Washroom (2nd Floor)",
      "Female Washroom (2nd Floor)",
      "Male Washroom (2nd Floor)",
      "Lift Lobby To Right Side (2nd Floor)",
      "Lift Lobby To Left Side (2nd Floor)",
      "Lift Lobby (3rd Floor)",
      "Handicap Washroom (3rd Floor)",
      "Female Washroom (3rd Floor)",
      "Male Washroom (3rd Floor)",
      "Lift Lobby To Right Side (3rd Floor)",
      "Lift Lobby To Left Side (3rd Floor)",
      "Right Side of Balcony (3rd Floor)",
      "Left Side of Balcony (3rd Floor)",
    ].map(photo),
  },
  {
    formNumber: 5,
    label: "4th and 5th Floor",
    checkpoints: [
      "Lift Lobby (4th Floor)",
      "Handicap Washroom (4th Floor)",
      "Female Washroom (4th Floor)",
      "Male Washroom (4th Floor)",
      "Lift Lobby to Right Side (4th Floor)",
      "Lift Lobby to Left Side (4th Floor)",
      "Lift Lobby (5th Floor)",
      "Handicap Washroom (5th Floor)",
      "Female Washroom (5th Floor)",
      "Male Washroom (5th Floor)",
      "Lift Lobby to Right Side (5th Floor)",
      "Lift Lobby to Left Side (5th Floor)",
    ].map(photo),
  },
  {
    formNumber: 6,
    label: "7th Floor Form",
    checkpoints: [
      "Terrace Pic 1 (7th Floor)",
      "Terrace Pic 2 (7th Floor)",
      "Upper Terrace (7th Floor)",
      "Female Washroom (7th Floor)",
      "Male Washroom (7th Floor)",
      "Handicap Washroom (7th Floor)",
      "Lift Lobby (7th Floor)",
    ].map(photo),
  },
  {
    formNumber: 7,
    label: "Lift Form",
    checkpoints: ["Lift-1", "Lift-2", "Lift-3", "Lift-4", "Lift-5 (Service Lift)"].map(photo),
  },
];

// Nature Park forms — same shape as ONE_BUSINESS_CENTER_FORMS. Mirrors
// backend/constants/natureParkForms.js — kept in sync manually. Forms are
// added as the coordinator shares them.
export const NATURE_PARK_FORMS = [
  {
    formNumber: 1,
    label: "Nature Park-1",
    checkpoints: [
      "Western Plaza Light Pic",
      "Northern Park Light Pic",
      "Central Park Light Pic",
      "Western Plaza Fountain Pic",
      "Main Gate Fountain Pic",
      "Maintenance office Pic",
      "Cricket Ground Pic",
      "Basketball Court Pic",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 2,
    label: "Nature Park-2",
    checkpoints: [
      "Centre Fountain Pic",
      "Western Plaza Fountain Pic",
      "Road Pic",
      "Central Park Bio Pond Pic",
      "Northern Park Bio Pond Pic",
      "Northern Park Tile Pic",
      "Central Park Tile Pic",
      "Western Plaza Tile Pic",
      "Kids Play Area-1 Pic",
      "Kids Play Area-2 Pic",
      "Northern Park Clean Pic",
      "Central Park Clean Pic",
      "Western Plaza Clean Pic",
      "Main Gate Fountain Pic",
      "Central Park Raindance Pic",
      "Northern Park Raindance Pic",
      "Basketball Court Clean Pic",
      "Uniform Pic",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Regal Garden forms — same shape as NATURE_PARK_FORMS. Mirrors
// backend/constants/regalGardenForms.js — kept in sync manually.
export const REGAL_GARDEN_FORMS = [
  {
    formNumber: 1,
    label: "Regal Garden Cleaning Checkpoint",
    checkpoints: Array.from({ length: 12 }, (_, i) => `Checkpoint ${i + 1}`).map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 2,
    label: "RG-1",
    checkpoints: Array.from({ length: 13 }, (_, i) => i + 3).flatMap((floor) => {
      const suffix = floor === 3 ? "rd" : "th";
      return [
        { label: `Corridor (${floor}${suffix} Floor)`, type: "photo" },
        { label: `Dustbin (${floor}${suffix} Floor)`, type: "photo" },
      ];
    }),
  },
  {
    formNumber: 3,
    label: "RG-2",
    checkpoints: [
      "Reception Area (Ground Floor)",
      "Male Washroom (Ground Floor)",
      "Female Washroom (Ground Floor)",
      "Gallery Photo (Ground Floor)",
      "Service Lift",
      "Passenger Lift-1",
      "Passenger Lift-2",
      "Parking-1 (Basement 1)",
      "Parking-2 (Basement 1)",
      "Parking-3 (Basement 1)",
      "Parking-1 (Basement 2)",
      "Parking-2 (Basement 2)",
      "Fire Room (Basement 2)",
      "Pump Room (Basement 2)",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 4,
    label: "RG-Commercial Form",
    checkpoints: [
      "1st Floor Corridor-1",
      "1st Floor Corridor-2",
      "1st Floor Dustbin",
      "1st Floor Male Washroom",
      "1st Floor Female Washroom",
      "2nd Floor Corridor-1",
      "2nd Floor Corridor-2",
      "2nd Floor Dustbin",
      "2nd Floor Male Washroom",
      "2nd Floor Female Washroom",
      "Commercial Lift",
      "Escalator",
      "Outer Stairs",
      "Parking",
      "Fountain-Regal Centre",
      "Fountain-Regal Garden",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Milestone forms — same shape as NEO_MERIDIAN_FORMS. Mirrors
// backend/constants/milestoneForms.js — kept in sync manually.
export const MILESTONE_FORMS = [
  {
    formNumber: 1,
    label: "Milestone Cleaning Form",
    checkpoints: [
      "2nd Floor Cleaning Pic",
      "3rd Floor Cleaning Pic",
      "Washroom Cleaning Pic at 3rd Floor",
      "4th Floor Cleaning Pic",
      "5th Floor Cleaning Pic",
      "Washroom Cleaning Pic at 5th Floor",
      "Swimming Pool Cleaning Pic",
      "Common Area Cleaning Pic",
      "Lift-1 Cleaning Pic",
      "Lift-2 Cleaning Pic",
      "Maintenance Incharge Uniform Image",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// School forms — same shape as MILESTONE_FORMS. Mirrors
// backend/constants/schoolForms.js — kept in sync manually. 2 forms
// expected, added once the coordinator shares their checkpoints.
export const SCHOOL_FORMS = [
  {
    formNumber: 1,
    label: "External Area School Cleaning Form",
    checkpoints: [
      { label: "Basket Ball Court", type: "photo" },
      { label: "Cricket Ground", type: "photo" },
      { label: "Football Ground", type: "photo" },
      { label: "Lawn Tenis Area", type: "photo" },
      { label: "Skateing Area", type: "photo" },
      { label: "Gate 1 to Gate 2 Main Road (External Side)", type: "photo" },
      { label: "Gate 1 to Gate 2 Main Road (Internal Side)", type: "photo" },
      { label: "Bus Stand Garden", type: "photo" },
      { label: "Gate 2 to Back Side Area End", type: "photo" },
      { label: "Gate 1 to Back Side Area End", type: "photo" },
      { label: "Outdoor Activity area at Ground Floor", type: "photo" },
      { label: "Terrace Cleaning (Only Sunday)", type: "photo", required: false },
    ],
  },
  {
    formNumber: 2,
    label: "Internal Area School Cleaning Form",
    checkpoints: [
      { label: "Admin Area at Ground Floor", type: "photo" },
      { label: "Ground Floor Entrance Lobby", type: "photo" },
      { label: "Entrance Lobby to Auditorium", type: "photo" },
      { label: "Auditorium to Entrance Lobby", type: "photo" },
      { label: "Lift", type: "photo" },
      { label: "Auditorium Room Only Sunday", type: "photo", required: false },
      { label: "PT Hall Only Sunday", type: "photo", required: false },
      { label: "First Floor Entire Lobby-1", type: "photo" },
      { label: "First Floor Entire Lobby-2", type: "photo" },
      { label: "First Floor Entrance Lobby", type: "photo" },
      { label: "Second Floor Entrance Lobby", type: "photo" },
      { label: "Second Floor Lobby", type: "photo" },
      { label: "Ground Floor Washroom-1 - Boys", type: "photo" },
      { label: "Ground Floor Washroom-2 - Boys", type: "photo" },
      { label: "First Floor Washroom 1 - Boys", type: "photo" },
      { label: "First Floor Washroom 2 - Boys", type: "photo" },
      { label: "Second Floor Washroom - Boys", type: "photo" },
      { label: "Ground Floor Washroom 1 - Girls", type: "photo" },
      { label: "Ground Floor Washroom 2 - Girls", type: "photo" },
      { label: "First Floor Washroom 1 - Girls", type: "photo" },
      { label: "First Floor Washroom 2 - Girls", type: "photo" },
      { label: "Second Floor Washroom - Girls", type: "photo" },
      { label: "Roof Cleaning Only Sunday", type: "photo", required: false },
      { label: "DG Fuel Pic", type: "photo" },
    ],
  },
];

// Sample Apartment forms — same shape as MILESTONE_FORMS. Mirrors
// backend/constants/sampleApartmentForms.js — kept in sync manually. 3 forms
// expected, added once the coordinator shares their checkpoints.
export const SAMPLE_APARTMENT_FORMS = [
  {
    formNumber: 1,
    label: "EG Sample Apartments Cleaning Form",
    checkpoints: [
      { label: "EG-101 2 BHK - Cleaning Image 1", type: "photo" },
      { label: "EG-101 2 BHK - Cleaning Image 2", type: "photo" },
      { label: "EG-102 2 BHK - Cleaning Image 1", type: "photo" },
      { label: "EG-102 2 BHK - Cleaning Image 2", type: "photo" },
      { label: "EG-117 3 BHK - Cleaning Image 1", type: "photo" },
      { label: "EG-117 3 BHK - Cleaning Image 2", type: "photo" },
      { label: "EG-118 1 RK - Cleaning Image 1", type: "photo" },
      { label: "EG-118 1 RK - Cleaning Image 2", type: "photo" },
      { label: "Villa-43 - Cleaning Image 1", type: "photo" },
      { label: "Villa-43 - Cleaning Image 2", type: "photo" },
    ],
  },
  {
    formNumber: 2,
    label: "Garden City Sample Unit Cleaning Form",
    checkpoints: [
      { label: "Flat-1 - Image 1", type: "photo" },
      { label: "Flat-1 - Image 2", type: "photo" },
      { label: "Flat-2 - Image 1", type: "photo" },
      { label: "Flat-2 - Image 2", type: "photo" },
      { label: "Flat-3 - Image 1", type: "photo" },
      { label: "Flat-3 - Image 2", type: "photo" },
    ],
  },
  {
    formNumber: 3,
    label: "Regal Garden Sample Unit Form",
    checkpoints: [
      { label: "Living Area (Villa)", type: "photo" },
      { label: "Kitchen (Villa)", type: "photo" },
      { label: "Store Room (Villa)", type: "photo" },
      { label: "Balcony Area (Villa)", type: "photo" },
      { label: "1st Room (First Floor-Villa)", type: "photo" },
      { label: "2nd Room (First Floor-Villa)", type: "photo" },
      { label: "1st Room (Second Floor-Villa)", type: "photo" },
      { label: "2nd Room (Second Floor-Villa)", type: "photo" },
      { label: "Pooja Room (Second Floor-Villa)", type: "photo" },
      { label: "Servent Room (Third Floor-Villa)", type: "photo" },
      { label: "Living Area (Panthouse)", type: "photo" },
      { label: "Kitchen (Panthouse)", type: "photo" },
      { label: "Dinning Area (Panthouse)", type: "photo" },
      { label: "Balcony (Panthouse)", type: "photo" },
      { label: "Room-1 (Panthouse)", type: "photo" },
      { label: "Room-2 (Panthouse)", type: "photo" },
      { label: "Room-3 (Panthouse)", type: "photo" },
      { label: "Room-4 (Panthouse)", type: "photo" },
      { label: "Servent Room (Panthouse)", type: "photo" },
    ],
  },
];

// Weekly Update Other Projects forms — same shape as MILESTONE_FORMS, all
// plain photo checkpoints. Mirrors backend/constants/weeklyUpdateForms.js —
// kept in sync manually.
export const WEEKLY_UPDATE_FORMS = [
  {
    formNumber: 1,
    label: "Weekly Update Form",
    checkpoints: [
      "Image of Gulmohar City",
      "Image of Orchid Green",
      "Image of Green Park",
      "Image of Garden Place",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Hyde Park forms — same shape as MILESTONE_FORMS, plus one "select"-type
// checkpoint (Water Coming in Motor: Yes/No), same pattern as Head Office's
// Handwash checkpoint. Mirrors backend/constants/hydeParkForms.js — kept in
// sync manually.
export const HYDE_PARK_FORMS = [
  {
    formNumber: 1,
    label: "Hyde Park Cleaning Form",
    checkpoints: [
      { label: "Image of Boundary-1", type: "photo" },
      { label: "Image of Boundary-2", type: "photo" },
      { label: "Image of Boundary-3", type: "photo" },
      { label: "Image of Boundary-4", type: "photo" },
      { label: "Image of Water Motor", type: "photo" },
      { label: "Maintenance Incharge Uniform Image", type: "photo" },
      { label: "Water Coming in Motor", type: "select", options: ["Yes", "No"] },
    ],
  },
];

// Silver Estate Office forms — same shape as HYDE_PARK_FORMS (all plain
// photo checkpoints, no select/text rows). Mirrors
// backend/constants/silverEstateOfficeForms.js — kept in sync manually.
export const SILVER_ESTATE_OFFICE_FORMS = [
  {
    formNumber: 1,
    label: "Silver Estate Office Cleaning Form",
    checkpoints: [
      "Parking Area",
      "Reception Mirror",
      "Reception Desk",
      "Reception Area",
      "Lounge -1",
      "Lounge -2",
      "Kitchen",
      "Conference Area",
      "Conference Area Lobby",
      "Ajay Sir Cabin Desk",
      "Conference Mirror-1",
      "Conference Mirror-2",
      "Washroom",
      "Sales Area",
      "Aditya Sir Desk",
      "Bade Sir Desk",
      "Bade Sir Cabin",
      "Bade Sir Cabin's Dustbin",
      "Work Station-1",
      "Work Station-2",
      "Work Station-3",
      "Lunch Room Table",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Neo Meridian forms — same shape as REGAL_GARDEN_FORMS. Mirrors
// backend/constants/neoMeridianForms.js — kept in sync manually.
export const NEO_MERIDIAN_FORMS = [
  {
    formNumber: 1,
    label: "GST Cleaning Form",
    checkpoints: [
      "Basement Parking 2",
      "1st Floor Washroom",
      "Basement Parking 1",
      "Common Gallery Back Side",
      "Basement Parking 3",
      "1st Floor Female Washroom",
      "Fire Room",
      "Electric Room",
      "Common Gallery Sale Tax Office",
      "1st Floor Water Cooler",
      "Lift 1 Internal",
      "Lift 2 Internal",
      "Lift Room",
      "Main Gate Stairs",
      "Main Gate Common Parking",
      "Sale Tax 2nd Floor Balcony Area",
      "Main Road Common Parking 2",
      "Sale Tax Common Gallery Washroom",
      "Staircase Barista Side",
      "Staircase Car 24 Side",
      "Terrace Area Near Lift Room",
      "Terrace Pic 1",
      "Terrace Pic 2",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Head Office forms — same shape as REGAL_GARDEN_FORMS. Mirrors
// backend/constants/headOfficeForms.js — kept in sync manually. Form count
// is not yet known — forms will be added here one at a time once the
// coordinator shares the checklist content.
export const HEAD_OFFICE_FORMS = [
  {
    formNumber: 1,
    label: "Male Washroom Form",
    checkpoints: [
      { label: "Urinal (1+2+3)", type: "photo" },
      { label: "WC-1", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 2,
    label: "Female Washroom Form",
    checkpoints: [
      { label: "WC-1", type: "photo" },
      { label: "WC-2", type: "photo" },
      { label: "WC-3", type: "photo" },
      { label: "Dustbin", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 3,
    label: "Guest Washroom Form",
    checkpoints: [
      { label: "Urinal", type: "photo" },
      { label: "WC-1", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 4,
    label: "Chairman Washroom Form-1",
    checkpoints: [
      { label: "WC", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Dustbin", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 5,
    label: "Handicap Washroom Form",
    checkpoints: [
      { label: "WC", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Dustbin", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 6,
    label: "Desk Cleaning Form",
    checkpoints: [
      "MDO Workstation Desk",
      "Ananya Mam Desk",
      "Rahul Sir Desk",
      "Yogesh Sir Desk",
      "Jalaj Sir Desk",
      "Rakesh Sir Desk",
      "AGM Cabin Desk-1",
      "AGM Cabin Desk-2",
      "CRM Desk",
      "Account Desk",
      "HR Desk",
      "Marketing-1 Desk",
      "Marketing-2 Desk",
      "Conference Desk",
      "Lunch Room table",
      "Jinesh Sir Desk",
      "Reception Desk (Counter)",
      "Bade Sir Desk",
      "Monika Desk",
      "Bade Sir Workstation Desk",
      "Kitchen",
      "Huddle Room-1 Desk",
      "Huddle Room-2 Desk",
      "Huddle Room-3 Desk",
      "Huddle Room-4 Desk",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 7,
    label: "Mirror Cleaning Form",
    checkpoints: [
      "MDO Workstation Mirror",
      "Ananya Mam Cabin's Mirror",
      "Rahul Sir's Cabin Mirror",
      "Yogesh Sir's Cabin Mirror",
      "Jalaj Sir's Cabin Mirror",
      "Rakesh Sir's Cabin Mirror",
      "AGM Cabin's Mirror",
      "Workspace Mirror-1",
      "Workspace Mirror-2",
      "Conference Mirror",
      "Lunch Room Mirror",
      "Jinesh Sir Cabin's Mirror",
      "Bade Sir Cabin's Mirror",
      "Huddle Room-1 Mirror",
      "Huddle Room-2 Mirror",
      "Huddle Room-3 Mirror",
      "Huddle Room-4 Mirror",
      "Kitchen Mirror",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 8,
    label: "MCB Form",
    checkpoints: [
      "MCB Box-1 (Near MDO Cabin)",
      "MCB Box-2 (Near MDO Cabin)",
      "MCB Box-3 (Near MDO Cabin)",
      "MCB Box-1 (Near Counter Reception)",
      "MCB Box-2 (Near Counter Reception)",
      "MCB Box-3 (Near Counter Reception)",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 9,
    label: "Floor Form",
    checkpoints: [
      "Rahul Sir Cabin floor",
      "Ananya Mam Cabin floor",
      "MDO Workstation floor",
      "Yogesh Sir Cabin floor",
      "Jalaj Sir Cabin floor",
      "Rakesh Sir Cabin floor",
      "Jinesh Sir Cabin floor",
      "AGM Cabin floor",
      "Conference floor",
      "Workstation floor-1",
      "Workstation floor-2",
      "Bade Sir Cabin floor",
      "Monica Mam Cabin floor",
      "Workstation area (Bade Sir) floor",
      "Coffee Machine Cleaning",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 10,
    label: "Lobby Cleaning Form",
    checkpoints: [
      "Counter Reception",
      "Counter Reception Lobby-1",
      "Counter Reception Lobby-2",
      "MDO Lobby-1",
      "MDO Lobby-2",
      "Kitchen Lobby",
      "Lunch Room Lobby",
      "Workstation area Lobby-1",
      "Workstation area Lobby-2",
      "Director area Lobby-1",
      "Director area Lobby-2",
      "Director area Lobby-3",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 11,
    label: "Sales - Mirror Cleaning Form",
    checkpoints: [
      "Negotiation Room-1 Mirror",
      "Negotiation Room-2 Mirror",
      "Meeting Laugh-1 Mirror",
      "Meeting Laugh-2 Mirror",
      "Meeting Laugh-3 Mirror",
      "Meeting Laugh-4 Mirror",
      "Reception area Mirror",
      "AGM/GM Cabin Mirror",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 12,
    label: "Sales Area Cleaning",
    checkpoints: [
      "OBC Main Reception Desk",
      "OBC Main Reception area-1",
      "OBC Main Reception area-2",
      "Meeting Room-1",
      "Meeting Room-2",
      "Sales Reception Desk",
      "Sales Reception area",
      "CRM - Laugh",
      "Meeting Laugh-1",
      "Meeting Laugh-2",
      "Meeting Laugh-3",
      "Meeting Laugh-4",
      "Cafe Reception",
      "Sofa-1",
      "Sofa-2",
      "Sofa-3",
      "Regal Model",
      "Eden Model",
      "Sitting area",
      "AGM Desk",
      "RM Desk",
      "Negotiation room-1",
      "Negotiation room-2",
    ].map((label) => ({ label, type: "photo" })),
  },
  {
    formNumber: 13,
    label: "Chairman Washroom Form-2",
    checkpoints: [
      { label: "WC", type: "photo" },
      { label: "Mirror", type: "photo" },
      { label: "Dustbin", type: "photo" },
      { label: "Floor", type: "photo" },
      { label: "Handwash", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    formNumber: 14,
    label: "Banquet Hall Terrace Floor",
    checkpoints: ["Banquet Hall-1", "Banquet Hall-2", "Banquet Hall-3", "Banquet Hall-4"].map((label) => ({
      label,
      type: "photo",
    })),
  },
  {
    formNumber: 15,
    label: "Sales MCB Form",
    checkpoints: ["MCB-1", "MCB-2"].map((label) => ({ label, type: "photo" })),
  },
];

// Eden Garden forms — same shape as REGAL_GARDEN_FORMS. Mirrors
// backend/constants/edenGardenForms.js — kept in sync manually.
// Floors not listed here have just 1 dustbin.
const EG_DUSTBIN_COUNTS = { 2: 2, 5: 2, 7: 2, 10: 2 };
const EG_FLOORS = Array.from({ length: 10 }, (_, i) => i + 1);
const egFloorSuffix = (floor) => (floor === 1 ? "st" : floor === 2 ? "nd" : floor === 3 ? "rd" : "th");

export const EDEN_GARDEN_FORMS = [
  {
    formNumber: 1,
    label: "EG Form-1",
    // All corridors (floor by floor), then all dustbins (floor by floor),
    // then Fire System last — grouped by checkpoint type rather than
    // interleaved per floor.
    checkpoints: [
      ...EG_FLOORS.flatMap((floor) => {
        const suffix = egFloorSuffix(floor);
        return [
          { label: `Corridor-1 (${floor}${suffix} Floor)`, type: "photo" },
          { label: `Corridor-2 (${floor}${suffix} Floor)`, type: "photo" },
        ];
      }),
      ...EG_FLOORS.flatMap((floor) => {
        const suffix = egFloorSuffix(floor);
        const dustbinCount = EG_DUSTBIN_COUNTS[floor] || 1;
        return Array.from({ length: dustbinCount }, (_, i) => ({
          label: `Dustbin-${i + 1} (${floor}${suffix} Floor)`,
          type: "photo",
        }));
      }),
      { label: "Fire System (Terrace Floor)", type: "photo" },
    ],
  },
  {
    formNumber: 2,
    label: "EG Form-2",
    checkpoints: [
      "Lift-1",
      "Lift-2",
      "Lift-3",
      "Lift-4",
      "Lift Lobby-1 (Ground Floor)",
      "Lift Lobby-2 (Ground Floor)",
      "Outer Parking-1",
      "Outer Parking-2",
      "Outer Parking-3",
      "Outer Parking-4",
      "Driveway (Lobby 1 to Lobby 2)",
    ].map((label) => ({ label, type: "photo" })),
  },
];

// Property Management forms — Regal Garden / Eden Garden / Garden City.
// Unrelated to the Housekeeping "Regal Garden" / "Garden City" modules above
// (hence the pm* prefix on every identifier). All 3 projects share the same
// single form ("Unit Photographs Form") — a shared entry page lets the field
// staffer pick their Project first, then routes them to that project's own
// public form (see PropertyManagementFormEntry.jsx), so the submission lands
// in the right project's own Submissions/Daily Report/Admin Report.
const PM_UNIT_PHOTOS_CHECKPOINTS = [
  { label: "Unit No.", type: "text" },
  { label: "Kitchen Photo", type: "photo", required: false },
  { label: "Washroom Photo-1", type: "photo", required: false },
  { label: "Washroom Photo-2", type: "photo", required: false },
  { label: "Washroom Photo-3", type: "photo", required: false },
  { label: "Balcony", type: "photo", required: false },
  { label: "Photo-1", type: "photo", required: false },
  { label: "Photo-2", type: "photo", required: false },
  { label: "Photo-3", type: "photo", required: false },
];
export const PM_REGAL_GARDEN_FORMS = [{ formNumber: 1, label: "Unit Photographs Form", checkpoints: PM_UNIT_PHOTOS_CHECKPOINTS }];
export const PM_EDEN_GARDEN_FORMS = [{ formNumber: 1, label: "Unit Photographs Form", checkpoints: PM_UNIT_PHOTOS_CHECKPOINTS }];
export const PM_GARDEN_CITY_FORMS = [{ formNumber: 1, label: "Unit Photographs Form", checkpoints: PM_UNIT_PHOTOS_CHECKPOINTS }];

// Maps the Project dropdown on the shared Property Management entry form to
// that project's own public-form route, so one shared link/QR code can route
// to any of the 3 projects' existing Submission pipelines.
export const PM_PROJECT_FORM_ROUTES = {
  "Regal Garden": "/pm-regal-garden-form/1",
  "Garden City": "/pm-garden-city-form/1",
  "Eden Garden": "/pm-eden-garden-form/1",
};

function patrolSiteNavItem({ label, slug }) {
  return {
    label,
    permission: { module: "patrol", action: "view" },
    children: [
      { label: "Submissions", path: `/security/patrol/${slug}/submissions` },
      {
        label: "Daily Report",
        path: `/security/patrol/${slug}/daily-report`,
        permission: { module: "patrol", action: "edit" },
      },
      { label: "Admin Report View", path: `/security/patrol/${slug}/admin-report` },
      // Garden City has its own fixed 51-slot schedule and dedicated KPI
      // page; every other site instead checks each submitted round (a
      // guard's assigned date + hourly time-slot) against that slot's own
      // window — no per-checkpoint schedule needed there.
      { label: "Guard KPI", path: `/security/patrol/${slug}/guard-kpi` },
    ],
  };
}

export const NAV_SECTIONS = [
  {
    id: "operations",
    items: [
      {
        label: "Housekeeping",
        icon: Sparkles,
        children: [
          {
            label: "Garden City",
            permission: { module: "gcHousekeeping", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/garden-city/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/garden-city/daily-report",
                permission: { module: "gcHousekeeping", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/garden-city/admin-report" },
              { label: "KPI", path: "/housekeeping/garden-city/kpi" },
            ],
          },
          {
            label: "One Business Center",
            permission: { module: "oneBusinessCenter", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/one-business-center/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/one-business-center/daily-report",
                permission: { module: "oneBusinessCenter", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/one-business-center/admin-report" },
              { label: "KPI", path: "/housekeeping/one-business-center/kpi" },
            ],
          },
          {
            label: "Nature Park",
            permission: { module: "naturePark", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/nature-park/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/nature-park/daily-report",
                permission: { module: "naturePark", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/nature-park/admin-report" },
              { label: "KPI", path: "/housekeeping/nature-park/kpi" },
            ],
          },
          {
            label: "Regal Garden",
            permission: { module: "regalGarden", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/regal-garden/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/regal-garden/daily-report",
                permission: { module: "regalGarden", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/regal-garden/admin-report" },
              { label: "KPI", path: "/housekeeping/regal-garden/kpi" },
            ],
          },
          {
            label: "Eden Garden",
            permission: { module: "edenGarden", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/eden-garden/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/eden-garden/daily-report",
                permission: { module: "edenGarden", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/eden-garden/admin-report" },
              { label: "KPI", path: "/housekeeping/eden-garden/kpi" },
            ],
          },
          {
            label: "Neo Meridian",
            permission: { module: "neoMeridian", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/neo-meridian/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/neo-meridian/daily-report",
                permission: { module: "neoMeridian", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/neo-meridian/admin-report" },
              { label: "KPI", path: "/housekeeping/neo-meridian/kpi" },
            ],
          },
          {
            label: "Head Office",
            permission: { module: "headOffice", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/head-office/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/head-office/daily-report",
                permission: { module: "headOffice", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/head-office/admin-report" },
              { label: "KPI", path: "/housekeeping/head-office/kpi" },
            ],
          },
          {
            label: "Milestone",
            permission: { module: "milestone", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/milestone/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/milestone/daily-report",
                permission: { module: "milestone", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/milestone/admin-report" },
              { label: "KPI", path: "/housekeeping/milestone/kpi" },
            ],
          },
          {
            label: "School",
            permission: { module: "school", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/school/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/school/daily-report",
                permission: { module: "school", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/school/admin-report" },
              { label: "KPI", path: "/housekeeping/school/kpi" },
            ],
          },
          {
            label: "Weekly Update Other Projects",
            permission: { module: "weeklyUpdate", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/weekly-update/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/weekly-update/daily-report",
                permission: { module: "weeklyUpdate", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/weekly-update/admin-report" },
              { label: "KPI", path: "/housekeeping/weekly-update/kpi" },
            ],
          },
          {
            label: "Hyde Park",
            permission: { module: "hydePark", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/hyde-park/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/hyde-park/daily-report",
                permission: { module: "hydePark", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/hyde-park/admin-report" },
              { label: "KPI", path: "/housekeeping/hyde-park/kpi" },
            ],
          },
          {
            label: "Silver Estate Office",
            permission: { module: "silverEstateOffice", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/silver-estate-office/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/silver-estate-office/daily-report",
                permission: { module: "silverEstateOffice", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/silver-estate-office/admin-report" },
              { label: "KPI", path: "/housekeeping/silver-estate-office/kpi" },
            ],
          },
        ],
      },
      {
        label: "Property Management",
        icon: Building2,
        children: [
          {
            label: "Regal Garden",
            permission: { module: "pmRegalGarden", action: "view" },
            children: [
              { label: "Submissions", path: "/property-management/pm-regal-garden/submissions" },
              {
                label: "Daily Report",
                path: "/property-management/pm-regal-garden/daily-report",
                permission: { module: "pmRegalGarden", action: "edit" },
              },
              { label: "Admin Report View", path: "/property-management/pm-regal-garden/admin-report" },
              { label: "KPI", path: "/property-management/pm-regal-garden/kpi" },
            ],
          },
          {
            label: "Eden Garden",
            permission: { module: "pmEdenGarden", action: "view" },
            children: [
              { label: "Submissions", path: "/property-management/pm-eden-garden/submissions" },
              {
                label: "Daily Report",
                path: "/property-management/pm-eden-garden/daily-report",
                permission: { module: "pmEdenGarden", action: "edit" },
              },
              { label: "Admin Report View", path: "/property-management/pm-eden-garden/admin-report" },
              { label: "KPI", path: "/property-management/pm-eden-garden/kpi" },
            ],
          },
          {
            label: "Garden City",
            permission: { module: "pmGardenCity", action: "view" },
            children: [
              { label: "Submissions", path: "/property-management/pm-garden-city/submissions" },
              {
                label: "Daily Report",
                path: "/property-management/pm-garden-city/daily-report",
                permission: { module: "pmGardenCity", action: "edit" },
              },
              { label: "Admin Report View", path: "/property-management/pm-garden-city/admin-report" },
              { label: "KPI", path: "/property-management/pm-garden-city/kpi" },
            ],
          },
        ],
      },
      {
        label: "Hospitality",
        icon: Hotel,
        children: [
          {
            label: "Garden City Club",
            permission: { module: "gcClub", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/garden-city-club/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/garden-city-club/daily-report",
                permission: { module: "gcClub", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/garden-city-club/admin-report" },
              { label: "KPI", path: "/housekeeping/garden-city-club/kpi" },
            ],
          },
          {
            label: "Neoteric Reserve Club",
            permission: { module: "reserveClub", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/reserve-club/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/reserve-club/daily-report",
                permission: { module: "reserveClub", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/reserve-club/admin-report" },
              { label: "KPI", path: "/housekeeping/reserve-club/kpi" },
            ],
          },
          {
            label: "Regal Garden Club",
            permission: { module: "regalGardenClub", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/regal-garden-club/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/regal-garden-club/daily-report",
                permission: { module: "regalGardenClub", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/regal-garden-club/admin-report" },
              { label: "KPI", path: "/housekeeping/regal-garden-club/kpi" },
            ],
          },
          {
            label: "Sample Apartment",
            permission: { module: "sampleApartment", action: "view" },
            children: [
              { label: "Submissions", path: "/housekeeping/sample-apartment/submissions" },
              {
                label: "Daily Report",
                path: "/housekeeping/sample-apartment/daily-report",
                permission: { module: "sampleApartment", action: "edit" },
              },
              { label: "Admin Report View", path: "/housekeeping/sample-apartment/admin-report" },
              { label: "KPI", path: "/housekeeping/sample-apartment/kpi" },
            ],
          },
        ],
      },
      {
        label: "Security",
        icon: Shield,
        children: [
          ...PATROL_SITES.map(patrolSiteNavItem),
          {
            label: "Night Guard",
            permission: { module: "nightGuard", action: "view" },
            children: [
              { label: "Submissions", path: "/security/night-guard/submissions" },
              {
                label: "Daily Report",
                path: "/security/night-guard/daily-report",
                permission: { module: "nightGuard", action: "edit" },
              },
              { label: "Admin Report View", path: "/security/night-guard/admin-report" },
              { label: "Guard KPI", path: "/security/night-guard/guard-kpi" },
            ],
          },
          {
            label: "Fire Mock Drill",
            permission: { module: "fireMockDrill", action: "view" },
            children: [
              { label: "Submissions", path: "/security/fire-mock-drill/submissions" },
              {
                label: "Daily Report",
                path: "/security/fire-mock-drill/daily-report",
                permission: { module: "fireMockDrill", action: "edit" },
              },
              { label: "Admin Report View", path: "/security/fire-mock-drill/admin-report" },
              { label: "KPI", path: "/security/fire-mock-drill/kpi" },
            ],
          },
          {
            label: "Maintenance Staff In/Out",
            children: [
              {
                label: "Submissions",
                path: "/security/maintenance-staff-in-out/submissions",
                permission: { module: "maintenanceStaffInOut", action: "view" },
              },
              {
                label: "Key Handover",
                path: "/security/key-handover/submissions",
                permission: { module: "keyHandover", action: "view" },
              },
            ],
          },
        ],
      },
      {
        label: "HRMS_HH",
        icon: Clock,
        children: [
          { label: "Scan Attendance", path: "/attendance/scan", permission: { module: "attendance", action: "edit" } },
          { label: "Attendance Records", path: "/attendance/records", permission: { module: "attendance", action: "view" } },
          { label: "Team Attendance", path: "/attendance/team", permission: { module: "attendance", action: "view" } },
          { label: "Overtime", path: "/attendance/overtime", permission: { module: "attendance", action: "edit" } },
          { label: "Payroll", path: "/attendance/payroll", permission: { module: "payroll", action: "view" } },
          { label: "Site Locations", path: "/attendance/sites", permission: { module: "siteLocations", action: "edit" } },
        ],
      },
      {
        label: "Vehicle Management",
        icon: Car,
        permission: { module: "vehicleManagement", action: "view" },
        children: [
          { label: "Daily Basis Ride — Submissions", path: "/vehicle/daily-basis-ride/submissions" },
          { label: "Vehicle Daily Report", path: "/vehicle/daily-basis-ride/daily-report" },
          { label: "Slot Booking", path: "/vehicle/slot-booking/submissions" },
          { label: "Documentation", path: "/vehicle/documentation" },
        ],
      },
      {
        label: "Maintenance Audit",
        icon: ClipboardCheck,
        permission: { module: "maintenanceAudit", action: "view" },
        children: [{ label: "Submissions", path: "/maintenance-audit/submissions" }],
      },
      {
        label: "MIS",
        icon: BarChart3,
        permission: { module: "mis", action: "view" },
        children: [
          { label: "Doer Management", path: "/mis/doer-management" },
          { label: "KPI", path: "/mis/kpi" },
          { label: "Security KPI", path: "/mis/security-kpi" },
        ],
      },
      {
        label: "Meter Reading",
        icon: Gauge,
        permission: { module: "meterReading", action: "view" },
        children: [
          { label: "Submissions", path: "/meter-reading/submissions" },
          { label: "Daily Report", path: "/meter-reading/daily-report", permission: { module: "meterReading", action: "edit" } },
          { label: "Admin Report View", path: "/meter-reading/admin-report" },
          { label: "KPI", path: "/meter-reading/kpi" },
          { label: "Dashboard", path: "/meter-reading/dashboard" },
        ],
      },
      {
        label: "Maintenance Uniform",
        icon: Shirt,
        permission: { module: "maintenanceUniform", action: "view" },
        children: [
          { label: "Submissions", path: "/admin/maintenance-uniform/submissions" },
          {
            label: "Daily Report",
            path: "/admin/maintenance-uniform/daily-report",
            permission: { module: "maintenanceUniform", action: "edit" },
          },
          { label: "Admin Report View", path: "/admin/maintenance-uniform/admin-report" },
          { label: "Staff List", path: "/admin/maintenance-uniform/staff-list" },
          { label: "KPI", path: "/admin/maintenance-uniform/kpi" },
        ],
      },
      {
        label: "Maintenance Staff",
        icon: UserCog,
        path: "/admin/maintenance-staff",
        permission: { module: "maintenanceStaff", action: "view" },
      },
      { label: "User Management", icon: Users, path: "/admin/users", permission: { module: "users", action: "view" } },
    ],
  },
];
