import type {
  Article,
  CorrectionEntry,
  SponsorSlotData,
  VideoItem,
} from "@/lib/types";

export const SAMPLE_ARTICLES: Article[] = [
  {
    id: "art-1",
    slug: "cities-expand-solar-transit-hubs-commuter-relief",
    headline:
      "Solar-Roofed Transit Hubs Cut Municipal Power Costs as Electric Bus Corridors Expand",
    deck: "Twelve metropolitan interchanges now generate daytime electricity for fleet charging, lowering peak grid strain and shaving commuter wait times during morning rush.",
    category: "national",
    tags: ["Transit", "Clean Energy", "Infrastructure", "Cities"],
    author: {
      name: "Meera Subramanian",
      role: "Senior Urban Affairs Correspondent",
      beat: "Infrastructure & Climate",
    },
    publishedAt: "2026-12-28T06:30:00+05:30",
    updatedAt: "2026-12-28T11:45:00+05:30",
    readTimeMinutes: 5,
    imageUrl: "/images/lead-solar-transit.jpg",
    imageCaption:
      "Commuters board electric municipal buses beneath newly commissioned rooftop solar canopies linking rail and road corridors at golden hour.",
    imageCredit: "Photo: Lead Up Socially Focus Visual Desk (Sample)",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    isBreaking: true,
    isLead: true,
    location: "New Delhi",
    pullQuote:
      "When transit shelters double as micro-power plants, public mobility stops competing with the residential grid during peak hours.",
    body: [
      "Across twelve major commuter interchanges commissioned over the past quarter, municipal transport authorities have begun feeding daytime solar power directly into electric bus depot batteries and station lighting networks. Early operational audits released this week show an average 28 percent reduction in afternoon grid draw compared to last winter.",
      "Planners designed the steel canopy roofs to cover feeder-bus lanes adjacent to elevated rail stairs, shielding thousands of daily passengers from both monsoon downpours and midday heat. Battery banks tucked behind depot substations absorb surplus power generated between 11 a.m. and 3 p.m., releasing it during the evening rush turnaround.",
      "\"This is not a decorative pilot,\" said an executive engineer overseeing the corridor rollout. \"Every depot that generates part of its own propulsion load brings predictability to fare structures and spares municipal budgets from volatile wholesale electricity rates.\"",
      "Independent urban mobility researchers caution that maintenance schedules will decide whether the savings endure over a decade. Dust accumulation on panels, inverter replacements, and fair contractor audits must be disclosed publicly each quarter.",
      "Three additional tier-two cities have now submitted joint procurement proposals modeled on the hub design, aiming to pair 420 electric feeder buses with solar canopies before the next fiscal year closes.",
    ],
  },
  {
    id: "art-2",
    slug: "winter-session-opens-debate-municipal-audit-bill",
    headline:
      "Legislature Opens Debate on Mandatory Public Dashboards for Civic Infrastructure Audits",
    deck: "A bipartisan committee seeks plain-language quarterly reports detailing road repairs, water pipelines, and delayed public tenders.",
    category: "politics",
    tags: ["Parliament", "Accountability", "Civic Reform"],
    author: {
      name: "Raghavendra Kulkarni",
      role: "Chief Political Editor",
      beat: "Parliament & Governance",
    },
    publishedAt: "2026-12-28T08:15:00+05:30",
    updatedAt: "2026-12-28T10:20:00+05:30",
    readTimeMinutes: 4,
    imageUrl: "/images/national-parliament.jpg",
    imageCaption:
      "Lawmakers and correspondents gather in the civic legislature courtyard ahead of the evening committee briefing on municipal transparency.",
    imageCredit: "Photo: Bureau Archive (Sample)",
    isBreaking: true,
    isSecondary: true,
    location: "New Delhi",
    pullQuote:
      "Sunlight works best when citizens can inspect a stalled project before the monsoon arrives, not five years later in an archival report.",
    body: [
      "Debate opened late Thursday on a proposed amendment requiring urban local bodies above 200,000 residents to publish milestone-level expenditure logs for every civic contract above a modest cost threshold.",
      "Supporters across party lines argued that residents already file tens of thousands of right-to-information queries each year merely to find out when a stormwater drain or neighborhood clinic is scheduled for completion.",
      "Several state representatives raised concerns about staffing bandwidth in smaller municipalities and requested dedicated funding for training civic auditors before strict compliance penalties take effect.",
      "The standing committee is expected to return a revised draft incorporating digital accessibility standards by mid-January.",
    ],
  },
  {
    id: "art-3",
    slug: "neighborhood-libraries-extend-evening-hours",
    headline:
      "Community Reading Rooms Extend Evening Hours as Working Families Flock Back to Print",
    deck: "District libraries report record attendance after adding newspaper tables, quiet study bays, and free lending cards for senior citizens.",
    category: "social-issues",
    tags: ["Libraries", "Education", "Community"],
    author: {
      name: "Ananya Chatterjee",
      role: "Social Issues Editor",
      beat: "Public Life & Equity",
    },
    publishedAt: "2026-12-28T07:50:00+05:30",
    readTimeMinutes: 4,
    imageUrl: "/images/social-library.jpg",
    imageCaption:
      "Students preparing for exams share long oak tables with retirees reading daily editions under warm desk lamps at a revived municipal library.",
    imageCredit: "Photo: Community Desk (Sample)",
    isSecondary: true,
    location: "Kolkata",
    pullQuote:
      "A neighborhood reading room is one of the last civic spaces where people can spend an entire evening without buying a ticket.",
    body: [
      "Six months after volunteer coalitions and city librarians introduced late-evening reading hours, attendance across 19 branch libraries has surged past pre-2020 highs. On weekdays between 6 p.m. and 9 p.m., virtually every lamp-lit desk is occupied.",
      "Retired teachers host weekly current-affairs discussions using clipped front pages from regional and national dailies, drawing teenagers who say the room helps them step away from phone notifications.",
      "Librarians note that the most requested additions are not expensive gadgets, but reliable seating, regional language periodicals, drinking water dispensers, and longer loan periods for competitive-exam textbooks.",
      "Municipal finance officers confirmed next quarter's budget preserves the extended staffing stipend and funds lighting upgrades at eleven more neighborhood branches.",
    ],
  },
  {
    id: "art-4",
    slug: "maritime-ports-adopt-green-shipping-corridor-pledge",
    headline:
      "Seven Asian and European Ports Sign Joint Accord on Low-Emission Freight Corridors",
    deck: "Port authorities will standardize shore-power hookups and digital arrival slots to cut idling fuel burn by container vessels.",
    category: "world",
    tags: ["Trade", "Climate", "Maritime"],
    author: {
      name: "Daniel Okafor",
      role: "International Desk Correspondent",
      beat: "Global Trade & Diplomacy",
    },
    publishedAt: "2026-12-28T05:40:00+05:30",
    readTimeMinutes: 4,
    imageUrl: "/images/world-shipping.jpg",
    imageCaption:
      "Gantry cranes operate across misty berths at dawn as maritime authorities prepare new scheduling protocols to curb vessel idling.",
    imageCredit: "Photo: International Wire (Sample)",
    isSecondary: true,
    location: "Singapore",
    body: [
      "Trade officials representing seven major deep-water ports finalized a multi-year technical pact on Friday aimed at trimming carbon emissions from moored container ships and coordinating just-in-time berth arrivals.",
      "Shipping analysts say vessels frequently steam fast only to wait at anchor outside congested harbors. Shared arrival feeds allow captains to throttle down earlier, cutting both bunker fuel expense and coastal air pollution.",
      "Under the agreement, terminal operators will co-invest in high-voltage shore-power substations so docked ships can switch off diesel auxiliary generators while unloading.",
      "Independent logistics economists estimate early implementation on three core routes could trim port-side emissions noticeably by 2028 if smaller feeder ports receive financing support.",
    ],
  },
  {
    id: "art-5",
    slug: "floodlight-league-youth-academies-draw-record-crowds",
    headline:
      "Evening Community Football Fixtures Ignite Youth Academy Revival Across District Grounds",
    deck: "Affordable floodlit pitches and neighborhood coaching clinics have doubled girls' and boys' weekend registration since August.",
    category: "sports",
    tags: ["Football", "Youth Sports", "Local Leagues"],
    author: {
      name: "Vikramaditya Nair",
      role: "Sports Desk Lead",
      beat: "Domestic Athletics",
    },
    publishedAt: "2026-12-27T21:15:00+05:30",
    readTimeMinutes: 3,
    imageUrl: "/images/sports-stadium.jpg",
    imageCaption:
      "Players contest possession under stadium floodlights during a tightly attended district knockout match on Saturday evening.",
    imageCredit: "Photo: Sports Desk (Sample)",
    location: "Kochi",
    body: [
      "An experiment to schedule district knockout fixtures after sunset has unexpectedly filled touchlines with families, school coaches, and former players. Organizers say cooler evening temperatures lifted match tempo and drew twice the usual weekday crowd.",
      "Local athletic associations paired the tournament with free goalkeeper and injury-prevention clinics led by certified trainers, keeping participation fees waived for government school teams.",
      "With three rounds remaining, officials are negotiating broadcast streams so rural academies outside the district capital can watch and analyze match footage.",
    ],
  },
  {
    id: "art-6",
    slug: "civic-waterfront-market-revamps-drainage-and-shade",
    headline:
      "Morning Riverfront Market Reopens With Shaded Stalls, Upgraded Drainage, and Zero-Plastic Policy",
    deck: "Over 240 smallholder growers return to permanent stone platforms built following six months of consultations with vendors and shoppers.",
    category: "local",
    tags: ["Civic Life", "Markets", "Environment"],
    author: {
      name: "Farha Siddiqui",
      role: "City Desk Reporter",
      beat: "Municipal Affairs",
    },
    publishedAt: "2026-12-28T09:05:00+05:30",
    readTimeMinutes: 3,
    isBreaking: true,
    location: "Pune",
    body: [
      "Vendors laid out fresh greens, citrus, and flowers before dawn today as the renovated municipal market opened its gates with wider walking aisles, rainwater channels, and overhead shade louvers.",
      "A vendor welfare cooperative helped finalize stall widths and storage lockers so morning produce can stay cool without single-use foam crates.",
      "Shoppers greeted the return of dedicated bicycle racks and a cloth-bag lending booth positioned beside the south gate.",
    ],
  },
  {
    id: "art-7",
    slug: "regional-cinema-restoration-festival-announces-slate",
    headline:
      "Annual Independent Cinema Showcase Announces Twelve Restored Regional Classics",
    deck: "Archivists spent two years digitizing celluloid prints from the 1960s and 1970s for free public screenings and filmmaker Q&As.",
    category: "entertainment",
    tags: ["Cinema", "Archives", "Arts"],
    author: {
      name: "Kavita Deshmukh",
      role: "Arts & Culture Critic",
      beat: "Film & Literature",
    },
    publishedAt: "2026-12-27T18:30:00+05:30",
    readTimeMinutes: 3,
    location: "Mumbai",
    body: [
      "Film historians and independent theaters unveiled a twelve-title retrospective spotlighting restored prints sourced from family estates and regional vaults.",
      "Each evening program pairs a newly cleaned 4K transfer with recorded commentary from sound recordists, editors, and screenwriters who helped shape early parallel cinema.",
      "Organizers reserved forty percent of seats at subsidized student rates to introduce younger audiences to theatrical viewing without algorithmic curation.",
    ],
  },
  {
    id: "art-8",
    slug: "rural-clinics-pilot-offline-diagnostic-kits",
    headline:
      "Primary Health Centers Roll Out Solar-Charged Diagnostic Kits for Remote Villages",
    deck: "Nurses can now run rapid screenings for anemia and seasonal fevers without waiting for unreliable highway couriers.",
    category: "social-issues",
    tags: ["Healthcare", "Rural Policy"],
    author: {
      name: "Ananya Chatterjee",
      role: "Social Issues Editor",
      beat: "Public Life & Equity",
    },
    publishedAt: "2026-12-27T15:10:00+05:30",
    readTimeMinutes: 4,
    location: "Jaipur",
    body: [
      "Health workers across forty-eight remote clinics began using ruggedized, solar-recharged diagnostic kits this week, slashing turnaround time for routine blood screenings from three days to twenty minutes.",
      "Local doctors say faster confirmation helps families avoid costly round-trip bus journeys to district hospitals when treatment can begin immediately at the village center.",
    ],
  },
  {
    id: "art-9",
    slug: "municipal-schools-adopt-shared-science-labs",
    headline:
      "Cluster-Based Science Labs Expand Hands-On Experiments to 85 Neighborhood Schools",
    deck: "Shared optics benches, soil-testing kits, and weekend mentorship sessions bridge laboratory gaps between institutions.",
    category: "local",
    tags: ["Education", "Science"],
    author: {
      name: "Farha Siddiqui",
      role: "City Desk Reporter",
      beat: "Municipal Affairs",
    },
    publishedAt: "2026-12-27T11:00:00+05:30",
    readTimeMinutes: 3,
    location: "Ahmedabad",
    body: [
      "Instead of leaving equipment locked inside underused rooms, city education planners introduced rotating lab vans and central hub campuses serving eighty-five schools on scheduled weekly rotations.",
      "Teachers report noticeable jumps in classroom curiosity once students measure water quality and build simple circuits themselves.",
    ],
  },
  {
    id: "art-10",
    slug: "election-commission-reviews-accessible-polling-booths",
    headline:
      "Panel Reviews Ground-Floor Ramps and Braille Ballots Ahead of Local Body Polls",
    deck: "Disability rights groups submitted a twelve-point checklist covering transport, signage contrast, and volunteer training.",
    category: "politics",
    tags: ["Elections", "Accessibility"],
    author: {
      name: "Raghavendra Kulkarni",
      role: "Chief Political Editor",
      beat: "Parliament & Governance",
    },
    publishedAt: "2026-12-26T17:45:00+05:30",
    readTimeMinutes: 3,
    location: "Bengaluru",
    body: [
      "Ahead of next spring's municipal elections, civic observers conducted walk-through audits at 140 polling stations to verify ramp gradients, shaded queues, and readable signage.",
      "Advocates welcomed earlier consultation but pressed for backup wheelchair stock at every ward hub.",
    ],
  },
  {
    id: "art-11",
    slug: "brief-rail-freight-punctuality-climbs",
    headline: "Freight Corridors Post 9% Gain in Overnight On-Time Arrivals",
    deck: "Updated signaling blocks cut congestion around three major industrial junctions.",
    category: "national",
    tags: ["Railways", "Logistics"],
    author: {
      name: "Meera Subramanian",
      role: "Senior Urban Affairs Correspondent",
      beat: "Infrastructure",
    },
    publishedAt: "2026-12-28T07:00:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Nagpur",
    body: [
      "Railways operations logs for November and December indicate a 9 percent rise in overnight freight punctuality following automated signaling upgrades on central trunk lines.",
    ],
  },
  {
    id: "art-12",
    slug: "brief-coastal-mangrove-buffer-survey",
    headline: "Satellite Survey Maps 1,400 Hectares of Regenerating Mangrove Belt",
    deck: "Community-tended estuaries absorbed peak tidal surges during the late monsoon.",
    category: "world",
    tags: ["Environment", "Coasts"],
    author: {
      name: "Daniel Okafor",
      role: "International Desk Correspondent",
      beat: "Global Trade & Climate",
    },
    publishedAt: "2026-12-27T19:00:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Colombo",
    body: [
      "A joint coastal research group confirmed measurable mangrove canopy growth across restored delta buffers, crediting village fishery councils for strict sapling protection.",
    ],
  },
  {
    id: "art-13",
    slug: "brief-theatre-guild-winter-readings",
    headline: "City Theatre Guild Launches Free Sunday Morning Play Readings",
    deck: "New regional scripts take center stage in open courtyard sessions.",
    category: "entertainment",
    tags: ["Theatre", "Community Arts"],
    author: {
      name: "Kavita Deshmukh",
      role: "Arts & Culture Critic",
      beat: "Film & Literature",
    },
    publishedAt: "2026-12-27T12:20:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Chennai",
    body: [
      "Playwrights and repertory actors will host informal script readings every Sunday morning through February, inviting direct audience feedback on works in progress.",
    ],
  },
  {
    id: "art-14",
    slug: "brief-cricket-ranji-pitch-prep",
    headline: "Domestic Selectors Praise Balanced Red-Ball Surfaces in Round Four",
    deck: "Even contests between seamers and patient batters produced four final-session finishes.",
    category: "sports",
    tags: ["Cricket", "Domestic"],
    author: {
      name: "Vikramaditya Nair",
      role: "Sports Desk Lead",
      beat: "Domestic Athletics",
    },
    publishedAt: "2026-12-26T20:10:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Hyderabad",
    body: [
      "Curators earned rare consensus praise after round four fixtures rewarded disciplined bowling early and crisp footwork on days three and four.",
    ],
  },
  {
    id: "art-15",
    slug: "brief-ward-tree-census-open-data",
    headline: "Open-Data Tree Census Catalogs 42,000 Street Canopy Specimens",
    deck: "Volunteers tagged native shade trees to guide sidewalk repair blueprints.",
    category: "local",
    tags: ["Open Data", "Urban Forestry"],
    author: {
      name: "Farha Siddiqui",
      role: "City Desk Reporter",
      beat: "Municipal Affairs",
    },
    publishedAt: "2026-12-26T14:40:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Lucknow",
    body: [
      "Residents and botany students completed a ward-by-ward canopy map now freely downloadable for neighborhood planning committees.",
    ],
  },
  {
    id: "art-16",
    slug: "brief-cooperative-housing-solar-grants",
    headline: "Housing Societies Queue for Interest-Free Rooftop Solar Micro-Grants",
    deck: "Shared stairwell and elevator loads cut monthly maintenance bills up to 35%.",
    category: "social-issues",
    tags: ["Housing", "Clean Energy"],
    author: {
      name: "Ananya Chatterjee",
      role: "Social Issues Editor",
      beat: "Public Life & Equity",
    },
    publishedAt: "2026-12-26T10:15:00+05:30",
    readTimeMinutes: 2,
    isBrief: true,
    location: "Surat",
    body: [
      "Over 300 mid-rise cooperative apartments applied within the first ten days of the municipal solar transition window.",
    ],
  },
];

export const SAMPLE_VIDEOS: VideoItem[] = [
  {
    id: "vid-live",
    slug: "evening-news-desk-live-stream",
    title: "Evening Newsroom Desk: Daily Policy & Civic Briefing (Live Stream Slot)",
    category: "national",
    duration: "LIVE",
    publishedAt: "2026-12-28T18:00:00+05:30",
    description:
      "Tune in for our daily desk briefing covering municipal infrastructure, parliamentary highlights, and correspondent dispatches. (Sample stream preview — live YouTube toggle connects in Stage 3.)",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    thumbnailUrl: "/images/national-parliament.jpg",
    isLive: true,
  },
  {
    id: "vid-1",
    slug: "inside-solar-transit-hubs",
    title: "Inside the Solar-Roofed Transit Hubs Powering Electric Feeder Buses",
    category: "national",
    duration: "06:42",
    publishedAt: "2026-12-28T10:00:00+05:30",
    description:
      "Our urban affairs desk walks through how rooftop solar arrays and battery banks keep evening rush-hour buses running.",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    thumbnailUrl: "/images/lead-solar-transit.jpg",
  },
  {
    id: "vid-2",
    slug: "why-public-libraries-are-filling-up",
    title: "Why Evening Public Libraries Are Becoming Quiet Civic Sanctuaries",
    category: "social-issues",
    duration: "05:18",
    publishedAt: "2026-12-27T16:30:00+05:30",
    description:
      "Voices from students, retirees, and branch librarians bringing print reading culture back to neighborhood streets.",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    thumbnailUrl: "/images/social-library.jpg",
  },
  {
    id: "vid-3",
    slug: "green-shipping-corridors-explained",
    title: "Explained: How Digital Arrival Slots Cut Cargo Port Emissions",
    category: "world",
    duration: "04:55",
    publishedAt: "2026-12-27T09:15:00+05:30",
    description:
      "A quick visual briefing on shore-power infrastructure and coordinated berth scheduling across seven ports.",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    thumbnailUrl: "/images/world-shipping.jpg",
  },
  {
    id: "vid-4",
    slug: "floodlight-football-youth-revival",
    title: "Under the Floodlights: District Youth Football Draws Record Touchlines",
    category: "sports",
    duration: "03:49",
    publishedAt: "2026-12-26T22:00:00+05:30",
    description:
      "Post-match scenes and coaching insights from the weekend knockout rounds.",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    thumbnailUrl: "/images/sports-stadium.jpg",
  },
];

export const SAMPLE_SPONSORS: Record<SponsorSlotData["position"], SponsorSlotData> = {
  header: {
    id: "sp-header",
    name: "Civic Bank Foundation",
    tagline: "Supporting independent neighborhood journalism & financial literacy.",
    ctaLabel: "Learn More",
    href: "/advertise",
    position: "header",
    active: true,
    monogram: "CB",
  },
  "between-sections": {
    id: "sp-mid",
    name: "Meridian Bookshop & Press",
    tagline:
      "Curated non-fiction, civic history, and daily print editions delivered statewide.",
    ctaLabel: "Explore Catalogue",
    href: "/advertise",
    position: "between-sections",
    active: true,
    monogram: "MB",
  },
  "in-article": {
    id: "sp-article",
    name: "SunGrid Cooperative",
    tagline:
      "Clean rooftop energy solutions designed for schools, clinics, and housing societies.",
    ctaLabel: "Partner Inquiry",
    href: "/advertise",
    position: "in-article",
    active: true,
    monogram: "SG",
  },
  footer: {
    id: "sp-footer",
    name: "Northstar Public Transit Trust",
    tagline: "Backing safer sidewalks, accessible buses, and open mobility research.",
    ctaLabel: "Advertise Here",
    href: "/advertise",
    position: "footer",
    active: true,
    monogram: "NP",
  },
};

export const SAMPLE_CORRECTIONS: CorrectionEntry[] = [
  {
    id: "cor-1",
    date: "December 27, 2026",
    articleTitle:
      "Morning Riverfront Market Reopens With Shaded Stalls, Upgraded Drainage, and Zero-Plastic Policy",
    articleSlug: "civic-waterfront-market-revamps-drainage-and-shade",
    note: "An earlier draft misstated the number of permanent vendor platforms as 210. The verified municipal ledger confirms 240 stalls.",
  },
  {
    id: "cor-2",
    date: "December 24, 2026",
    articleTitle:
      "Cluster-Based Science Labs Expand Hands-On Experiments to 85 Neighborhood Schools",
    articleSlug: "municipal-schools-adopt-shared-science-labs",
    note: "Clarified that weekend mentorship sessions are jointly hosted by retired teachers and municipal lab coordinators rather than external agencies.",
  },
];

export const NEWSROOM_EDITORS = [
  {
    name: "Raghavendra Kulkarni",
    title: "Editor-in-Chief & Chief Political Editor",
    bio: "Covers parliamentary accountability, public finance, and civic governance reform.",
  },
  {
    name: "Ananya Chatterjee",
    title: "Executive Editor, Social Issues",
    bio: "Leads long-form investigations on public libraries, healthcare access, housing equity, and education.",
  },
  {
    name: "Meera Subramanian",
    title: "Senior Urban Affairs Correspondent",
    bio: "Reports on clean transit, municipal power grids, urban planning, and infrastructure audits.",
  },
  {
    name: "Daniel Okafor",
    title: "International & Trade Desk Editor",
    bio: "Tracks maritime logistics, regional diplomacy, and cross-border climate treaties.",
  },
];

export function getBreakingArticles(): Article[] {
  return SAMPLE_ARTICLES.filter((a) => a.isBreaking);
}

export function getLeadArticle(): Article {
  return SAMPLE_ARTICLES.find((a) => a.isLead) ?? SAMPLE_ARTICLES[0];
}

export function getSecondaryArticles(): Article[] {
  return SAMPLE_ARTICLES.filter((a) => a.isSecondary).slice(0, 3);
}

export function getBriefArticles(): Article[] {
  return SAMPLE_ARTICLES.filter((a) => a.isBrief);
}

export function getArticlesByCategory(slug: string): Article[] {
  return SAMPLE_ARTICLES.filter((a) => a.category === slug);
}

export function getArticleBySlug(slug: string): Article | undefined {
  return SAMPLE_ARTICLES.find((a) => a.slug === slug);
}

export function getRelatedArticles(article: Article, limit = 3): Article[] {
  const sameCategory = SAMPLE_ARTICLES.filter(
    (a) => a.id !== article.id && a.category === article.category
  );
  const others = SAMPLE_ARTICLES.filter(
    (a) => a.id !== article.id && a.category !== article.category && !a.isBrief
  );
  return [...sameCategory, ...others].slice(0, limit);
}
