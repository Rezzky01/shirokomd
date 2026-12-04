// Credits
// Creator 1: RyuZen
// Creator 2: Zass CDN
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import { downloadMedia, getWaitMessage } from '../../utils/myfunction.js'

const UPLOAD_URL = 'https://cdn.zass.in/upload'
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024

const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker'
}

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/3gpp': '3gp',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'application/pdf': 'pdf',
  'application/zip': 'zip'
}

function getMediaInfo(message, type) {
  const media = message?.[type]
  if (!media) return null

  const mimetype = media.mimetype || 'application/octet-stream'
  const suppliedName = media.fileName || media.filename
  const extension = EXTENSIONS[mimetype] || mimetype.split('/')[1]?.split(';')[0] || 'bin'
  const fileName = suppliedName
    ? String(suppliedName).replace(/[\\/:*?"<>|]/g, '_').slice(0, 120)
    : `hsin-upload.${extension}`

  return { media, mimetype, fileName }
}

const handler = async (m, { conn, usedPrefix, command }) => {
  const quoted = m.quoted
  const targetMsg = quoted ? quoted.msg : m.msg
  const targetType = quoted ? quoted.type : m.type
  const mediaType = MEDIA_TYPES[targetType]
  const info = mediaType ? getMediaInfo(targetMsg, targetType) : null

  if (!mediaType || !info) {
    return m.reply(
      `*Tourl — Zass CDN*\n\n` +
      `Kirim atau reply gambar, video, audio, sticker, atau dokumen dengan command ${usedPrefix}${command}.\n\n` +
      `Contoh: reply sebuah file lalu ketik ${usedPrefix}${command}`
    )
  }

  const declaredSize = Number(info.media.fileLength || 0)
  if (declaredSize > MAX_FILE_SIZE) {
    throw new Error('Ukuran file melebihi batas Zass CDN (maksimal 2 GB).')
  }

  await m.reply(getWaitMessage())

  const buffer = await downloadMedia(targetMsg, mediaType)
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('File kosong atau gagal diunduh dari WhatsApp.')
  }
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error('Ukuran file melebihi batas Zass CDN (maksimal 2 GB).')
  }

  const form = new FormData()
  form.append('file', new Blob([buffer], { type: info.mimetype }), info.fileName)

  const response = await fetch(UPLOAD_URL, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(120000)
  })

  let result
  const raw = await response.text()
  try {
    result = JSON.parse(raw)
  } catch {
    throw new Error(`Zass CDN mengembalikan respons yang tidak valid (HTTP ${response.status}).`)
  }

  if (!response.ok || result?.success !== true || !result?.url) {
    throw new Error(result?.error || `Upload ke Zass CDN gagal (HTTP ${response.status}).`)
  }

  const size = Number(result.size || buffer.length)
  const formatSize = (bytes) => {
    if (!Number.isFinite(bytes) || bytes < 0) return '-'
    if (bytes < 1024) return `${bytes} B`
    const units = ['KB', 'MB', 'GB']
    let value = bytes / 1024
    let unit = 0
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024
      unit++
    }
    return `${value.toFixed(2)} ${units[unit]}`
  }

  return conn.sendMessage(
    m.chat,
    {
      text:
        `*Upload berhasil ke Zass CDN*\n\n` +
        `📄 Nama file: ${result.fileName || info.fileName}\n` +
        `📦 Ukuran: ${formatSize(size)}\n` +
        `🔗 URL: ${result.url}`
    },
    { quoted: m }
  )
}

handler.help = ['tourl']
handler.tags = ['tools']
handler.command = ['tourl', 'toupload']

export default handler
