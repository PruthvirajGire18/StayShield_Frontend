export function formatINR(amount) {
  const value = Number(amount);
  return `₹${(Number.isFinite(value) ? value : 0).toLocaleString('en-IN')}`;
}
