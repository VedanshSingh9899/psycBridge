'use client'

import { useEffect, useRef } from 'react'
import { proMono } from '@/lib/pro-fonts'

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
    <div className="flex items-center gap-2 sm:gap-2.5">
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
          className={`${proMono.className} h-12 w-10.5 sm:w-12 rounded-lg border bg-white text-center text-lg font-semibold text-[#0A2540] outline-none transition-all focus:border-[#0F5257] focus:ring-3 focus:ring-[#0F5257]/15 ${
            invalid ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#CBD5E1]'
          }`}
        />
      ))}
    </div>
  )
}
