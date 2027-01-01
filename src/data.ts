import raw from "./pages.txt?raw";
export const society = "Mata Amar Kaur Charitable Society (Regd.)";
export const office = {
  address: "Dhanoa, Punjab, India",
  phone: "+91 98143 92265",
  email: "anshpreetoneplus@gmail.com",
  confirmed: false,
};
export const operators: { name: string; role: string; bio: string }[] = [
  {
    name: "Satnam Singh Dhanoa",
    role: "President & Head of the Society",
    bio: "Our duty is to stand beside government schools, keep determined students in classrooms, nurture lasting trees, and reach families in hardship across India with dignity.",
  },
  {
    name: "Office Bearer",
    role: "Vice President",
    bio: "We work hand in hand with local educators, volunteers, and donors so every community request across India is heard and acted upon without delay.",
  },
  {
    name: "Office Bearer",
    role: "General Secretary",
    bio: "Clear records, transparent governance, and timely communication ensure that every school, student, and family receives dependable support.",
  },
  {
    name: "Operations Lead",
    role: "General Manager",
    bio: "From classroom desks and student kits to sapling care and family ration drives, our focus is disciplined execution on the ground.",
  },
  {
    name: "Finance Officer",
    role: "Treasurer & Cashier",
    bio: "Every rupee contributed is recorded with care, verified against bank statements, and dedicated strictly to our charitable objectives.",
  },
  {
    name: "Field Lead",
    role: "Joint Secretary & Programme Coordinator",
    bio: "We coordinate directly with schools, families, and volunteers so help arrives quietly, respectfully, and right when it is needed most.",
  },
];
export const pages: Record<
  string,
  {
    label: string;
    group: string;
    title: string;
    intro: string;
    items: string[][];
  }
> = {};
let group = "";
for (const line of raw.trim().split(/\r?\n/)) {
  if (!line.includes("|")) {
    group = line;
    continue;
  }
  const [id, label, title, intro, ...items] = line.split("|");
  pages[id] = {
    label,
    title,
    group,
    intro,
    items: items.map((item) => item.split("~")),
  };
}
export const directory: Record<string, string[]> = {
  "The trust": [
    "about",
    "trust",
    "operators",
    "board",
    "members",
    "branches",
    "overseas",
  ],
  Programmes: [
    "schools",
    "students",
    "trees",
    "relief",
    "objectives",
    "mission",
    "plans",
  ],
  Updates: ["news", "blog", "gallery", "camps", "photos", "archive"],
  "Get involved": [
    "involved",
    "partners",
    "equipment",
    "supporters",
    "visit",
    "contact",
  ],
};
export const menu: Record<string, string[]> = {
  "Our work": ["work", "schools", "students", "trees", "relief"],
  About: ["about", "trust", "board", "branches", "operators", "involved"],
  Updates: ["news", "blog", "gallery"],
};
export const labels: Record<string, string> = {
  operators: "Contact the team",
  blog: "Blog",
  visit: "Plan a visit",
  home: "Home",
  privacy: "Privacy policy",
  terms: "Terms and conditions",
  "transfer-help": "Transfer help",
  cookies: "Cookie policy",
  giving: "Donate",
};
export const label = (id: string) =>
  labels[id] || pages[id]?.label || "Page not found";
export const offline = __OFFLINE__;
export const href = (id: string) =>
  offline
    ? "#/" + id
    : "/" + (id === "home" ? "" : id.includes("/") ? id : id + "/");
export const path = () =>
  (offline ? location.hash.slice(2) : location.pathname.slice(1)).replace(
    /\/$/,
    "",
  ) || "home";
