export const BRAND = {
  name: "Sarmad Original Products",
  shortName: "Sarmad Original",
  tagline: "Choose Health... Choose Sarmad!",
  heroLine: "Nature's Best in One Brand",
  subTagline: "Pure • Natural • Trusted",
} as const;

export const DELIVERY_FEE = 250;
export const FREE_DELIVERY_THRESHOLD = 3500;
export const ESTIMATED_DELIVERY = "2–4 working days";

export const PAKISTAN_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Hyderabad",
  "Sukkur",
  "Bahawalpur",
  "Sargodha",
  "Sahiwal",
  "Okara",
  "Sheikhupura",
  "Gujrat",
  "Jhelum",
  "Abbottabad",
  "Mardan",
  "Sadiqabad",
  "Rahim Yar Khan",
  "Dera Ghazi Khan",
  "Muzaffarabad",
  "Mirpur",
  "Gilgit",
  "Skardu",
] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "923001234567";
  return raw.replace(/[^\d]/g, "");
}

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

export function formatPkPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return phone;
}
