import { useEffect, useState } from 'react'

export default function Workouts() {
  const [workouts, setWorkouts] = useState([])
  const [name, setName] = useState('')
  const [exercise, setExercise] = useState('')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('8')
  const [minutes, setMinutes] = useState('30')
  const [message, setMessage] = useState('')

  async function load() {
    const res = await fetch('/api/workouts')
    const data = await res.json()
    setWorkouts(Array.isArray(data.workouts) ? data.workouts : [])
  }

  useEffect(() => { load().catch(() => setMessage('Could not load workouts.')) }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setMessage('')
    const res = await fetch('/api/workouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, exercise, sets: Number(sets), reps: Number(reps), minutes: Number(minutes) }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not save workout')
      return
    }
    setName('')
    setExercise('')
    await load()
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Workouts</h1>
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Workout name
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="text-sm font-medium text-slate-700">Exercise
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={exercise} onChange={(e) => setExercise(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Sets
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={sets} onChange={(e) => setSets(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Reps
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={reps} onChange={(e) => setReps(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Minutes
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </label>
        <div className="flex items-end">
          <button className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white" type="submit">Save workout</button>
        </div>
      </form>
      {message ? <p className="text-sm text-rose-700">{message}</p> : null}
      <ul className="space-y-3">
        {workouts.map((row) => (
          <li key={row.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-medium text-slate-900">{row.name}</p>
            <p className="text-sm text-slate-500">{String(row.date).slice(0, 10)}</p>
            <ul className="mt-2 text-sm text-slate-600">
              {(row.exercises || []).map((ex) => (
                <li key={ex.id}>{ex.name} · {ex.sets} × {ex.reps} · {ex.duration} min</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  )
}
