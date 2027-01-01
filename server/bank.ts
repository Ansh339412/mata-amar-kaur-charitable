export type Settings = {
  RELEASE_STAGE?: string;
  BANK_PUBLIC_JSON?: string;
  BANK_APPROVED?: string;
  REFERENCE_FORM?: string;
  RECEIPT_TEXT?: string;
  RECEIPTS_APPROVED?: string;
};
export const purposes = [
  "General welfare",
  "Government schools",
  "Student assistance",
  "Tree planting",
  "Family support",
];
const clean = (s: unknown, max = 120): s is string =>
  typeof s === "string" &&
  s.trim().length > 0 &&
  s.length <= max &&
  !/[\[\]<>\x00-\x1f]/.test(s);
export function bank(env: Settings) {
  if (env.BANK_APPROVED !== "yes") return null;
  try {
    const { holder, bank, number, ifsc, branch, instructions, contact } =
      JSON.parse(env.BANK_PUBLIC_JSON || "");
    if (
      ![holder, bank, branch].every((v) => clean(v)) ||
      !clean(instructions, 900) ||
      !clean(contact, 250) ||
      !clean(number) ||
      !/^\d{6,24}$/.test(number) ||
      !clean(ifsc) ||
      !/^([A-Z]{4})0[A-Z0-9]{6}$/.test(ifsc)
    )
      return null;
    return {
      holder,
      bank,
      number,
      ifsc,
      branch,
      instructions,
      contact,
      form: env.REFERENCE_FORM === "yes",
    };
  } catch {
    return null;
  }
}
export function wording(env: Settings) {
  return env.RECEIPTS_APPROVED === "yes" && clean(env.RECEIPT_TEXT, 900)
    ? env.RECEIPT_TEXT
    : null;
}
export const dateOK = (s: unknown): s is string =>
  typeof s === "string" &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s &&
  s <= new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export function paise(s: unknown) {
  if (typeof s !== "string" || !/^\d{1,8}(\.\d{1,2})?$/.test(s)) return 0;
  const [w, f = ""] = s.split(".");
  const a = Number(w) * 100 + Number(f.padEnd(2, "0"));
  return a <= 1e9 ? a : 0;
}
export function reference(s: unknown) {
  if (typeof s !== "string" || s.length > 65 || !/^[A-Za-z0-9 -]+$/.test(s))
    return "";
  const r = s.replace(/[ -]/g, "").toUpperCase();
  return /^[A-Z0-9]{6,40}$/.test(r) ? r : "";
}
export function claim(x: Record<string, unknown>) {
  if (
    Object.keys(x).some(
      (k) =>
        ![
          "reference",
          "amount",
          "sent",
          "purpose",
          "donor",
          "email",
          "consent",
        ].includes(k),
    )
  )
    return;
  const ref = reference(x.reference),
    a = paise(x.amount);
  if (
    !ref ||
    !a ||
    x.consent !== true ||
    !dateOK(x.sent) ||
    typeof x.purpose !== "string" ||
    !purposes.includes(x.purpose)
  )
    return;
  const n = x.donor || null,
    e = x.email || null;
  if (n !== null && (!clean(n, 90) || !/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(n)))
    return;
  if (e !== null && (!clean(e, 254) || !/^\S+@[^@\s]+\.\S+$/.test(e))) return;
  return [ref, a, x.sent, x.purpose, n, e];
}
