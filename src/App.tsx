import { counterSchema, useCounterStore } from './store'

function App() {
  const { count, increment, reset } = useCounterStore()

  // zod schema validation example
  const parsed = counterSchema.safeParse({ count })
  const isValid = parsed.success

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-950 text-gray-100">
      <h1 className="text-4xl font-bold tracking-tight">
        Vite + React + TypeScript + Tailwind CSS 4
      </h1>
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={increment}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-500 active:scale-95"
          >
            count is {count}
          </button>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-600 px-4 py-2.5 font-medium text-gray-300 transition hover:bg-gray-800 active:scale-95"
          >
            reset
          </button>
        </div>
        <p className="text-sm text-gray-500">
          zustand state {isValid ? 'passes' : 'fails'} zod validation
        </p>
        <p className="text-gray-400">
          edit{' '}
          <code className="rounded bg-gray-800 px-1.5 py-0.5 font-mono text-sm">
            src/App.tsx
          </code>{' '}
          and save to test HMR
        </p>
      </div>
    </div>
  )
}

export default App
