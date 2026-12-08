export const fullName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ") || "Tenant";
export const INCOME = { below_100k: "Below ₦100k", "100k_500k": "₦100k – ₦500k", "500k_1m": "₦500k – ₦1m", "1m_5m": "₦1m – ₦5m", above_5m: "Above ₦5m" };
