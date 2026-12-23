import { useEffect, useState } from 'react'

export default function Plans() {
  const [workoutPlans, setWorkoutPlans] = useState([])
  const [dietPlans, setDietPlans] = useState([])
  const [message, setMessage] = useState('')

  async function load() {
    const res = await fetch('/api/plans')
    const data = await res.json()
    setWorkoutPlans(Array.isArray(data.workoutPlans) ? data.workoutPlans : [])
    setDietPlans(Array.isArray(data.dietPlans) ? data.dietPlans : [])
  }

  useEffect(() => { load().catch(() => setMessage('Could not load plans.')) }, [])

  async function generate() {
    setMessage('')
    const res = await fetch('/api/plans/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not generate plans')
      return
    }
    await load()
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Weekly plans</h1>
        <button onClick={generate} className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white" type="button">Generate this week</button>
      </div>
      {message ? <p className="text-sm text-rose-700">{message}</p> : null}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Workout plan</h2>
        {workoutPlans.length === 0 ? <p className="mt-3 text-sm text-slate-500">No workout plan yet. Generate one from your settings.</p> : null}
        {workoutPlans.map((plan) => (
          <ul key={plan.id} className="mt-3 space-y-2">
            {(plan.workout_days || []).map((day) => (
              <li key={`${plan.id}-${day.day}`} className="rounded-lg border border-slate-100 p-3 text-sm text-slate-700">
                Day {day.day}: {day.name} · {day.focus} · {day.equipment}
              </li>
            ))}
          </ul>
        ))}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Diet plan</h2>
        {dietPlans.length === 0 ? <p className="mt-3 text-sm text-slate-500">No diet plan yet.</p> : null}
        {dietPlans.map((plan) => (
          <ul key={plan.id} className="mt-3 space-y-2">
            {(plan.planned_meals || []).map((meal) => (
              <li key={`${plan.id}-${meal.meal}`} className="rounded-lg border border-slate-100 p-3 text-sm text-slate-700">
                {meal.meal}: {meal.preference} · {meal.calories} kcal · {meal.protein}g protein
              </li>
            ))}
          </ul>
        ))}
      </section>
    </main>
  )
}
