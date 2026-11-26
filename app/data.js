/* BudgetScope — data.js : dataset keluarga Marlowe (fiktif), Maplewood, USD.
   Tanggal data: 18 Nov 2026. Semua angka di sini adalah sumber kebenaran. */
window.BS_DATA = (function () {
  var CATS = [
    { id: "housing", name: "Housing", budget: 1850, actual: 1850 },
    { id: "groceries", name: "Groceries", budget: 720, actual: 688 },
    { id: "utilities", name: "Utilities", budget: 310, actual: 287 },
    { id: "transport", name: "Transport", budget: 420, actual: 395 },
    { id: "dining", name: "Dining out", budget: 240, actual: 268 },
    { id: "entertainment", name: "Entertainment", budget: 150, actual: 132 },
    { id: "health", name: "Health & pharmacy", budget: 180, actual: 214 },
    { id: "kids", name: "Kids & school", budget: 260, actual: 243 },
    { id: "clothing", name: "Clothing", budget: 120, actual: 96 },
    { id: "home", name: "Home & household", budget: 140, actual: 178 },
    { id: "subscriptions", name: "Subscriptions", budget: 68, actual: 68 },
    { id: "personal", name: "Personal", budget: 160, actual: 141 },
    { id: "debt", name: "Debt & loans", budget: 510, actual: 510 },
    { id: "savings", name: "Savings", budget: 900, actual: 900 }
  ];

  function tx(day, cat, merchant, amount, note) {
    return { id: cat + "-" + day + "-" + Math.round(amount * 100), date: "2026-11-" + String(day).padStart(2, "0"), day: day, cat: cat, merchant: merchant, amount: amount, note: note || "" };
  }

  var TX = [
    // Groceries 688.00 (6)
    tx(2, "groceries", "FreshMart", 142.30), tx(6, "groceries", "FreshMart", 96.40),
    tx(10, "groceries", "GreenGrocer", 128.75), tx(14, "groceries", "FreshMart", 84.20),
    tx(17, "groceries", "GreenGrocer", 112.55), tx(18, "groceries", "FreshMart", 123.80),
    // Housing 1850 (1)
    tx(1, "housing", "Rent — Maplewood Realty", 1850),
    // Utilities 287 (4)
    tx(3, "utilities", "Internet — NorthLink", 65), tx(12, "utilities", "Electric — City Power", 132),
    tx(15, "utilities", "Water — City Water", 48), tx(20, "utilities", "Phone — NorthLink Mobile", 42, "scheduled"),
    // Transport 395 (8)
    tx(4, "transport", "Fuel — QuickStop", 58), tx(11, "transport", "Fuel — QuickStop", 61),
    tx(16, "transport", "Fuel — QuickStop", 55), tx(1, "transport", "Bus pass", 72),
    tx(7, "transport", "Parking", 38), tx(13, "transport", "Car wash", 16),
    tx(9, "transport", "Toll", 25), tx(15, "transport", "Ride — CityCab", 70),
    // Dining out 268 (5)
    tx(7, "dining", "Bella's Pizzeria", 42.50), tx(9, "dining", "The Corner Bistro", 68),
    tx(13, "dining", "Noodle House", 35.75), tx(15, "dining", "Sunday Roast Café", 54.20),
    tx(17, "dining", "Sushi Go", 67.55),
    // Entertainment 132 (4)
    tx(8, "entertainment", "Cinema Rex", 24), tx(10, "entertainment", "Bookshop — Page & Pine", 18.50),
    tx(12, "entertainment", "Board game — Toy Barn", 49.99), tx(14, "entertainment", "Streaming rental", 39.51),
    // Health & pharmacy 214 (4)
    tx(5, "health", "Pharmacy — MedPlus", 46.80), tx(11, "health", "Dentist — BrightSmile", 85),
    tx(14, "health", "Pharmacy — MedPlus", 32.40), tx(16, "health", "Vitamins — HealthHub", 49.80),
    // Kids & school 243 (3)
    tx(3, "kids", "School lunches", 65), tx(6, "kids", "School supplies — PaperTrail", 88.50),
    tx(10, "kids", "Swimming lessons", 89.50),
    // Clothing 96 (2)
    tx(9, "clothing", "Kids shoes — StepRight", 54), tx(15, "clothing", "Work shirt — Thread & Co", 42),
    // Home & household 178 (3)
    tx(4, "home", "Hardware — FixIt", 92.40), tx(12, "home", "Cleaning supplies", 45.60),
    tx(16, "home", "Light bulbs & batteries", 40),
    // Subscriptions 68 (6, all 1 Nov)
    tx(1, "subscriptions", "StreamFlix", 15.99), tx(1, "subscriptions", "TuneWave", 10.99),
    tx(1, "subscriptions", "CloudDrive", 2.99), tx(1, "subscriptions", "Daily Post", 12.00),
    tx(1, "subscriptions", "KidsLearn app", 7.99), tx(1, "subscriptions", "FitTrack", 18.04),
    // Personal 141 (4)
    tx(7, "personal", "Haircut — Alex", 35), tx(13, "personal", "Haircut — Sam", 48),
    tx(9, "personal", "Toiletries", 28), tx(15, "personal", "Gift — birthday", 30),
    // Debt & loans 510 (2)
    tx(5, "debt", "Car loan — AutoBank", 310), tx(12, "debt", "Extra credit-card payment", 200),
    // Savings 900 (4, all 1 Nov)
    tx(1, "savings", "Emergency fund", 350), tx(1, "savings", "Holiday", 250),
    tx(1, "savings", "Car fund", 200), tx(1, "savings", "Renovation", 100)
  ];

  var MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
  var SPENDING = [4940, 5120, 4890, 5210, 5030, 5070]; // belanja (tanpa tabungan)
  var INCOME_M = [6485, 6485, 6485, 6485, 6485, 6485];
  var SAVED_LEFT = [1545, 1365, 1595, 1275, 1455, 1415]; // pemasukan - belanja per bulan

  // October per-category actuals (estimated: only the October total, 5030, is recorded;
  // the split below is proportioned from November so the categories sum to 5030).
  // Shown in Reports labelled as an estimate — never presented as measured data.
  var OCT = { housing: 1850, groceries: 672, utilities: 295, transport: 388, dining: 252, entertainment: 148, health: 176, kids: 251, clothing: 118, home: 152, subscriptions: 68, personal: 150, debt: 510, savings: 900 };

  var GOALS = [
    { id: "emergency", name: "Emergency fund", target: 12000, saved: 8450, auto: 350, note: "Covers 2.0 months of essential spending" },
    { id: "holiday", name: "Family holiday — Jun 2027", target: 3200, saved: 1875, auto: 250, note: "Trip fund for the Marlowe family" },
    { id: "car", name: "New car deposit", target: 6000, saved: 2300, auto: 200, note: "Deposit for the next family car" },
    { id: "renovation", name: "Kitchen renovation", target: 4500, saved: 1150, auto: 100, note: "New counters and cabinets" }
  ];

  var BILLS = [
    { id: "rent", name: "Rent — Maplewood Realty", amount: 1850, day: 1, status: "paid" },
    { id: "carloan", name: "Car loan — AutoBank", amount: 310, day: 5, status: "paid" },
    { id: "internet", name: "Internet — NorthLink", amount: 65, day: 3, status: "paid" },
    { id: "electric", name: "Electric — City Power", amount: 132, day: 12, status: "paid" },
    { id: "water", name: "Water — City Water", amount: 48, day: 15, status: "paid" },
    { id: "phone", name: "Phone — NorthLink Mobile", amount: 42, day: 20, status: "scheduled" },
    { id: "insurance", name: "Home insurance", amount: 187, day: 25, status: "scheduled" },
    { id: "gym", name: "Gym", amount: 38, day: 8, status: "paid" },
    { id: "subs", name: "Subscriptions (all)", amount: 68, day: 1, status: "paid" }
  ];

  return {
    family: "Alex & Sam Marlowe, with Mia (9) and Leo (6)",
    city: "Maplewood", currency: "USD", dataDate: "18 Nov 2026",
    income: { alex: 3900, sam: 2500, cashback: 85, total: 6485 },
    spending: 5070, savings: 900, totalOut: 5970, remaining: 515,
    savingsRate: 13.9, budgetTotal: 6028, actualTotal: 5970,
    categories: CATS, transactions: TX,
    months: MONTHS, spendingTrend: SPENDING, incomeTrend: INCOME_M, savedTrend: SAVED_LEFT,
    avgSpending: 5043, october: OCT, goals: GOALS, bills: BILLS,
    upcomingAfter18th: 229,
    split503020: { needs: 4187, wants: 883, savings: 900, unallocated: 515 },
    essentialMonthly: 4187, creditCard: { balance: 1850, apr: 21.9, payment: 200 },
    weeklyGroceries: 180
  };
})();
