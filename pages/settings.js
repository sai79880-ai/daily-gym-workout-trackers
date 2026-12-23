import { useEffect, useState } from 'react'

export default function Settings() {
  const [form, setForm] = useState({
    goal: 'Build strength',
    days_per_week: 3,
    equipment: 'Full gym',
    dietary_preference: 'Balanced',
    daily_calorie_target: 2200,
    daily_protein_target: 140,
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/profile').then((r) => r.json()).then((data) => {
      if (data.profile) setForm({ ...form, ...data.profile })
    }).catch(() => {})
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Settings saved.' : (data.error || 'Could not save settings'))
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {[
          ['goal', 'Goal'],
          ['equipment', 'Equipment'],
          ['dietary_preference', 'Dietary preference'],
          ['days_per_week', 'Days per week'],
          ['daily_calorie_target', 'Daily calories'],
          ['daily_protein_target', 'Daily protein'],
        ].map(([key, label]) => (
          <label key={key} className="text-sm font-medium text-slate-700">{label}
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <button className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white" type="submit">Save settings</button>
      </form>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </main>
  )
}
