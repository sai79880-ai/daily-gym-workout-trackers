import { useEffect, useState } from 'react'

export default function Activity() {
  const [workouts, setWorkouts] = useState([])
  const [meals, setMeals] = useState([])

  useEffect(() => {
    Promise.all([
      fetch('/api/workouts').then((r) => r.json()),
      fetch('/api/meals').then((r) => r.json()),
    ]).then(([w, m]) => {
      setWorkouts(Array.isArray(w.workouts) ? w.workouts : [])
      setMeals(Array.isArray(m.meals) ? m.meals : [])
    }).catch(() => {})
  }, [])

  const rows = [
    ...workouts.map((row) => ({ id: `w-${row.id}`, label: row.name, when: String(row.date).slice(0, 10), kind: 'Workout' })),
    ...meals.map((row) => ({ id: `m-${row.id}`, label: row.name, when: String(row.date).slice(0, 10), kind: 'Meal' })),
  ]

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Activity</h1>
      <ul className="space-y-3">
        {rows.length === 0 ? <li className="text-sm text-slate-500">Nothing logged yet.</li> : null}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
            <span className="font-medium text-slate-800">{row.label}</span>
            <span className="text-sm text-slate-500">{row.kind} · {row.when}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
