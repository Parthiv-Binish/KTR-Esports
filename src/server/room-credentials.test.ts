import { afterEach, describe, expect, it } from 'vitest'
import { decryptRoomCredential, encryptRoomCredential } from './room-credentials'

const previousKey = process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY

afterEach(() => {
  if (previousKey === undefined) delete process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY
  else process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY = previousKey
})

describe('room credential encryption', () => {
  it('encrypts and decrypts a room ID and password', () => {
    process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY = 'test-only-key-for-unit-tests'
    const roomId = encryptRoomCredential('12345678')
    const password = encryptRoomCredential('room-secret')
    expect(roomId).not.toContain('12345678')
    expect(password).not.toContain('room-secret')
    expect(decryptRoomCredential(roomId)).toBe('12345678')
    expect(decryptRoomCredential(password)).toBe('room-secret')
  })

  it('rejects tampered ciphertext', () => {
    process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY = 'test-only-key-for-unit-tests'
    const encrypted = encryptRoomCredential('private-room')
    const tampered = encrypted.slice(0, -2) + 'AA'
    expect(() => decryptRoomCredential(tampered)).toThrow()
  })

  it('does not fail for absent credentials', () => {
    expect(decryptRoomCredential(null)).toBeNull()
  })
})
