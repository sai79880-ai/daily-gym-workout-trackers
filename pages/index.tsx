import { useEffect, useState } from 'react'

type Workout = { id: string; name: string; date: string; exercises?: { name: string; sets: number; reps: number }[] }
type Meal = { id: string; name: string; meal_type: string; calories: number; protein: number }
type Summary = { sessionsThisWeek: number; minutesThisWeek: number; caloriesToday: number; proteinToday: number }

export default function Home() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [meals, setMeals] = useState<Meal[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/workouts').then((r) => r.json()),
      fetch('/api/meals').then((r) => r.json()),
      fetch('/api/stats/summary').then((r) => r.json()),
    ])
      .then(([w, m, s]) => {
        setWorkouts(Array.isArray(w.workouts) ? w.workouts : [])
        setMeals(Array.isArray(m.meals) ? m.meals : [])
        setSummary(s)
      })
      .catch(() => setError('Could not load today from the database.'))
  }, [])

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section className="rounded-2xl bg-gradient-to-br from-orange-600 to-rose-700 p-8 text-white shadow-lg">
        <p className="text-sm font-medium uppercase tracking-wide text-orange-100">Gym and diet companion</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Today’s training and meals</h1>
        <p className="mt-2 max-w-xl text-orange-50">Log workouts and food. Weekly plans and progress stay on your account.</p>
      </section>
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      <section className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Sessions this week</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary?.sessionsThisWeek ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Minutes trained</p>
          <p className="mt-1 text-2xl font-bold text-orange-600">{summary?.minutesThisWeek ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Calories today</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary?.caloriesToday ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Protein today</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary?.proteinToday ?? '—'}g</p>
        </div>
      </section>
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Workouts</h2>
            <a href="/workouts" className="text-sm font-medium text-orange-700">Log a workout</a>
          </div>
          <ul className="mt-4 space-y-3">
            {workouts.length === 0 ? <li className="text-sm text-slate-500">No workouts logged yet.</li> : null}
            {workouts.slice(0, 5).map((row) => (
              <li key={row.id} className="rounded-xl border border-slate-100 p-3">
                <p className="font-medium text-slate-900">{row.name}</p>
                <p className="text-sm text-slate-500">{String(row.date).slice(0, 10)} · {(row.exercises || []).map((e) => e.name).join(', ') || 'No exercises yet'}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Meals</h2>
            <a href="/diet" className="text-sm font-medium text-orange-700">Log a meal</a>
          </div>
          <ul className="mt-4 space-y-3">
            {meals.length === 0 ? <li className="text-sm text-slate-500">No meals logged yet.</li> : null}
            {meals.slice(0, 5).map((row) => (
              <li key={row.id} className="rounded-xl border border-slate-100 p-3">
                <p className="font-medium text-slate-900">{row.name}</p>
                <p className="text-sm text-slate-500">{row.meal_type} · {row.calories} kcal · {row.protein}g protein</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
