
export function shortenAddress(address, chars = 4) {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}
export function formatEth(value, decimals = 4) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "0";
  return parseFloat(num.toFixed(decimals)).toString();
}
export function formatDate(unixSeconds) {
  return new Date(unixSeconds * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function getCountdownParts(deadlineSeconds) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const totalSeconds = Math.max(0, deadlineSeconds - nowSeconds);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    expired: totalSeconds <= 0,
  };
}

export function getOddsPercent(sideTotal, otherTotal) {
  const side = Number(sideTotal);
  const other = Number(otherTotal);
  const sum = side + other;
  if (sum === 0) return 50;
  return Math.round((side / sum) * 100);
}
