import { HttpResponse } from 'msw'
import type { ApiError } from '@/types/api'

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validationError(fields: Record<string, string>) {
  const body: ApiError = {
    code: 'VALIDATION_ERROR',
    message: 'Revise os campos destacados.',
    fields,
  }
  return HttpResponse.json(body, { status: 400 })
}

export function conflict(message: string, fields: Record<string, string>) {
  const body: ApiError = { code: 'CONFLICT', message, fields }
  return HttpResponse.json(body, { status: 409 })
}
