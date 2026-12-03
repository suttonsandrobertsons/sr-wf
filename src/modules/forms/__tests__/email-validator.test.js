import { describe, expect, it } from 'vitest'
import { fieldValidators, fieldRules } from '../config.js'

describe('email validator', () => {
  it('accepts normal addresses (incl. internal dots and subdomains)', () => {
    expect(fieldValidators.email('jo@example.com')).toBe(true)
    expect(fieldValidators.email('first.last@example.co.uk')).toBe(true)
    expect(fieldValidators.email('jo@mail.sub.example.com')).toBe(true)
    expect(fieldValidators.email('jo@a.mail-2.example_test.co.uk')).toBe(true)
    expect(fieldValidators.email('first.last+tag@mail.example.co.uk')).toBe(true)
    expect(fieldValidators.email('jo@example.рф')).toBe(true)
    expect(fieldValidators.email('jo@example.cafe\u0301')).toBe(true)
    expect(fieldValidators.email('jo@example.comx')).toBe(true)
    expect(fieldValidators.email('jo@example.' + 'a'.repeat(22))).toBe(true)
    expect(fieldValidators.email('  jo@example.com  ')).toBe(true) // trimmed before test
  })

  // Zoho's email field rejects a trailing dot, so the form must too.
  it('rejects a trailing dot (Zoho would reject it)', () => {
    expect(fieldValidators.email('jo@example.com.')).toBe(false)
  })

  it.each(['com,', 'com!', 'com1', 'c', 'a'.repeat(23)])(
    'rejects an invalid final domain label (%s)',
    (suffix) => {
      expect(fieldValidators.email('jo@example.' + suffix)).toBe(false)
    },
  )

  it.each(['test@test!.com', 'test@mail.bad,label.com', 'test@-mail.example.com', 'test@mail_.example.com'])(
    'rejects an invalid domain label before the suffix (%s)',
    (email) => {
      expect(fieldValidators.email(email)).toBe(false)
    },
  )

  it('rejects consecutive dots, leading domain dot, and missing TLD', () => {
    expect(fieldValidators.email('jo@example..com')).toBe(false)
    expect(fieldValidators.email('jo@.example.com')).toBe(false)
    expect(fieldValidators.email('jo@localhost')).toBe(false)
    expect(fieldValidators.email('jo@@example.com')).toBe(false)
    expect(fieldValidators.email('jo@example.')).toBe(false)
    expect(fieldValidators.email('<script>@example.com')).toBe(false)
  })

  it.each(['!test@example.com', 'test,test@example.com', 'test:test@example.com', 'test(test)@example.com', 'test\\name@example.com'])(
    'rejects a local part Zoho does not accept (%s)',
    (email) => {
      expect(fieldValidators.email(email)).toBe(false)
    },
  )

  it.each(['+test@example.com', '-test@example.com', '_test@example.com', "o'neill+tag@example.com", 'josé@example.com'])(
    'accepts a local part Zoho allows (%s)',
    (email) => {
      expect(fieldValidators.email(email)).toBe(true)
    },
  )

  it('rejects a domain longer than Zoho’s format limit', () => {
    expect(fieldValidators.email('test@' + 'a'.repeat(253) + '.com')).toBe(false)
  })

  it('caps email length at 100 to match Zoho', () => {
    expect(fieldRules.email.maxlength).toBe(100)
  })
})
