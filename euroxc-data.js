// Irish medals at the European Cross Country Championships.
// One row per medal. Regenerate from R (see write_euroxc_data.R) rather than editing by hand.
//   team:       athletes = the scorers on that medal
//   individual: athlete  = the medallist (null if not filled in yet)
const XC_EURO_MEDALS = {
  team: [
    { year: 1999, key: "U20 Men",      medal: "Bronze", athletes: ["Murray", "Keane", "Smyth"] },
    { year: 2000, key: "Senior Men",   medal: "Bronze", athletes: ["Matthews", "Power", "Turnbull", "Kelly"] },
    { year: 2003, key: "Senior Women", medal: "Silver", athletes: ["O'Sullivan", "Ryan", "Keenan-Buckley", "McKiernan"] },
    { year: 2004, key: "U20 Men",      medal: "Silver", athletes: ["Christie", "Ledwith", "Darcy", "McCarthy"] },
    { year: 2010, key: "U23 Men",      medal: "Gold",   athletes: ["McCarthy", "O'Neill", "Mulhare", "Rooney"] },
    { year: 2012, key: "Senior Women", medal: "Gold",   athletes: ["McCormack", "Byrne", "Hutchinson", "Lee"] },
    { year: 2014, key: "Senior Women", medal: "Bronze", athletes: ["McCormack", "Treacy", "Finn", "McGlynn"] },
    { year: 2015, key: "Senior Women", medal: "Bronze", athletes: ["McCormack", "Lee", "Crowley", "Durkan"] },
    { year: 2019, key: "Senior Women", medal: "Silver", athletes: ["McCormack", "Richardson", "Mageean"] },
    { year: 2019, key: "U23 Women",    medal: "Silver", athletes: ["Cotter", "E. Flanagan", "R. Flanagan"] },
    { year: 2021, key: "U23 Men",      medal: "Gold",   athletes: ["McElhinney", "Kilrehill", "Power"] },
    { year: 2021, key: "U20 Men",      medal: "Silver", athletes: ["Laadjel", "Casey", "Griggs"] },
    { year: 2022, key: "U20 Men",      medal: "Silver", athletes: ["Griggs", "Casey", "McGinley"] },
    { year: 2022, key: "Senior Women", medal: "Bronze", athletes: ["E. Flanagan", "R. Flanagan", "Mulhare"] },
    { year: 2022, key: "U23 Men",      medal: "Bronze", athletes: ["Gidey", "Kilrehill", "McEvoy"] },
    { year: 2023, key: "U20 Men",      medal: "Gold",   athletes: ["Griggs", "Murphy", "Stafford"] },
    { year: 2025, key: "U23 Men",      medal: "Gold",   athletes: ["Griggs", "Morgan", "Murphy"] },
    { year: 2025, key: "Senior Men",   medal: "Silver", athletes: ["O'Leary", "Fay", "Dalton"] }
  ],
  individual: [
    { year: 1994, key: "Senior Women", medal: "Gold",   athlete: "Catherina McKiernan" },
    { year: 1998, key: "U20 Men",      medal: "Bronze", athlete: "Gareth Turnbull" },
    { year: 2006, key: "U23 Women",    medal: "Silver", athlete: "Fionnuala Britton" },
    { year: 2011, key: "Senior Women", medal: "Gold",   athlete: "Fionnuala Britton" },
    { year: 2012, key: "Senior Women", medal: "Gold",   athlete: "Fionnuala Britton" },
    { year: 2019, key: "U20 Men",      medal: "Bronze", athlete: "Efrem Gidey" },
    { year: 2019, key: "U23 Women",    medal: "Bronze", athlete: "Stephanie Cotter" },
    { year: 2021, key: "U23 Men",      medal: "Silver", athlete: "Darragh McElhinney" },
    { year: 2022, key: "U20 Men",      medal: "Silver", athlete: "Nick Griggs" },
    { year: 2022, key: "U20 Men",      medal: "Bronze", athlete: "Dean Casey" },
    { year: 2023, key: "U20 Men",      medal: "Bronze", athlete: "Nick Griggs" },
    { year: 2024, key: "U23 Men",      medal: "Silver", athlete: "Nick Griggs" },
    { year: 2025, key: "U23 Men",      medal: "Gold",   athlete: "Nick Griggs" },
    { year: 2025, key: "U20 Women",    medal: "Bronze", athlete: "Emma Hickey" }
  ]
};

// Medal table, European Cross Country Championships 2019-2025 (13 gold, 13 silver, 13 bronze a year).
// Ties share a rank. Regenerate from R rather than editing by hand.
const XC_EURO_TABLE = [
  { rank: 1, nation: "Great Britain & NI", code: "GBR", gold: 30, silver: 12, bronze: 11, total: 53 },
  { rank: 2, nation: "Italy", code: "ITA", gold: 10, silver: 7, bronze: 1, total: 18 },
  { rank: 3, nation: "Norway", code: "NOR", gold: 8, silver: 6, bronze: 4, total: 18 },
  { rank: 4, nation: "France", code: "FRA", gold: 7, silver: 14, bronze: 12, total: 33 },
  { rank: 5, nation: "Spain", code: "ESP", gold: 6, silver: 7, bronze: 11, total: 24 },
  { rank: 6, nation: "Ireland", code: "IRL", gold: 4, silver: 8, bronze: 7, total: 19 },
  { rank: 7, nation: "Belgium", code: "BEL", gold: 4, silver: 2, bronze: 5, total: 11 },
  { rank: 8, nation: "Denmark", code: "DEN", gold: 3, silver: 1, bronze: 3, total: 7 },
  { rank: 9, nation: "Germany", code: "GER", gold: 2, silver: 6, bronze: 7, total: 15 },
  { rank: 10, nation: "Turkey", code: "TUR", gold: 2, silver: 4, bronze: 2, total: 8 },
  { rank: 11, nation: "Netherlands", code: "NED", gold: 2, silver: 4, bronze: 0, total: 6 },
  { rank: 12, nation: "Finland", code: "FIN", gold: 0, silver: 2, bronze: 3, total: 5 },
  { rank: 13, nation: "Slovenia", code: "SLO", gold: 0, silver: 2, bronze: 0, total: 2 },
  { rank: 14, nation: "Portugal", code: "POR", gold: 0, silver: 1, bronze: 4, total: 5 },
  { rank: 14, nation: "Sweden", code: "SWE", gold: 0, silver: 1, bronze: 4, total: 5 },
  { rank: 16, nation: "Serbia", code: "SRB", gold: 0, silver: 1, bronze: 0, total: 1 },
  { rank: 17, nation: "Switzerland", code: "SUI", gold: 0, silver: 0, bronze: 2, total: 2 },
  { rank: 18, nation: "Israel", code: "ISR", gold: 0, silver: 0, bronze: 1, total: 1 },
  { rank: 18, nation: "Luxembourg", code: "LUX", gold: 0, silver: 0, bronze: 1, total: 1 }
];

// Host-year effect: relative top-3 position (average place of a nation's three best runners, divided by field size;
// lower = better). host = in the year the nation hosted; base = average of the championships before and after.
// NOTE: these values were read off a chart image and are accurate to about +/-0.005. Replace with the R export
// (see the article notes) when you want exact figures.
const XC_EURO_HOST = [
  { nation: "GBR", year: 1995, host: 0.158, base: 0.162 },
  { nation: "BEL", year: 1996, host: 0.252, base: 0.440 },
  { nation: "POR", year: 1997, host: 0.235, base: 0.240 },
  { nation: "ITA", year: 1998, host: 0.316, base: 0.313 },
  { nation: "SLO", year: 1999, host: 0.801, base: 0.787 },
  { nation: "SWE", year: 2000, host: 0.305, base: 0.566 },
  { nation: "SUI", year: 2001, host: 0.722, base: 0.593 },
  { nation: "CRO", year: 2002, host: 0.905, base: 0.945 },
  { nation: "GBR", year: 2003, host: 0.201, base: 0.158 },
  { nation: "GER", year: 2004, host: 0.337, base: 0.377 },
  { nation: "NED", year: 2005, host: 0.442, base: 0.616 },
  { nation: "ITA", year: 2006, host: 0.307, base: 0.428 },
  { nation: "ESP", year: 2007, host: 0.295, base: 0.298 },
  { nation: "BEL", year: 2008, host: 0.392, base: 0.422 },
  { nation: "IRL", year: 2009, host: 0.394, base: 0.389 },
  { nation: "POR", year: 2010, host: 0.246, base: 0.330 },
  { nation: "SLO", year: 2011, host: 0.649, base: 0.664 },
  { nation: "HUN", year: 2012, host: 0.640, base: 0.683 },
  { nation: "SRB", year: 2013, host: 0.702, base: 0.667 },
  { nation: "BUL", year: 2014, host: 0.856, base: 0.405 },
  { nation: "FRA", year: 2015, host: 0.182, base: 0.254 },
  { nation: "ITA", year: 2016, host: 0.273, base: 0.309 },
  { nation: "SVK", year: 2017, host: 0.838, base: 0.873 },
  { nation: "NED", year: 2018, host: 0.196, base: 0.352 },
  { nation: "POR", year: 2019, host: 0.337, base: 0.576 },
  { nation: "IRL", year: 2021, host: 0.215, base: 0.313 },
  { nation: "ITA", year: 2022, host: 0.337, base: 0.380 },
  { nation: "BEL", year: 2023, host: 0.233, base: 0.368 },
  { nation: "TUR", year: 2024, host: 0.364, base: 0.578 },
  { nation: "POR", year: 2025, host: 0.479, base: 0.489 }
];
