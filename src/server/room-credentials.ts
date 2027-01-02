import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

function encryptionKey(): Buffer {
  const secret=process.env.ROOM_CREDENTIALS_ENCRYPTION_KEY
  if(!secret)throw new Error('Room credential encryption is not configured.')
  return createHash('sha256').update(secret,'utf8').digest()
}

export function encryptRoomCredential(value:string):string{
  const iv=randomBytes(12)
  const cipher=createCipheriv('aes-256-gcm',encryptionKey(),iv)
  const ciphertext=Buffer.concat([cipher.update(value,'utf8'),cipher.final()])
  const tag=cipher.getAuthTag()
  return `v1:${iv.toString('base64url')}:${tag.toString('base64url')}:${ciphertext.toString('base64url')}`
}

export function decryptRoomCredential(value:string|null):string|null{
  if(value===null)return null
  if(!value.startsWith('v1:'))return value
  const parts=value.split(':')
  if(parts.length!==4)throw new Error('Invalid encrypted room credential.')
  const decipher=createDecipheriv('aes-256-gcm',encryptionKey(),Buffer.from(parts[1],'base64url'))
  decipher.setAuthTag(Buffer.from(parts[2],'base64url'))
  return Buffer.concat([decipher.update(Buffer.from(parts[3],'base64url')),decipher.final()]).toString('utf8')
}
