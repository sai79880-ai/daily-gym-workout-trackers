import { useEffect, useState } from 'react'

export default function Diet() {
  const [meals, setMeals] = useState([])
  const [name, setName] = useState('')
  const [mealType, setMealType] = useState('lunch')
  const [calories, setCalories] = useState('500')
  const [protein, setProtein] = useState('30')
  const [carbs, setCarbs] = useState('40')
  const [fat, setFat] = useState('15')
  const [message, setMessage] = useState('')

  async function load() {
    const res = await fetch('/api/meals')
    const data = await res.json()
    setMeals(Array.isArray(data.meals) ? data.meals : [])
  }

  useEffect(() => { load().catch(() => setMessage('Could not load meals.')) }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setMessage('')
    const res = await fetch('/api/meals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        meal_type: mealType,
        calories: Number(calories),
        protein: Number(protein),
        carbohydrates: Number(carbs),
        fat: Number(fat),
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not save meal')
      return
    }
    setName('')
    await load()
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Diet</h1>
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Meal
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="text-sm font-medium text-slate-700">Type
          <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">Calories
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={calories} onChange={(e) => setCalories(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Protein (g)
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Carbs (g)
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">Fat (g)
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={fat} onChange={(e) => setFat(e.target.value)} />
        </label>
        <div className="flex items-end">
          <button className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white" type="submit">Save meal</button>
        </div>
      </form>
      {message ? <p className="text-sm text-rose-700">{message}</p> : null}
      <ul className="space-y-3">
        {meals.map((row) => (
          <li key={row.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-medium text-slate-900">{row.name}</p>
            <p className="text-sm text-slate-500">{row.meal_type} · {String(row.date).slice(0, 10)} · {row.calories} kcal · {row.protein}g protein</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
