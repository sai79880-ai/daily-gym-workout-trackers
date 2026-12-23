import { useEffect, useState } from 'react'

export default function Progress() {
  const [summary, setSummary] = useState(null)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/stats/summary').then((r) => r.json()),
      fetch('/api/profile').then((r) => r.json()),
    ]).then(([s, p]) => {
      setSummary(s)
      setProfile(p.profile || null)
    }).catch(() => {})
  }, [])

  const stats = [
    { label: 'Sessions this week', value: summary?.sessionsThisWeek ?? '—' },
    { label: 'Minutes trained', value: summary?.minutesThisWeek ?? '—' },
    { label: 'Calories today', value: summary?.caloriesToday ?? '—' },
    { label: 'Protein target', value: profile?.daily_protein_target ? `${profile.daily_protein_target}g` : '—' },
  ]

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Progress</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-orange-600">{s.value}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
