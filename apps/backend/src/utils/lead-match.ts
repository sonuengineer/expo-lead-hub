// Decides whether two captured forms look like the same contact (shared email or mobile).
type FormData = Record<string, unknown>;

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

function emailOf(d: FormData): string {
  return text(d.email ?? d.emailAddress ?? d.email_address).toLowerCase();
}

// A field can hold several numbers; compare the last 10 digits so "+91 98..." matches "98...".
function mobilesOf(d: FormData): string[] {
  return text(d.mobile_number ?? d.mobileNumber ?? d.mobile ?? d.phone)
    .split(/[,/;|]/)
    .map((n) => n.replace(/\D/g, ""))
    .filter((n) => n.length >= 8)
    .map((n) => n.slice(-10));
}

export function isSameContact(a: FormData, b: FormData): boolean {
  const email = emailOf(a);
  if (email && email === emailOf(b)) return true;
  const mobiles = mobilesOf(b);
  return mobilesOf(a).some((m) => mobiles.includes(m));
}
