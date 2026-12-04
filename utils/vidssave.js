// Credits
// Script Hsin Asistent By ONEPAY-ID
// Developer RyuZen
// YouTube media resolver via VidsSave. Use only for videos you own or are authorized to download.

import axios from 'axios'
import crypto from 'node:crypto'

const AES_KEYS = [
  '4c9b7d2e'.repeat(3) + '4c9b7d21',
  'rz18efAXUbdiaO7k'
]

const API_URL = 'https://api.vidssave.com/api/contentsite_api/media/parse'
const HEADERS = {
  'Content-Type': 'application/x-www-form-urlencoded',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Origin: 'https://vidssave.com',
  Referer: 'https://vidssave.com/',
  Accept: 'application/json, text/plain, */*'
}

export function decryptVidsSavePayload(cipherTextBase64) {
  const cipherBuffer = Buffer.from(String(cipherTextBase64).trim(), 'base64')
  for (const key of AES_KEYS) {
    try {
      const keyBuffer = Buffer.from(key, 'utf8')
      const ivBuffer = Buffer.from(key.slice(0, 16), 'utf8')
      const algorithm = keyBuffer.length === 32 ? 'aes-256-cbc' : 'aes-128-cbc'
      const decipher = crypto.createDecipheriv(algorithm, keyBuffer, ivBuffer)
      decipher.setAutoPadding(false)
      const decrypted = Buffer.concat([decipher.update(cipherBuffer), decipher.final()])
      const text = decrypted.toString('utf8').replace(/\0+$/, '').replace(/[\x01-\x10]+$/, '')
      return JSON.parse(text)
    } catch {}
  }
  throw new Error('Gagal mendekripsi payload VidsSave.')
}

function validateYouTubeUrl(value) {
  let parsed
  try { parsed = new URL(value) } catch { throw new TypeError('URL YouTube tidak valid.') }
  const hosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be'])
  if (parsed.protocol !== 'https:' || !hosts.has(parsed.hostname.toLowerCase())) {
    throw new TypeError('URL video bukan URL YouTube yang valid.')
  }
  return parsed.href
}

export async function scrapeYouTube(mediaUrl) {
  try {
    if (typeof mediaUrl !== 'string' || !mediaUrl.trim()) throw new TypeError('URL YouTube wajib diisi.')
    const url = validateYouTubeUrl(mediaUrl.trim())
    const payload = new URLSearchParams({
      hostname: 'vidssave.com',
      auth: '4c9b7d21',
      domain: 'api-ak.vidssave.com',
      origin: 'cache',
      link: url
    }).toString()
    const response = await axios.post(API_URL, payload, {
      headers: HEADERS,
      timeout: 25000,
      maxRedirects: 5,
      responseType: 'json'
    })
    const data = response.data
    if (!data || data.status !== 1) {
      return { status: false, message: data?.error_msg || data?.msg || 'VidsSave gagal memproses video.', resources: [] }
    }
    let parsed = data.data
    if (typeof parsed === 'string') parsed = decryptVidsSavePayload(parsed)
    if (!parsed || typeof parsed !== 'object') throw new Error('Data video dari VidsSave tidak valid.')
    const resources = Array.isArray(parsed.resources) ? parsed.resources.map(item => ({
      resource_id: item.resource_id,
      quality: item.quality,
      format: String(item.format || '').toLowerCase(),
      type: String(item.type || '').toLowerCase(),
      size: Number(item.size) || 0,
      download_url: item.download_url,
      direct_download_url: item.direct_download_url || undefined,
      has_audio: item.has_audio ?? (String(item.type).toLowerCase() === 'video' ? true : undefined)
    })) : []
    return {
      status: true,
      id: parsed.id,
      title: parsed.title,
      thumbnail: parsed.thumbnail,
      duration: Number(parsed.duration) || 0,
      resources
    }
  } catch (error) {
    return { status: false, message: error.response?.data?.message || error.message || 'Gagal mengambil data video.', resources: [] }
  }
}

export async function downloadYouTubeMp4(result, { maxBytes = 64 * 1024 * 1024 } = {}) {
  if (!result?.status || !Array.isArray(result.resources)) throw new Error(result?.message || 'Data video tidak tersedia.')
  const rank = quality => {
    const n = Number.parseInt(String(quality || '').match(/\d+/)?.[0] || '0', 10)
    // Prefer a WhatsApp-friendly resolution, then fall back to the best available.
    return ({ 480: 0, 360: 1, 720: 2, 240: 3, 1080: 4 }[n] ?? 10 + Math.abs(720 - n) / 100)
  }
  const candidates = result.resources
    .filter(r => r.type === 'video' && r.format === 'mp4' && r.has_audio !== false && (r.direct_download_url || r.download_url))
    .sort((a, b) => rank(a.quality) - rank(b.quality))
  if (!candidates.length) throw new Error('Resource MP4 dengan audio tidak ditemukan.')

  let lastError
  for (const resource of candidates) {
    try {
      const target = new URL(resource.direct_download_url || resource.download_url)
      if (target.protocol !== 'https:') throw new Error('URL unduhan tidak aman.')
      if (resource.size > maxBytes) continue
      const response = await axios.get(target.href, {
        responseType: 'arraybuffer',
        timeout: 120000,
        maxRedirects: 5,
        maxContentLength: maxBytes,
        maxBodyLength: maxBytes,
        headers: { 'User-Agent': HEADERS['User-Agent'] }
      })
      const buffer = Buffer.from(response.data)
      if (!buffer.length) throw new Error('File video kosong.')
      if (buffer.length > maxBytes) throw new Error('Ukuran video melebihi batas pengiriman WhatsApp (64 MB).')
      const signature = buffer.subarray(4, 8).toString('ascii')
      if (signature !== 'ftyp') throw new Error('File yang diterima bukan MP4 yang valid.')
      return { buffer, quality: resource.quality || 'unknown', size: buffer.length }
    } catch (error) {
      lastError = error
      if (/melebihi batas/.test(error.message)) throw error
    }
  }
  throw lastError || new Error('Semua resource MP4 gagal diunduh atau melebihi batas ukuran.')
}

export default { scrapeYouTube, downloadYouTubeMp4, decryptVidsSavePayload }
