const fs = require("fs");
const path = require("path");
const Module = require("module");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function candidate(absolute) {
  return [
    absolute,
    `${absolute}.ts`,
    `${absolute}.tsx`,
    path.join(absolute, "index.ts"),
  ].find((file) => fs.existsSync(file));
}

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, parent, isMain, options) {
  if (typeof request === "string" && request.startsWith("@/")) {
    const found = candidate(path.join(root, request.slice(2)));
    if (found) return found;
  }
  if (
    typeof request === "string" &&
    request.startsWith(".") &&
    parent?.filename
  ) {
    const found = candidate(
      path.resolve(path.dirname(parent.filename), request),
    );
    if (found) return found;
  }
  return originalResolve.call(this, request, parent, isMain, options);
};

function compileTypeScript(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  module._compile(output, filename);
}

Module._extensions[".ts"] = compileTypeScript;
Module._extensions[".tsx"] = compileTypeScript;

const {
  createInitialData,
  isBuiltInStarter,
  withoutBuiltInStarter,
} = require("../src/constants/initialBudget.ts");
const { getMonthSummary } = require("../src/utils/calculations.ts");
const { formatINR, formatPercent } = require("../src/utils/currency.ts");
const { addMonthsClamped, toISODate } = require("../src/utils/date.ts");
const { addExpense } = require("../src/services/expenseService.ts");
const {
  addCategory,
  deleteCategory,
  saveMonthOverride,
  setTotalMonthlyBudget,
} = require("../src/services/budgetService.ts");
const {
  addRecurring,
  generateDueExpenses,
} = require("../src/services/recurringExpenseService.ts");
const { sanitizeAppData } = require("../src/utils/sanitize.ts");

const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

const december = new Date(2026, 11, 1);
let data = createInitialData(december);
check(data.settings.totalMonthlyBudget === 0, "total starts at zero");
check(
  data.categories.length === 0 &&
    data.transactions.length === 0 &&
    data.recurringExpenses.length === 0,
  "starts with no categories or expenses",
);
check(
  getMonthSummary(data, "2026-12").totalBudget === 0 &&
    getMonthSummary(data, "2026-12").allocated === 0,
  "empty month",
);

data = setTotalMonthlyBudget(data, 100000);
for (const category of [
  ["Rent", 23000],
  ["Home", 5000],
  ["LIC", 2858],
  ["Health Insurance", 2083],
  ["Mutual Fund", 35000],
  ["For Me", 20000],
]) {
  data = addCategory(data, {
    name: category[0],
    monthlyBudget: category[1],
    icon: "home-city-outline",
    color: "#3E6B54",
  });
}

function categoryId(name) {
  const category = data.categories.find((item) => item.name === name);
  if (!category) throw new Error(`Missing ${name}`);
  return category.id;
}

data = addExpense(data, {
  name: "Market",
  amount: 1_000,
  categoryId: categoryId("For Me"),
  date: "2026-12-01",
  notes: "",
});
data = addExpense(data, {
  name: "Burgers",
  amount: 60,
  categoryId: categoryId("For Me"),
  date: "2026-12-01",
  notes: "",
});

const summary = getMonthSummary(data, "2026-12");
const forMe = summary.categories.find(
  (item) => item.category.name === "For Me",
);

check(summary.totalBudget === 100000, "total budget");
check(summary.allocated === 87941, `allocated ${summary.allocated}`);
check(summary.unallocated === 12059, `unallocated ${summary.unallocated}`);
check(summary.totalSpent === 1060, `spent ${summary.totalSpent}`);
check(summary.remaining === 98940, `remaining ${summary.remaining}`);
check(
  forMe && forMe.spent === 1060 && forMe.remaining === 18940,
  "For Me balance",
);
check(
  forMe && formatPercent(forMe.percent) === "5.3%",
  `percent ${forMe && formatPercent(forMe.percent)}`,
);
check(formatINR(100000) === "₹1,00,000", `currency ${formatINR(100000)}`);
check(formatINR(87941) === "₹87,941", "allocated format");
check(formatINR(12059) === "₹12,059", "unallocated format");
check(formatINR(2858) === "₹2,858", "lic format");
check(formatINR(60) === "₹60", "small amount format");
check(formatINR(-500) === "-₹500", "negative format");

const januaryExpense = addExpense(data, {
  name: "January rent extra",
  amount: 500,
  categoryId: categoryId("Home"),
  date: "2027-01-15",
  notes: "",
});
check(
  getMonthSummary(januaryExpense, "2026-12").totalSpent === 1060,
  "December stays unchanged",
);
check(
  getMonthSummary(januaryExpense, "2027-01").totalSpent === 500,
  "January has its own total",
);

let threw = false;
try {
  addExpense(data, {
    name: "Bad",
    amount: -20,
    categoryId: categoryId("Home"),
    date: "2026-12-02",
    notes: "",
  });
} catch {
  threw = true;
}
check(threw, "negative amount rejected");

let recurringData = data;
for (const template of [
  ["Rent", 23000, "Rent"],
  ["LIC", 2858, "LIC"],
  ["Health Insurance", 2083, "Health Insurance"],
]) {
  recurringData = addRecurring(recurringData, {
    name: template[0],
    amount: template[1],
    categoryId: categoryId(template[2]),
    frequency: "monthly",
    startDate: "2026-12-01",
    active: true,
    notes: "",
  });
}
const firstGenerate = generateDueExpenses(recurringData, december);
const secondGenerate = generateDueExpenses(firstGenerate.data, december);
check(firstGenerate.created === 3, `generated ${firstGenerate.created}`);
check(secondGenerate.created === 0, "duplicate periods skipped");
check(
  getMonthSummary(firstGenerate.data, "2026-12").totalSpent === 29001,
  "generated spend included once",
);

const weekly = addRecurring(data, {
  name: "Coffee",
  amount: 100,
  categoryId: categoryId("For Me"),
  frequency: "weekly",
  startDate: "2026-11-03",
  active: true,
  notes: "",
});
const weeklyOnce = generateDueExpenses(weekly, december);
const weeklyTwice = generateDueExpenses(weeklyOnce.data, december);
check(
  weeklyOnce.created > 0 && weeklyTwice.created === 0,
  "weekly periods are not duplicated",
);

const custom = saveMonthOverride(data, {
  monthKey: "2026-12",
  totalBudget: 90000,
  categoryBudgets: Object.fromEntries(
    data.categories.map((category) => [category.id, category.monthlyBudget]),
  ),
});
check(
  getMonthSummary(custom, "2026-12").totalBudget === 90000,
  "custom month budget",
);
check(
  getMonthSummary(custom, "2027-01").totalBudget === 100000,
  "other months keep the default",
);

const rentId = categoryId("Rent");
const moved = deleteCategory(recurringData, rentId, {
  type: "move",
  targetCategoryId: categoryId("Home"),
});
check(
  !moved.categories.some((category) => category.id === rentId),
  "category removed",
);
check(
  moved.recurringExpenses.every((item) => item.categoryId !== rentId),
  "recurring templates moved",
);

const dirty = sanitizeAppData({
  categories: data.categories,
  transactions: [
    {
      id: "bad",
      name: "Bad",
      amount: -5,
      categoryId: categoryId("Home"),
      date: "2026-12-01",
      notes: "",
    },
  ],
  settings: { theme: "dark", totalMonthlyBudget: 0 },
  updatedAt: "2026-12-01T00:00:00.000Z",
});
check(
  dirty && dirty.transactions.length === 0 && dirty.settings.theme === "dark",
  "invalid transactions dropped",
);

const starter = {
  ...createInitialData(december),
  categories: [
    {
      id: "cat_rent",
      name: "Rent",
      monthlyBudget: 23000,
      icon: "home-city-outline",
      color: "#3E6B54",
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
  ],
  settings: { theme: "dark", totalMonthlyBudget: 100000 },
};
const cleared = withoutBuiltInStarter(starter, december);
check(isBuiltInStarter(starter), "recognizes the old starter budget");
check(
  cleared.categories.length === 0 &&
    cleared.transactions.length === 0 &&
    cleared.settings.totalMonthlyBudget === 0 &&
    cleared.settings.theme === "dark",
  "old starter budget resets to zero",
);
check(!isBuiltInStarter(data), "a person's own categories stay in place");

const february = addMonthsClamped(new Date(2026, 0, 31), 1);
check(
  toISODate(february) === "2026-02-28",
  `month clamp ${toISODate(february)}`,
);

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  "Budget calculations, recurring generation, and currency formatting passed.",
);
