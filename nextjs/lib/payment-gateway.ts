export type Card = { number: string; expiry: string; cvc: string };

export type Charge = { status: "paid" } | { status: "declined" | "refused"; message: string };

const DECLINED_CARD = "4000000000000002";

export async function charge(payment: { card: Card; amount: number }): Promise<Charge> {
  const number = payment.card.number.replace(/\s/g, "");
  if (!passesLuhn(number) || hasExpired(payment.card.expiry) || !/^\d{3,4}$/.test(payment.card.cvc)) {
    return { status: "refused", message: "Check your card details." };
  }
  if (number === DECLINED_CARD) return { status: "declined", message: "Your card was declined." };
  return { status: "paid" };
}

function passesLuhn(number: string) {
  if (!/^\d{12,19}$/.test(number)) return false;
  const sum = [...number].reverse().reduce((total, char, index) => {
    const digit = Number(char) * (index % 2 === 1 ? 2 : 1);
    return total + (digit > 9 ? digit - 9 : digit);
  }, 0);
  return sum % 10 === 0;
}

function hasExpired(expiry: string, now = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) return true;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return true;
  return year * 12 + month < now.getUTCFullYear() * 12 + now.getUTCMonth() + 1;
}
