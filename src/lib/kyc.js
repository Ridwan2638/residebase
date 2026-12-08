import { api } from "./api";

// Monthly income (₦) -> backend IncomeRange bucket
export const incomeRange = (monthly) =>
  monthly < 100_000 ? "below_100k"
  : monthly < 500_000 ? "100k_500k"
  : monthly < 1_000_000 ? "500k_1m"
  : monthly < 5_000_000 ? "1m_5m"
  : "above_5m";

export const startKyc = (role) => api("/kyc", { method: "POST", body: { role } });
export const getKycStatus = async () => (await api("/kyc/status")).data ?? [];

export async function uploadDocument(role, type, file) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api("/media/upload", { method: "POST", body: form });
  return api("/kyc/documents", { method: "POST", body: { role, type, url: data.url, key: data.key } });
}
