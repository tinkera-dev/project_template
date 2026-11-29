import { create } from 'zustand'
import { z } from 'zod'

export const counterSchema = z.object({
  count: z.number().int().min(0),
})

export type CounterState = z.infer<typeof counterSchema> & {
  increment: () => void
  reset: () => void
}

export const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  reset: () => set({ count: 0 }),
}))
