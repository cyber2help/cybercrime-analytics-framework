export function riskTier(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 75) return 5
  if (score >= 60) return 4
  if (score >= 45) return 3
  if (score >= 30) return 2
  return 1
}

export function riskLabel(score: number): string {
  const t = riskTier(score)
  return (["Low", "Guarded", "Elevated", "High", "Critical"] as const)[t - 1]
}

export function riskColorVar(score: number): string {
  return `var(--risk-${riskTier(score)})`
}

// interpolate a hue for a 0..100 score for smooth map fills
export function riskFill(score: number): string {
  return `var(--risk-${riskTier(score)})`
}

export function formatINR(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(1)} K`
  return `₹${n.toFixed(0)}`
}

export function formatNum(n: number): string {
  return new Intl.NumberFormat("en-IN").format(n)
}

export function timeAgo(iso: string): string {
  const d = new Date(iso).getTime()
  if (Number.isNaN(d)) return ""
  const diff = Date.now() - d
  const h = Math.floor(diff / 3.6e6)
  if (h < 1) return "just now"
  if (h < 24) return `${h}h ago`
  const days = Math.floor(h / 24)
  return `${days}d ago`
}
