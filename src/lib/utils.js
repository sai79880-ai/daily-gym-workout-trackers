/** Class-name helper (shadcn-compatible). */
export function cn(...inputs) {
  return inputs
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => typeof v === 'string' && v.trim())
    .join(' ')
}

export default cn
