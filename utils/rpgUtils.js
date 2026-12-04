// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import store from './store.js'

export function resolveLidToPn(jid) {
  if (!jid || typeof jid !== 'string') return ''
  if (!jid.endsWith('@lid')) return jid
  try {
    return store.getPn(jid) || jid
  } catch {
    return jid
  }
}

export function normalizeNumber(jid) {
  if (!jid || typeof jid !== 'string') return ''
  const resolved = resolveLidToPn(jid)
  return String(resolved).split('@')[0].split(':')[0].replace(/[^0-9]/g, '')
}

export function normalizeJid(jid) {
  const number = normalizeNumber(jid)
  return number ? `${number}@s.whatsapp.net` : ''
}
