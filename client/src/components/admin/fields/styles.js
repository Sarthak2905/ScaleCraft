// Shared input styling for admin form fields
export const inputCls = (hasError) =>
  `w-full bg-slate-800/70 border rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition ${
    hasError ? 'border-red-500/70 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
  }`
