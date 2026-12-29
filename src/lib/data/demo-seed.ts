import type {
  AboutContent,
  Article,
  ContactSettings,
  Driver,
  Enquiry,
  MediaItem,
  MotorsportEvent,
  RaceResult,
} from "@/types/database";

/**
 * Fictional demonstration dataset for APP_MODE=demo.
 * NEVER deployed to live production client environments.
 * Contains:
 * - 8 drivers (7 published, 1 draft to demonstrate draft isolation)
 * - 10 events (9 published, 1 draft) — upcoming championships, training, completed
 * - 30 race results linked to events & drivers
 * - 20 media items (images + allowlisted YouTube/Vimeo demo video links)
 * - 8 news & race report articles (7 published, 1 draft)
 * - 5 sample enquiries (general + B2B across New / Contacted / Closed)
 */

const now = "2026-12-29T10:00:00.000Z";

export const DEMO_DRIVERS: Driver[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "arjun-nair",
    name: "Arjun Nair",
    photo_path: "/images/driver-1.jpg",
    biography:
      "Arjun Nair is a fictional lead open-wheel competitor featured in this demonstration platform. Known for calm tyre management in high-degradation stints and decisive late-braking overtakes, he heads the team's flagship single-seater entry.\n\nAcross four progressive championship campaigns, Arjun transitioned from regional karting instruction into national formula competition, working closely with race engineers on aero balance and wet-line consistency.",
    career_summary:
      "2022–2023 Regional Formula Challenger · 2024 National Formula Vice-Champion (Demo) · 2025–2026 Velox Lead Open-Wheel Driver (Demo).",
    category: "Formula Open-Wheel",
    team: "Velox Factory Formula (Demo)",
    achievements: [
      "Multiple pole positions across southern circuit rounds (Demo)",
      "Fastest race lap record — Coastal Night Sprint (Demo)",
      "Academy Mentor of the Year 2025 (Demo)",
      "12 career podium finishes in single-seater classes (Demo)",
    ],
    stats: {
      starts: 42,
      wins: 9,
      podiums: 19,
      poles: 11,
      championships: 1,
      fastest_laps: 8,
      nationality: "India",
      car_number: "07",
      debut_year: 2021,
    },
    sort_order: 1,
    is_featured: true,
    publication_status: "published",
    published_at: "2026-01-15T08:00:00.000Z",
    created_at: "2026-01-10T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "clara-hendricks",
    name: "Clara Hendricks",
    photo_path: "/images/driver-2.jpg",
    biography:
      "Clara Hendricks is a fictional GT3 endurance specialist created for the demonstration roster. Her razor-sharp night-stint rhythm and faultless pit-in discipline anchor the squad's multi-hour endurance efforts.\n\nBeyond race weekends, Clara leads simulator correlation reviews and works with partner hospitality groups for trackside engineering briefings.",
    career_summary:
      "2021 European Club GT Rookie (Demo) · 2023–2024 Intercontinental Endurance Cup Top 5 (Demo) · 2025–2026 Velox GT3 Endurance Lead (Demo).",
    category: "GT3 Endurance",
    team: "Velox GT Endurance (Demo)",
    achievements: [
      "Class victory — 6-Hour Twilight Endurance (Demo)",
      "Zero track-limit penalties across 2026 season stints (Demo)",
      "Best Night Stint Award — Asia Endurance Open (Demo)",
    ],
    stats: {
      starts: 36,
      wins: 6,
      podiums: 14,
      poles: 5,
      championships: 0,
      fastest_laps: 6,
      nationality: "Netherlands",
      car_number: "24",
      debut_year: 2020,
    },
    sort_order: 2,
    is_featured: true,
    publication_status: "published",
    published_at: "2026-01-18T08:00:00.000Z",
    created_at: "2026-01-10T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    slug: "kenji-watanabe",
    name: "Kenji Watanabe",
    photo_path: "/images/driver-3.jpg",
    biography:
      "Kenji Watanabe is a fictional veteran endurance racer and development engineer. Pairing deep mechanical feedback with relentless lap-time consistency, he drives setup direction for both the GT3 chassis and wet-weather test mules.",
    career_summary:
      "2019–2022 Touring Car Championship Veteran (Demo) · 2023–2026 Velox Endurance & Development Lead (Demo).",
    category: "GT3 Endurance",
    team: "Velox GT Endurance (Demo)",
    achievements: [
      "Double Endurance Class Champion (Demo)",
      "Lead Chassis Development Driver — 2025/26 Aero Pack (Demo)",
      "Over 180 hours of wet-track endurance testing logged (Demo)",
    ],
    stats: {
      starts: 58,
      wins: 14,
      podiums: 27,
      poles: 9,
      championships: 2,
      fastest_laps: 11,
      nationality: "Japan",
      car_number: "88",
      debut_year: 2018,
    },
    sort_order: 3,
    is_featured: true,
    publication_status: "published",
    published_at: "2026-01-20T08:00:00.000Z",
    created_at: "2026-01-10T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    slug: "kabir-malhotra",
    name: "Kabir Malhotra",
    photo_path: "/images/driver-5.jpg",
    biography:
      "Kabir Malhotra represents the next generation of the fictional Velox Driver Academy. Graduating from senior karting with standout qualifying pace, he competes in the Formula Open-Wheel junior programme while completing intensive fitness and data blocks.",
    career_summary:
      "2023 Senior Karting Finals Winner (Demo) · 2025 Academy Scholarship Driver (Demo) · 2026 Formula Open-Wheel Rookie (Demo).",
    category: "Formula Open-Wheel",
    team: "Velox Academy Formula (Demo)",
    achievements: [
      "Rookie of the Round — Round 2 Deccan Sprint (Demo)",
      "Fastest qualifying sector in wet practice debut (Demo)",
      "Full-season Academy Merit Scholar (Demo)",
    ],
    stats: {
      starts: 18,
      wins: 2,
      podiums: 6,
      poles: 3,
      championships: 0,
      fastest_laps: 2,
      nationality: "India",
      car_number: "14",
      debut_year: 2024,
    },
    sort_order: 4,
    is_featured: true,
    publication_status: "published",
    published_at: "2026-02-01T08:00:00.000Z",
    created_at: "2026-01-12T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    slug: "meera-rajendran",
    name: "Meera Rajendran",
    photo_path: "/images/driver-2.jpg",
    biography:
      "Meera Rajendran is a fictional touring and saloon competitor celebrated for aggressive race starts and precise defensive positioning in tight midfield battles.",
    career_summary: "2022–2024 National Saloon Series (Demo) · 2025–2026 Touring Cup Lead (Demo).",
    category: "Touring & Saloon",
    team: "Velox Touring Works (Demo)",
    achievements: [
      "Top Independent Touring Driver 2025 (Demo)",
      "Back-to-back reverse-grid race victories (Demo)",
    ],
    stats: {
      starts: 31,
      wins: 5,
      podiums: 11,
      poles: 2,
      championships: 0,
      fastest_laps: 4,
      nationality: "India",
      car_number: "33",
      debut_year: 2021,
    },
    sort_order: 5,
    is_featured: false,
    publication_status: "published",
    published_at: "2026-02-10T08:00:00.000Z",
    created_at: "2026-01-14T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    slug: "rohan-kulkarni",
    name: "Rohan Kulkarni",
    photo_path: "/images/driver-1.jpg",
    biography:
      "Rohan Kulkarni is a fictional touring class contender focused on consistent championship points accumulation and technical brake-bias adaptation across evolving track temperatures.",
    career_summary: "2023 Club Endurance Entry (Demo) · 2025–2026 Touring & Saloon Entry (Demo).",
    category: "Touring & Saloon",
    team: "Velox Touring Works (Demo)",
    achievements: [
      "Consistent finisher — 94% race completion rate (Demo)",
      "Most Overtakes — Coimbatore Finale (Demo)",
    ],
    stats: {
      starts: 27,
      wins: 3,
      podiums: 9,
      poles: 1,
      championships: 0,
      fastest_laps: 3,
      nationality: "India",
      car_number: "46",
      debut_year: 2022,
    },
    sort_order: 6,
    is_featured: false,
    publication_status: "published",
    published_at: "2026-02-14T08:00:00.000Z",
    created_at: "2026-01-14T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    slug: "devika-menon",
    name: "Devika Menon",
    photo_path: "/images/driver-2.jpg",
    biography:
      "Devika Menon leads our fictional Junior Karting and Driver Academy intake. Her focus on smooth corner-entry geometry and composure under pressure has produced multiple national heat podiums.",
    career_summary: "2024 Cadet-to-Junior Transition (Demo) · 2026 Academy Prospect (Demo).",
    category: "Junior Karting",
    team: "Velox Junior Squad (Demo)",
    achievements: [
      "Finalist — Southern Regional Karting Open (Demo)",
      "Academy Telemetry Discipline Award (Demo)",
    ],
    stats: {
      starts: 14,
      wins: 4,
      podiums: 8,
      poles: 3,
      championships: 0,
      fastest_laps: 5,
      nationality: "India",
      car_number: "11",
      debut_year: 2024,
    },
    sort_order: 7,
    is_featured: false,
    publication_status: "published",
    published_at: "2026-03-01T08:00:00.000Z",
    created_at: "2026-01-15T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    slug: "tomas-berg-draft",
    name: "Tomas Berg (Draft Profile)",
    photo_path: "/images/driver-3.jpg",
    biography:
      "Unpublished fictional draft profile used to demonstrate that draft records stay hidden from the public website and direct URLs while remaining visible to administrators inside the CMS.",
    career_summary: "Pending 2027 guest endurance confirmation (Demo Draft).",
    category: "Driver Academy",
    team: "Velox Test Team (Demo)",
    achievements: ["Draft placeholder — awaiting confirmation"],
    stats: {
      starts: 5,
      wins: 0,
      podiums: 1,
      poles: 0,
      nationality: "Sweden",
      car_number: "99",
    },
    sort_order: 8,
    is_featured: false,
    publication_status: "draft",
    published_at: null,
    created_at: "2026-12-20T08:00:00.000Z",
    updated_at: now,
  },
];

export const DEMO_EVENTS: MotorsportEvent[] = [
  // Upcoming events (after 2026-12-29)
  {
    id: "22222222-2222-4222-8222-222222222201",
    slug: "national-open-wheel-round-1-2027",
    title: "National Open-Wheel Championship — Round 1",
    type: "championship",
    category: "Formula Open-Wheel",
    start_at: "2027-01-24T04:00:00.000Z",
    end_at: "2027-01-25T11:30:00.000Z",
    venue: "Madras International Circuit",
    location: "Sriperumbudur, Tamil Nadu",
    description:
      "Opening championship weekend of the fictional 2027 calendar featuring Friday free practice, Saturday twilight qualifying and twin Sunday feature races. Partner hospitality suites open across the main grandstand paddock.",
    cover_path: "/images/track-action-2.jpg",
    status: "scheduled",
    is_featured: true,
    publication_status: "published",
    published_at: "2026-11-15T08:00:00.000Z",
    created_at: "2026-11-10T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    slug: "winter-wet-weather-academy-camp-2027",
    title: "Winter Wet-Weather & Racecraft Academy Camp",
    type: "training",
    category: "Driver Academy",
    start_at: "2027-02-07T02:30:00.000Z",
    end_at: "2027-02-08T11:00:00.000Z",
    venue: "Kari Motor Speedway",
    location: "Coimbatore, Tamil Nadu",
    description:
      "Two-day intensive coaching block covering threshold braking in low-grip conditions, onboard video review, off-line apex geometry and race-start reaction drills led by Velox senior engineers.",
    cover_path: "/images/training-session.jpg",
    status: "scheduled",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-11-20T08:00:00.000Z",
    created_at: "2026-11-12T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    slug: "deccan-gt3-endurance-6h-2027",
    title: "Deccan 6-Hour Twilight Endurance",
    type: "championship",
    category: "GT3 Endurance",
    start_at: "2027-02-28T07:30:00.000Z",
    end_at: "2027-02-28T13:30:00.000Z",
    venue: "Coastal Circuit Park (Demo)",
    location: "Maharashtra, India",
    description:
      "Multi-class six-hour endurance showcase transitioning from bright afternoon heat into full floodlit night racing. Includes live strategy pits, tyre-change drills and sponsor paddock tours.",
    cover_path: "/images/track-action-1.jpg",
    status: "scheduled",
    is_featured: true,
    publication_status: "published",
    published_at: "2026-12-01T08:00:00.000Z",
    created_at: "2026-11-15T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    slug: "junior-karting-evaluation-day-2027",
    title: "Junior Karting Talent Evaluation Day",
    type: "training",
    category: "Junior Karting",
    start_at: "2027-03-14T03:00:00.000Z",
    end_at: "2027-03-14T11:30:00.000Z",
    venue: "Apex Kart Arena (Demo)",
    location: "Bengaluru, Karnataka",
    description:
      "Structured assessment programme for emerging junior drivers focusing on consistency over 15-lap stints, steering smoothness and coachability.",
    cover_path: "/images/about-garage.jpg",
    status: "scheduled",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-12-05T08:00:00.000Z",
    created_at: "2026-11-18T08:00:00.000Z",
    updated_at: now,
  },
  // Completed / past events with published results
  {
    id: "22222222-2222-4222-8222-222222222205",
    slug: "coastal-night-sprint-finale-2026",
    title: "Coastal Night Sprint Finale 2026",
    type: "championship",
    category: "Formula Open-Wheel",
    start_at: "2026-11-22T11:00:00.000Z",
    end_at: "2026-11-22T16:30:00.000Z",
    venue: "Madras International Circuit",
    location: "Sriperumbudur, Tamil Nadu",
    description:
      "Floodlit season-ending sprint round for the fictional 2026 Open-Wheel calendar featuring close qualifying margins and a dramatic wet-to-dry feature finish.",
    cover_path: "/images/track-action-2.jpg",
    status: "completed",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-10-01T08:00:00.000Z",
    created_at: "2026-09-15T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    slug: "asia-endurance-invitational-2026",
    title: "Asia Endurance Invitational 2026",
    type: "championship",
    category: "GT3 Endurance",
    start_at: "2026-10-18T05:30:00.000Z",
    end_at: "2026-10-18T12:30:00.000Z",
    venue: "Buddh International Circuit",
    location: "Greater Noida, Uttar Pradesh",
    description:
      "High-speed endurance round testing brake cooling, double-stint tyre endurance and pit crew choreography under changing late-autumn track temperatures.",
    cover_path: "/images/pit-stop.jpg",
    status: "completed",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-08-20T08:00:00.000Z",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    slug: "touring-cup-coimbatore-round-2026",
    title: "Touring Cup — Coimbatore Round 2026",
    type: "championship",
    category: "Touring & Saloon",
    start_at: "2026-09-13T04:00:00.000Z",
    end_at: "2026-09-14T11:00:00.000Z",
    venue: "Kari Motor Speedway",
    location: "Coimbatore, Tamil Nadu",
    description:
      "Tight, technical touring weekend highlighted by bumper-to-bumper midfield battles, reverse-grid drama and precision pit lane exits.",
    cover_path: "/images/hero-car.jpg",
    status: "completed",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-07-15T08:00:00.000Z",
    created_at: "2026-07-01T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    slug: "monsoon-data-clinic-2026",
    title: "Monsoon Data & Braking Clinic 2026",
    type: "training",
    category: "Driver Academy",
    start_at: "2026-08-09T03:00:00.000Z",
    end_at: "2026-08-09T11:00:00.000Z",
    venue: "Madras International Circuit",
    location: "Sriperumbudur, Tamil Nadu",
    description:
      "Dedicated coaching day introducing emerging academy drivers to lap-trace overlay interpretation, brake-pressure modulation and radio communication clarity.",
    cover_path: "/images/training-session.jpg",
    status: "completed",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-06-20T08:00:00.000Z",
    created_at: "2026-06-15T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    slug: "southern-karting-open-2026",
    title: "Southern Karting Open 2026",
    type: "championship",
    category: "Junior Karting",
    start_at: "2026-07-05T03:30:00.000Z",
    end_at: "2026-07-05T12:00:00.000Z",
    venue: "Apex Kart Arena (Demo)",
    location: "Bengaluru, Karnataka",
    description:
      "Fast-paced regional karting heats feeding the Velox Driver Academy scouting pipeline with timed qualifying and knockout finals.",
    cover_path: "/images/track-action-2.jpg",
    status: "completed",
    is_featured: false,
    publication_status: "published",
    published_at: "2026-05-15T08:00:00.000Z",
    created_at: "2026-05-01T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    slug: "mid-season-test-day-draft-2027",
    title: "Private Aero Correlation Test (Draft)",
    type: "training",
    category: "GT3 Endurance",
    start_at: "2027-04-10T03:30:00.000Z",
    end_at: "2027-04-10T11:30:00.000Z",
    venue: "Buddh International Circuit",
    location: "Greater Noida, Uttar Pradesh",
    description:
      "Unpublished internal test day draft — hidden from public calendar and results listings until approved by the administrator.",
    cover_path: "/images/about-garage.jpg",
    status: "scheduled",
    is_featured: false,
    publication_status: "draft",
    published_at: null,
    created_at: "2026-12-22T08:00:00.000Z",
    updated_at: now,
  },
];

export const DEMO_RESULTS: RaceResult[] = [
  // Coastal Night Sprint Finale 2026 (Formula Open-Wheel) — 8 entries
  { id: "33333333-3333-4333-8333-333333333301", event_id: "22222222-2222-4222-8222-222222222205", driver_id: "11111111-1111-4111-8111-111111111101", driver_name: "Arjun Nair", category: "Formula Open-Wheel", position: 1, result_code: null, team: "Velox Factory Formula (Demo)", timing_text: "32:14.281", points: 25, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333302", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Mateo Silva (Guest Demo)", category: "Formula Open-Wheel", position: 2, result_code: null, team: "Meridian Racing (Demo)", timing_text: "+2.419", points: 18, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333303", event_id: "22222222-2222-4222-8222-222222222205", driver_id: "11111111-1111-4111-8111-111111111104", driver_name: "Kabir Malhotra", category: "Formula Open-Wheel", position: 3, result_code: null, team: "Velox Academy Formula (Demo)", timing_text: "+5.882", points: 15, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333304", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Siddharth Rao (Demo)", category: "Formula Open-Wheel", position: 4, result_code: null, team: "Kestrel GP (Demo)", timing_text: "+9.104", points: 12, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333305", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Hannah Novak (Demo)", category: "Formula Open-Wheel", position: 5, result_code: null, team: "Vector Autosport (Demo)", timing_text: "+12.771", points: 10, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333306", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Daniel Okafor (Demo)", category: "Formula Open-Wheel", position: 6, result_code: null, team: "Meridian Racing (Demo)", timing_text: "+18.350", points: 8, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333307", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Nikhil Verma (Demo)", category: "Formula Open-Wheel", position: 7, result_code: null, team: "Kestrel GP (Demo)", timing_text: "+24.902", points: 6, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333308", event_id: "22222222-2222-4222-8222-222222222205", driver_id: null, driver_name: "Liam Fraser (Demo)", category: "Formula Open-Wheel", position: null, result_code: "DNF", team: "Northline Formula (Demo)", timing_text: "Lap 14", points: 0, publication_status: "published", published_at: "2026-11-22T18:00:00.000Z", created_at: "2026-11-22T17:00:00.000Z", updated_at: now },

  // Asia Endurance Invitational 2026 (GT3 Endurance) — 8 entries
  { id: "33333333-3333-4333-8333-333333333309", event_id: "22222222-2222-4222-8222-222222222206", driver_id: "11111111-1111-4111-8111-111111111102", driver_name: "Clara Hendricks", category: "GT3 Endurance", position: 1, result_code: null, team: "Velox GT Endurance (Demo)", timing_text: "4:01:12.448", points: 25, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333310", event_id: "22222222-2222-4222-8222-222222222206", driver_id: "11111111-1111-4111-8111-111111111103", driver_name: "Kenji Watanabe", category: "GT3 Endurance", position: 2, result_code: null, team: "Velox GT Endurance (Demo)", timing_text: "+14.882", points: 18, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333311", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Marcus Klein (Demo)", category: "GT3 Endurance", position: 3, result_code: null, team: "Blackstone GT (Demo)", timing_text: "+39.015", points: 15, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333312", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Elena Moretti (Demo)", category: "GT3 Endurance", position: 4, result_code: null, team: "Scuderia Solara (Demo)", timing_text: "+1:02.661", points: 12, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333313", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Aryan Sethi (Demo)", category: "GT3 Endurance", position: 5, result_code: null, team: "Valkyrie Corse (Demo)", timing_text: "+1 Lap", points: 10, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333314", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Yuki Taniguchi (Demo)", category: "GT3 Endurance", position: 6, result_code: null, team: "Pacific Works (Demo)", timing_text: "+1 Lap", points: 8, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333315", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Owen Barrett (Demo)", category: "GT3 Endurance", position: 7, result_code: null, team: "Blackstone GT (Demo)", timing_text: "+2 Laps", points: 6, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333316", event_id: "22222222-2222-4222-8222-222222222206", driver_id: null, driver_name: "Vikrant Joshi (Demo)", category: "GT3 Endurance", position: null, result_code: "DNS", team: "Deccan Endurance (Demo)", timing_text: "—", points: 0, publication_status: "published", published_at: "2026-10-18T14:00:00.000Z", created_at: "2026-10-18T13:30:00.000Z", updated_at: now },

  // Touring Cup — Coimbatore Round 2026 (Touring & Saloon) — 7 entries
  { id: "33333333-3333-4333-8333-333333333317", event_id: "22222222-2222-4222-8222-222222222207", driver_id: "11111111-1111-4111-8111-111111111105", driver_name: "Meera Rajendran", category: "Touring & Saloon", position: 1, result_code: null, team: "Velox Touring Works (Demo)", timing_text: "24:08.510", points: 25, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333318", event_id: "22222222-2222-4222-8222-222222222207", driver_id: null, driver_name: "Pranav Deshpande (Demo)", category: "Touring & Saloon", position: 2, result_code: null, team: "Redline Touring (Demo)", timing_text: "+1.119", points: 18, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333319", event_id: "22222222-2222-4222-8222-222222222207", driver_id: "11111111-1111-4111-8111-111111111106", driver_name: "Rohan Kulkarni", category: "Touring & Saloon", position: 3, result_code: null, team: "Velox Touring Works (Demo)", timing_text: "+3.440", points: 15, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333320", event_id: "22222222-2222-4222-8222-222222222207", driver_id: null, driver_name: "Sana Mirza (Demo)", category: "Touring & Saloon", position: 4, result_code: null, team: "Apex Saloon (Demo)", timing_text: "+6.208", points: 12, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333321", event_id: "22222222-2222-4222-8222-222222222207", driver_id: null, driver_name: "Gaurav Iyer (Demo)", category: "Touring & Saloon", position: 5, result_code: null, team: "Redline Touring (Demo)", timing_text: "+8.912", points: 10, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333322", event_id: "22222222-2222-4222-8222-222222222207", driver_id: null, driver_name: "Ishaan Shetty (Demo)", category: "Touring & Saloon", position: 6, result_code: null, team: "Coastal GT Club (Demo)", timing_text: "+14.075", points: 8, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333323", event_id: "22222222-2222-4222-8222-222222222207", driver_id: null, driver_name: "Rahul Bansal (Demo)", category: "Touring & Saloon", position: null, result_code: "DSQ", team: "Westside Touring (Demo)", timing_text: "Post-race tech", points: 0, publication_status: "published", published_at: "2026-09-14T13:00:00.000Z", created_at: "2026-09-14T12:00:00.000Z", updated_at: now },

  // Southern Karting Open 2026 (Junior Karting) — 6 entries
  { id: "33333333-3333-4333-8333-333333333324", event_id: "22222222-2222-4222-8222-222222222209", driver_id: "11111111-1111-4111-8111-111111111107", driver_name: "Devika Menon", category: "Junior Karting", position: 1, result_code: null, team: "Velox Junior Squad (Demo)", timing_text: "14:52.104", points: 25, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333325", event_id: "22222222-2222-4222-8222-222222222209", driver_id: null, driver_name: "Aarav Pillai (Demo)", category: "Junior Karting", position: 2, result_code: null, team: "KartTech South (Demo)", timing_text: "+0.842", points: 18, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333326", event_id: "22222222-2222-4222-8222-222222222209", driver_id: null, driver_name: "Tara Subramanian (Demo)", category: "Junior Karting", position: 3, result_code: null, team: "Velocity Juniors (Demo)", timing_text: "+2.311", points: 15, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333327", event_id: "22222222-2222-4222-8222-222222222209", driver_id: null, driver_name: "Vihaan Reddy (Demo)", category: "Junior Karting", position: 4, result_code: null, team: "Apex Kart Lab (Demo)", timing_text: "+4.609", points: 12, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333328", event_id: "22222222-2222-4222-8222-222222222209", driver_id: null, driver_name: "Riya Kapoor (Demo)", category: "Junior Karting", position: 5, result_code: null, team: "KartTech South (Demo)", timing_text: "+7.115", points: 10, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },
  { id: "33333333-3333-4333-8333-333333333329", event_id: "22222222-2222-4222-8222-222222222209", driver_id: null, driver_name: "Zaid Ahmed (Demo)", category: "Junior Karting", position: 6, result_code: null, team: "Velocity Juniors (Demo)", timing_text: "+9.488", points: 8, publication_status: "published", published_at: "2026-07-05T14:00:00.000Z", created_at: "2026-07-05T13:00:00.000Z", updated_at: now },

  // Draft result linked to unpublished parent event (must NEVER appear publicly)
  { id: "33333333-3333-4333-8333-333333333330", event_id: "22222222-2222-4222-8222-222222222210", driver_id: "11111111-1111-4111-8111-111111111103", driver_name: "Kenji Watanabe", category: "GT3 Endurance", position: 1, result_code: null, team: "Velox Test Team (Demo)", timing_text: "1:54.221", points: 0, publication_status: "published", published_at: null, created_at: "2026-12-22T09:00:00.000Z", updated_at: now },
];

export const DEMO_MEDIA: MediaItem[] = [
  { id: "44444444-4444-4444-8444-444444444401", media_type: "image", title: "Obsidian Spec Chassis Launch", asset_path: "/images/hero-car.jpg", external_url: null, thumbnail_path: null, caption: "Studio unveiling of the matte obsidian prototype aero package (Demo).", alt_text: "Matte black open-wheel prototype race car on wet dark asphalt under dramatic rim lighting", category: "Racing", is_cover: true, is_featured: true, sort_order: 1, publication_status: "published", published_at: "2026-12-01T08:00:00.000Z", created_at: "2026-11-20T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444402", media_type: "image", title: "Midnight Wet Stint", asset_path: "/images/track-action-1.jpg", external_url: null, thumbnail_path: null, caption: "Carbon GT3 prototype cutting through heavy spray under circuit floodlights (Demo).", alt_text: "Endurance prototype race car driving fast on a wet night circuit with glowing crimson brake lights", category: "Racing", is_cover: false, is_featured: true, sort_order: 2, publication_status: "published", published_at: "2026-11-28T08:00:00.000Z", created_at: "2026-11-20T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444403", media_type: "image", title: "Twilight Apex Duel", asset_path: "/images/track-action-2.jpg", external_url: null, thumbnail_path: null, caption: "Wheel-to-wheel open-wheel battle sending titanium sparks across the kerb (Demo).", alt_text: "Two dark carbon formula cars battling through an apex at twilight with sparks", category: "Championships", is_cover: true, is_featured: true, sort_order: 3, publication_status: "published", published_at: "2026-11-25T08:00:00.000Z", created_at: "2026-11-20T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444404", media_type: "image", title: "Precision Pit Choreography", asset_path: "/images/pit-stop.jpg", external_url: null, thumbnail_path: null, caption: "Night endurance tyre change under overhead gantry lights (Demo).", alt_text: "Race mechanics servicing a dark carbon GT3 car during a night pit stop", category: "Championships", is_cover: false, is_featured: true, sort_order: 4, publication_status: "published", published_at: "2026-11-22T08:00:00.000Z", created_at: "2026-11-18T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444405", media_type: "image", title: "Setup Pad Inspection", asset_path: "/images/about-garage.jpg", external_url: null, thumbnail_path: null, caption: "Late-night front suspension alignment inside Garage 01 (Demo).", alt_text: "Carbon race car on setup pads inside a dark modern motorsport garage", category: "Behind the Scenes", is_cover: true, is_featured: true, sort_order: 5, publication_status: "published", published_at: "2026-11-18T08:00:00.000Z", created_at: "2026-11-10T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444406", media_type: "image", title: "Dawn Pit Lane Briefing", asset_path: "/images/training-session.jpg", external_url: null, thumbnail_path: null, caption: "Track-walk review and cockpit ergonomics briefing before green flag (Demo).", alt_text: "Driver in matte black helmet receiving coaching notes inside pit lane at sunrise", category: "Training", is_cover: true, is_featured: true, sort_order: 6, publication_status: "published", published_at: "2026-11-15T08:00:00.000Z", created_at: "2026-11-08T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444407", media_type: "image", title: "Paddock Club Suite", asset_path: "/images/b2b-hospitality.jpg", external_url: null, thumbnail_path: null, caption: "Architectural VIP hospitality space overlooking the floodlit start-finish straight (Demo).", alt_text: "Minimalist dark luxury motorsport paddock lounge overlooking a race circuit at dusk", category: "Behind the Scenes", is_cover: false, is_featured: false, sort_order: 7, publication_status: "published", published_at: "2026-11-12T08:00:00.000Z", created_at: "2026-11-05T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444408", media_type: "image", title: "Arjun Nair — Studio Portrait", asset_path: "/images/driver-1.jpg", external_url: null, thumbnail_path: null, caption: "Official 2026 media-day portrait for Car #07 (Demo).", alt_text: "Studio portrait of male racing driver in dark suit holding matte black helmet", category: "Drivers", is_cover: true, is_featured: false, sort_order: 8, publication_status: "published", published_at: "2026-11-10T08:00:00.000Z", created_at: "2026-11-01T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444409", media_type: "image", title: "Clara Hendricks — Studio Portrait", asset_path: "/images/driver-2.jpg", external_url: null, thumbnail_path: null, caption: "Endurance squad media-day portrait for Car #24 (Demo).", alt_text: "Studio portrait of female racing driver in matte black racing suit with crimson piping", category: "Drivers", is_cover: false, is_featured: false, sort_order: 9, publication_status: "published", published_at: "2026-11-09T08:00:00.000Z", created_at: "2026-11-01T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444410", media_type: "image", title: "Kenji Watanabe — Studio Portrait", asset_path: "/images/driver-3.jpg", external_url: null, thumbnail_path: null, caption: "Lead chassis development portrait for Car #88 (Demo).", alt_text: "Studio portrait of East Asian endurance racing driver under moody rim light", category: "Drivers", is_cover: false, is_featured: false, sort_order: 10, publication_status: "published", published_at: "2026-11-08T08:00:00.000Z", created_at: "2026-11-01T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444411", media_type: "image", title: "Kabir Malhotra — Academy Portrait", asset_path: "/images/driver-5.jpg", external_url: null, thumbnail_path: null, caption: "Rookie open-wheel programme studio shoot for Car #14 (Demo).", alt_text: "Studio portrait of young junior formula driver in dark fireproof racing suit", category: "Drivers", is_cover: false, is_featured: false, sort_order: 11, publication_status: "published", published_at: "2026-11-07T08:00:00.000Z", created_at: "2026-11-01T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444412", media_type: "video", title: "Season Highlight Reel (Sample Embed)", asset_path: null, external_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", thumbnail_path: "/images/track-action-2.jpg", caption: "Placeholder allowlisted YouTube embed demonstrating external video playback without storing video files in Supabase.", alt_text: "Video highlight thumbnail showing two dark formula cars racing at twilight", category: "Video Highlights", is_cover: true, is_featured: true, sort_order: 12, publication_status: "published", published_at: "2026-11-06T08:00:00.000Z", created_at: "2026-10-25T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444413", media_type: "image", title: "Qualifying Prep — Garage Bay", asset_path: "/images/about-garage.jpg", external_url: null, thumbnail_path: null, caption: "Tyre warmers and camber check prior to Q2 rollout (Demo).", alt_text: "Motorsport garage preparation with matte black car under LED strips", category: "Racing", is_cover: false, is_featured: false, sort_order: 13, publication_status: "published", published_at: "2026-10-28T08:00:00.000Z", created_at: "2026-10-20T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444414", media_type: "image", title: "Wet Weather Brake Zone", asset_path: "/images/track-action-1.jpg", external_url: null, thumbnail_path: null, caption: "Glowing rotors entering Turn 1 under standing water (Demo).", alt_text: "GT3 race car glowing crimson brakes on wet night asphalt", category: "Racing", is_cover: false, is_featured: false, sort_order: 14, publication_status: "published", published_at: "2026-10-22T08:00:00.000Z", created_at: "2026-10-18T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444415", media_type: "image", title: "Endurance Crew Stand-by", asset_path: "/images/pit-stop.jpg", external_url: null, thumbnail_path: null, caption: "Pit wall calls box-this-lap as tyre degradation hits crossover window (Demo).", alt_text: "Crew servicing GT3 race car during illuminated night pit stop", category: "Championships", is_cover: false, is_featured: false, sort_order: 15, publication_status: "published", published_at: "2026-10-18T08:00:00.000Z", created_at: "2026-10-18T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444416", media_type: "image", title: "Academy Trackwalk Brief", asset_path: "/images/training-session.jpg", external_url: null, thumbnail_path: null, caption: "Reviewing kerb height and braking references during early session (Demo).", alt_text: "Driver and coach conferring in pit lane at dawn", category: "Training", is_cover: false, is_featured: false, sort_order: 16, publication_status: "published", published_at: "2026-09-20T08:00:00.000Z", created_at: "2026-09-12T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444417", media_type: "image", title: "Partner Briefing Lounge", asset_path: "/images/b2b-hospitality.jpg", external_url: null, thumbnail_path: null, caption: "Corporate race weekend activation suite prepared for partner guests (Demo).", alt_text: "Dark architectural motorsport hospitality lounge overlooking circuit", category: "Behind the Scenes", is_cover: false, is_featured: false, sort_order: 17, publication_status: "published", published_at: "2026-09-15T08:00:00.000Z", created_at: "2026-09-10T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444418", media_type: "image", title: "Spark Trail Finale", asset_path: "/images/track-action-2.jpg", external_url: null, thumbnail_path: null, caption: "Titanium skid-block sparks through final sector sweepers (Demo).", alt_text: "Formula cars running nose-to-tail with bright sparks under dusk lights", category: "Championships", is_cover: false, is_featured: false, sort_order: 18, publication_status: "published", published_at: "2026-09-10T08:00:00.000Z", created_at: "2026-09-05T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444419", media_type: "video", title: "Night Pit Stop Breakdown (Sample Vimeo)", asset_path: null, external_url: "https://vimeo.com/76979871", thumbnail_path: "/images/pit-stop.jpg", caption: "Placeholder allowlisted Vimeo embed demonstrating external provider flexibility.", alt_text: "Video thumbnail of night GT3 pit stop choreography", category: "Video Highlights", is_cover: false, is_featured: false, sort_order: 19, publication_status: "published", published_at: "2026-08-29T08:00:00.000Z", created_at: "2026-08-22T08:00:00.000Z", updated_at: now },
  { id: "44444444-4444-4444-8444-444444444420", media_type: "image", title: "Unreleased Livery Concept (Draft)", asset_path: "/images/hero-car.jpg", external_url: null, thumbnail_path: null, caption: "Draft asset hidden from public media gallery until officially published.", alt_text: "Unpublished draft concept car photography", category: "Behind the Scenes", is_cover: false, is_featured: false, sort_order: 20, publication_status: "draft", published_at: null, created_at: "2026-12-20T08:00:00.000Z", updated_at: now },
];

export const DEMO_ARTICLES: Article[] = [
  {
    id: "55555555-5555-4555-8555-555555555501",
    slug: "coastal-night-sprint-race-report-2026",
    title: "Nair Seals Dramatic Floodlit Finale Victory as Malhotra Clinches Podium",
    category: "race_report",
    summary:
      "A bold slick-tyre crossover call with eight laps remaining vaulted both Velox open-wheel entries onto the podium in the fictional 2026 season finale.",
    body: `## Race Summary (Demo Content)

Under cool coastal floodlights and drying asphalt, Car #07 timed its final push to perfection to claim victory by **2.419 seconds** at the Coastal Night Sprint Finale.

### Key Moments
- **Qualifying:** Front-row lock secured in the closing seconds of Q2 on freshly scrubbed soft tyres.
- **Safety Car Restart:** Arjun Nair controlled the mid-race restart cleanly, holding apex traction out of Turn 3.
- **Rookie Breakthrough:** Kabir Malhotra carved through two late battles to claim third overall — his strongest finish of the fictional campaign.

> "Every call on the pit wall tonight came down to calm data reading. The engineers gave us a car that stayed alive right to the chequered flag." — *Arjun Nair (Demo Quote)*

### Looking Ahead
Preparations now shift directly toward the opening round of the 2027 calendar in January and the upcoming winter academy testing block.`,
    cover_path: "/images/track-action-2.jpg",
    author_name: "Velox Editorial Desk (Demo)",
    is_featured: true,
    published_at: "2026-11-23T09:30:00.000Z",
    publication_status: "published",
    created_at: "2026-11-23T07:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555502",
    slug: "asia-endurance-invitational-one-two-finish",
    title: "Velox GT Endurance Executes Flawless Double-Stint Strategy for 1–2 Result",
    category: "race_report",
    summary:
      "Precision pit choreography and zero track-limit infractions anchored a commanding fictional GT3 endurance victory across four hours of intense racing.",
    body: `## Endurance Precision (Demo Content)

Consistency won out over outright single-lap speed in the 2026 Asia Endurance Invitational. Both GT3 entries executed clean driver changes under 34 seconds across every scheduled window.

### Strategy Highlights
- Double-stinted hard compound tyres through peak afternoon track heat.
- Zero penalties recorded across 114 competitive laps.
- Clara Hendricks and Kenji Watanabe crossed the line separated by just 14.8 seconds after leading the final two hours.

### Technical Takeaway
Updated brake duct blanking kept front rotor temperatures stable during close traffic running, preserving stopping confidence late into the night stint.`,
    cover_path: "/images/pit-stop.jpg",
    author_name: "Endurance Operations (Demo)",
    is_featured: true,
    published_at: "2026-10-19T10:00:00.000Z",
    publication_status: "published",
    created_at: "2026-10-19T06:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555503",
    slug: "2027-championship-and-training-calendar-unveiled",
    title: "Provisional 2027 Championship & Academy Training Calendar Released",
    category: "championship_update",
    summary:
      "Four headline dates anchor the opening quarter of the fictional 2027 season, combining national formula rounds, GT3 endurance and driver clinics.",
    body: `## Calendar Overview (Demo Content)

The opening Q1 schedule blends competitive grids with structured development track time so athletes and partners have full season visibility.

### Highlight Dates
1. **Jan 24–25, 2027:** National Open-Wheel Championship — Round 1
2. **Feb 07–08, 2027:** Winter Wet-Weather & Racecraft Academy Camp
3. **Feb 28, 2027:** Deccan 6-Hour Twilight Endurance
4. **Mar 14, 2027:** Junior Karting Talent Evaluation Day

All dates are published in **Asia/Kolkata (IST)** and remain subject to official sporting updates through the CMS.`,
    cover_path: "/images/hero-car.jpg",
    author_name: "Sporting Office (Demo)",
    is_featured: true,
    published_at: "2026-12-08T08:00:00.000Z",
    publication_status: "published",
    created_at: "2026-12-07T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555504",
    slug: "kabir-malhotra-promoted-to-full-season-seat",
    title: "Academy Graduate Kabir Malhotra Confirmed for Full-Season Open-Wheel Seat",
    category: "driver_announcement",
    summary:
      "Following impressive qualifying benchmarks and a podium finish in the finale, the young academy driver secures a permanent fictional 2027 seat.",
    body: `## Promotion Confirmed (Demo Content)

Kabir Malhotra steps up to a full-season open-wheel programme alongside lead driver Arjun Nair after completing twelve months of structured simulator and track coaching.

### What Stood Out
- Steepest mid-season pace improvement across high-speed sweepers.
- Constructive post-stint feedback with race engineering staff.
- Calm composure in mixed wet/dry practice runs.`,
    cover_path: "/images/driver-5.jpg",
    author_name: "Velox Editorial Desk (Demo)",
    is_featured: false,
    published_at: "2026-12-02T09:00:00.000Z",
    publication_status: "published",
    created_at: "2026-12-01T09:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555505",
    slug: "winter-wet-weather-academy-camp-registration-info",
    title: "Inside the Winter Wet-Weather & Racecraft Coaching Programme",
    category: "training_update",
    summary:
      "How coaches structure braking exercises, low-grip recovery drills and data debriefs during the February academy camp.",
    body: `## Training Philosophy (Demo Content)

Wet-weather sessions compress learning faster than any dry test day. By lowering grip thresholds, every steering, throttle and brake input becomes unmistakably visible in the trace data.

Interested drivers and guardians can submit an enquiry directly via the **Contact / Interaction** page to request syllabus details and available slots.`,
    cover_path: "/images/training-session.jpg",
    author_name: "Driver Development (Demo)",
    is_featured: false,
    published_at: "2026-11-29T08:00:00.000Z",
    publication_status: "published",
    created_at: "2026-11-28T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555506",
    slug: "partner-hospitality-programme-expanded",
    title: "Expanded B2B Paddock Hospitality & Brand Activation Packages Unveiled",
    category: "news",
    summary:
      "Corporate partners can now align with race weekends, academy camps and digital content series through customizable commercial tiers.",
    body: `## Commercial Partnerships (Demo Content)

Modern motorsport sponsorships extend far beyond static liveries. Our fictional B2B framework demonstrates how organizations can package executive hospitality, engineering briefings, digital storytelling and co-branded content across an entire racing calendar.

Visit the **Partnerships** page to explore collaboration tracks and connect with our commercial desk.`,
    cover_path: "/images/b2b-hospitality.jpg",
    author_name: "Commercial Team (Demo)",
    is_featured: false,
    published_at: "2026-11-12T08:00:00.000Z",
    publication_status: "published",
    created_at: "2026-11-10T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555507",
    slug: "inside-garage-01-setup-pad-precision",
    title: "Inside Garage 01: Preparing a Prototype Chassis for Night Racing",
    category: "news",
    summary:
      "A behind-the-scenes look at corner-weight balancing, aero ride-height targets and lighting checks before rolling onto the grid.",
    body: `## Engineering Before Dawn (Demo Content)

Long before engines fire, setup crews spend hours on laser-levelled pads verifying camber, toe, ride height and damper rebound profiles. Every single bolt is torque-marked and logged in the run-sheet before scrutineering.`,
    cover_path: "/images/about-garage.jpg",
    author_name: "Technical Desk (Demo)",
    is_featured: false,
    published_at: "2026-10-28T08:00:00.000Z",
    publication_status: "published",
    created_at: "2026-10-26T08:00:00.000Z",
    updated_at: now,
  },
  {
    id: "55555555-5555-4555-8555-555555555508",
    slug: "pre-season-livery-reveal-draft-note",
    title: "2027 Livery Teaser Release (Draft Article)",
    category: "news",
    summary:
      "Draft news record demonstrating editorial workflow and strict privacy of unpublished content.",
    body: `This article is saved in **draft** status and must never appear in the public /news listing, direct URLs or sitemap until published by an administrator.`,
    cover_path: "/images/hero-car.jpg",
    author_name: "Velox Editorial Desk (Demo)",
    is_featured: false,
    published_at: null,
    publication_status: "draft",
    created_at: "2026-12-22T08:00:00.000Z",
    updated_at: now,
  },
];

export const DEMO_ENQUIRIES: Enquiry[] = [
  {
    id: "66666666-6666-4666-8666-666666666601",
    type: "b2b",
    name: "Neha Subramanian (Demo)",
    company: "Kronos Precision Lubricants (Demo)",
    email: "neha.demo@kronos-example.invalid",
    phone: "+91 98400 11223",
    interest: "Brand Sponsorship",
    subject: "2027 GT3 Endurance Livery & Content Rights",
    message:
      "We are evaluating a full-season technical lubricant partnership covering endurance car branding and behind-the-scenes digital content.",
    status: "new",
    created_at: "2026-12-28T06:45:00.000Z",
    updated_at: "2026-12-28T06:45:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666602",
    type: "general",
    name: "Karthik Menon (Demo)",
    company: null,
    email: "karthik.demo@example.invalid",
    phone: "+91 97900 44556",
    interest: null,
    subject: "Winter Wet-Weather Academy Camp",
    message:
      "Could you share prerequisites and helmet/safety gear requirements for the February academy camp at Coimbatore?",
    status: "new",
    created_at: "2026-12-27T11:20:00.000Z",
    updated_at: "2026-12-27T11:20:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666603",
    type: "b2b",
    name: "Raghav Bhatia (Demo)",
    company: "Meridian Audio Systems (Demo)",
    email: "raghav.demo@meridian-example.invalid",
    phone: "+91 98200 77889",
    interest: "Corporate Collaboration",
    subject: "Executive Paddock Hospitality Day",
    message:
      "Interested in hosting 25 enterprise clients during Round 1 at Madras International Circuit with garage tours.",
    status: "contacted",
    created_at: "2026-12-24T09:15:00.000Z",
    updated_at: "2026-12-25T10:00:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666604",
    type: "general",
    name: "Divya Krishnan (Demo)",
    company: null,
    email: "divya.demo@example.invalid",
    phone: null,
    interest: null,
    subject: "Media Accreditation Request",
    message:
      "Independent motorsport photographer seeking accreditation process details for the Deccan 6-Hour Twilight Endurance event.",
    status: "contacted",
    created_at: "2026-12-20T14:30:00.000Z",
    updated_at: "2026-12-21T08:40:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666605",
    type: "b2b",
    name: "Suresh Nair (Demo)",
    company: "Veloce Apparel Group (Demo)",
    email: "suresh.demo@veloce-example.invalid",
    phone: "+91 94440 22334",
    interest: "Media Partnership",
    subject: "Co-branded Documentary Series",
    message:
      "Following up regarding our Q3 editorial video collaboration discussion — happy to revisit for the 2027 season launch.",
    status: "closed",
    created_at: "2026-12-10T07:00:00.000Z",
    updated_at: "2026-12-16T12:15:00.000Z",
  },
];

export const DEMO_CONTACT_SETTINGS: ContactSettings = {
  organization_name: "VELOX MOTORSPORT",
  tagline: "Built for the Limit. Engineered to Win.",
  email: "contact@velox-demo.example",
  b2b_email: "partnerships@velox-demo.example",
  phone: "+91 98000 00000",
  whatsapp_number: "919800000000",
  location: "Coimbatore & Chennai Motorsport Corridor, India",
  privacy_notice:
    "Your enquiry details are used strictly to respond to your request and are never sold or shared with third parties. In demo mode, submissions are stored locally for client presentation.",
  socials: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    x: "https://x.com",
    linkedin: "https://linkedin.com",
  },
};

export const DEMO_ABOUT_CONTENT: AboutContent = {
  headline: "Engineering Pace. Building Champions.",
  intro:
    "Velox Motorsport is a fictional demonstration racing organisation built to showcase how an international-calibre championship, GT endurance and driver development platform operates digitally.",
  history:
    "Conceived as a realistic commercial demo for THE VISION SOCIAL, the programme illustrates a structured progression ladder — uniting junior karting, academy coaching, national open-wheel competition and multi-hour endurance operations inside one clean content platform.",
  mission:
    "To deliver disciplined race engineering, transparent talent progression and commercially compelling motorsport partnerships grounded in measurable performance.",
  vision:
    "To operate a benchmark racing ecosystem where competitive ambition, precision data literacy and brand credibility reinforce one another every race weekend.",
  philosophy:
    "Speed on Sunday is built in silence on Tuesday. Every millisecond comes from rigorous chassis preparation, honest driver debriefs, physical conditioning and calm execution when the lights go out.",
  values: [
    {
      title: "Precision",
      description:
        "Zero-compromise preparation across setup geometry, pit strategy and race-weekend logistics.",
    },
    {
      title: "Accountability",
      description:
        "Transparent performance benchmarks for engineers, race coaches and drivers alike.",
    },
    {
      title: "Progression",
      description:
        "A clear talent ladder advancing emerging drivers from track clinics to championship grids.",
    },
    {
      title: "Integrity",
      description:
        "Respect for sporting regulations, fair competition and enduring partner trust.",
    },
  ],
  milestones: [
    {
      year: "2021",
      title: "Programme Foundation (Demo)",
      description: "Initial two-car national touring entry and private testing base established.",
    },
    {
      year: "2023",
      title: "Driver Academy Launch (Demo)",
      description: "Structured coaching calendar with wet-weather clinics and telemetry review.",
    },
    {
      year: "2025",
      title: "GT3 Endurance Expansion (Demo)",
      description: "Dedicated night-stint crew and multi-hour endurance programme commissioned.",
    },
    {
      year: "2026",
      title: "Unified Digital Platform (Demo)",
      description: "Single CMS powering rosters, calendars, race results, media and B2B leads.",
    },
  ],
  leadership: [
    {
      name: "Vikram Deshmukh (Demo)",
      role: "Team Principal",
      bio: "Leads sporting governance, championship entries and long-term commercial strategy.",
    },
    {
      name: "Ananya Krishnan (Demo)",
      role: "Chief Race Engineer",
      bio: "Directs vehicle dynamics, aero correlation and pit-wall strategy execution.",
    },
    {
      name: "David Lindholm (Demo)",
      role: "Head of Driver Development",
      bio: "Designs physical conditioning, simulator review and academy progression blocks.",
    },
  ],
  championship_initiatives:
    "Full-season entries spanning open-wheel formula rounds, GT3 twilight endurance races and competitive touring weekends — supported by complete pre-event briefings and post-race editorial reporting.",
  training_initiatives:
    "Year-round track-day coaching camps, wet-weather control clinics, data-trace workshops and junior karting evaluation days tailored for aspiring motorsport athletes.",
};
