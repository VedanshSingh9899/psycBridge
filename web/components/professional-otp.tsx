'use client'

import { useEffect, useRef } from 'react'

export const DEMO_OTP = ['1', '2', '3', '4', '5', '6']

export default function OtpBoxes({
  digits,
  setDigits,
  invalid = false,
}: {
  digits: string[]
  setDigits: (next: string[]) => void
  invalid?: boolean
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  function setAt(index: number, raw: string) {
    const clean = raw.replace(/\D/g, '')
    const next = [...digits]
    if (!clean) {
      next[index] = ''
      setDigits(next)
      return
    }
    if (clean.length === 1) {
      next[index] = clean
      setDigits(next)
      if (index < 5) refs.current[index + 1]?.focus()
      return
    }
    for (let k = 0; k < clean.length && index + k < 6; k++) next[index + k] = clean[k]
    setDigits(next)
    const last = Math.min(index + clean.length - 1, 5)
    refs.current[last]?.focus()
  }

  function onKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Backspace') return
    e.preventDefault()
    const next = [...digits]
    if (digits[index]) {
      next[index] = ''
      setDigits(next)
    } else if (index > 0) {
      next[index - 1] = ''
      setDigits(next)
      refs.current[index - 1]?.focus()
    }
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={d}
          onChange={(e) => setAt(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`OTP digit ${i + 1}`}
          className={`h-13 w-11 rounded-lg border bg-input/40 text-center text-lg font-semibold text-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/40 ${
            invalid ? 'border-destructive/70' : 'border-input'
          }`}
        />
      ))}
    </div>
  )
}
