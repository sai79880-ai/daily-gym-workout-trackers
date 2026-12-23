export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="text-lg font-bold text-brand">Gym and diet</a>
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
          <a href="/" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Today</a>
          <a href="/workouts" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Workouts</a>
          <a href="/diet" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Diet</a>
          <a href="/plans" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Plans</a>
          <a href="/activity" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Activity</a>
          <a href="/progress" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Progress</a>
          <a href="/settings" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Settings</a>
          <a href="/login" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-brand">Sign in</a>
        </nav>
      </div>
    </header>
  )
}
