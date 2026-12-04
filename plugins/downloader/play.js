// Credits
// Script Hsin Asistent By ONEPAY-ID
// Developer RyuZen
// YouTube search + MP3 conversion with FFmpeg.
// Only process media the user owns or is authorized to download.

import yts from 'yt-search'
import { ButtonV2 } from '@shirokocode/shiroko-baileys'
import { getWaitMessage } from '../../utils/myfunction.js'
import { scrapeYouTube, downloadYouTubeMp4 } from '../../utils/vidssave.js'
import { convertVideoToMp3 } from '../../utils/audio.js'

const searchCache = new Map()
const CACHE_TTL = 10 * 60 * 1000
const MAX_RESULTS = 20
const MAX_DURATION = 20 * 60

const cleanName = value => String(value || 'youtube-audio')
  .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, 90) || 'youtube-audio'

const truncate = (value, max = 70) => {
  const text = String(value || '')
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

const cacheKey = m => `${m.chat}:${m.sender}`

function pruneCache() {
  const now = Date.now()
  for (const [key, value] of searchCache) {
    if (now - value.createdAt > CACHE_TTL) searchCache.delete(key)
  }
}

function formatDuration(seconds) {
  const n = Math.max(0, Number(seconds) || 0)
  const h = Math.floor(n / 3600)
  const m = Math.floor((n % 3600) / 60)
  const s = Math.floor(n % 60)
  const pad = value => String(value).padStart(2, '0')
  return h ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

async function getThumbnail(url) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || !/(^|\.)ytimg\.com$/i.test(parsed.hostname)) return null
    const response = await fetch(parsed.href, { signal: AbortSignal.timeout(10000) })
    if (!response.ok) return null
    const type = response.headers.get('content-type') || ''
    if (!type.startsWith('image/')) return null
    const data = Buffer.from(await response.arrayBuffer())
    return data.length && data.length <= 4 * 1024 * 1024 ? data : null
  } catch {
    return null
  }
}

function buildSections(videos, prefix) {
  const sections = []
  for (let i = 0; i < videos.length && sections.length < 10; i += 10) {
    const rows = videos.slice(i, i + 10).map((video, index) => ({
      header: `YouTube · Hasil ${i + index + 1}`,
      title: truncate(video.title, 70),
      description: truncate(`${video.author?.name || 'Unknown'} · ${video.timestamp || formatDuration(video.seconds)}`, 72),
      id: `${prefix}playpick ${video.videoId}`
    }))
    sections.push({ title: i === 0 ? 'Hasil pencarian' : `Hasil ${i + 1}–${i + rows.length}`, rows })
  }
  return sections
}

async function sendSearchResults(m, conn, videos, prefix, query) {
  const first = videos[0]
  const body = [
    '*YouTube Player*',
    `Pencarian: ${query}`,
    `Ditemukan: ${videos.length} video`,
    '',
    `*${first.title}*`,
    `Channel: ${first.author?.name || 'Unknown'}`,
    `Durasi: ${first.timestamp || formatDuration(first.seconds)}`,
    '',
    'Audio MP3 dari hasil pertama sedang diproses.',
    'Pilih hasil lain melalui tombol jika diperlukan.'
  ].join('\n')

  const button = new ButtonV2(conn)
    .setTitle('♫ YouTube Player')
    .setSubtitle('Hsin Asistent')
    .setBody(body)
    .setFooter('Pilih video dari daftar hasil pencarian')

  const thumbnail = await getThumbnail(first.thumbnail)
  if (thumbnail) button.setThumbnail(thumbnail)

  button.addRawButton({
    buttonId: 'play-results',
    buttonText: { displayText: '☰ Pilih hasil' },
    type: 1,
    nativeFlowInfo: {
      name: 'single_select',
      paramsJson: JSON.stringify({
        title: 'Hasil pencarian YouTube',
        sections: buildSections(videos, prefix)
      })
    }
  })

  return button.send(m.chat, { quoted: m })
}

async function sendMp3(m, conn, video) {
  if (!video?.url) throw new Error('URL video tidak tersedia.')
  if (Number(video.seconds) > MAX_DURATION) {
    throw new Error('Durasi video maksimal 20 menit.')
  }

  const parsed = await scrapeYouTube(video.url)
  if (!parsed.status) throw new Error(parsed.message || 'Gagal mengambil media video.')

  const { buffer: mp4Buffer } = await downloadYouTubeMp4(parsed, {
    maxBytes: 64 * 1024 * 1024
  })
  const mp3Buffer = await convertVideoToMp3(mp4Buffer, {
    bitrate: '128k',
    maxOutputBytes: 24 * 1024 * 1024
  })

  await conn.sendMessage(m.chat, {
    audio: mp3Buffer,
    mimetype: 'audio/mpeg',
    fileName: `${cleanName(video.title)}.mp3`,
    ptt: false
  }, { quoted: m })
}

const handler = async (m, { conn, text, args, usedPrefix, command }) => {
  pruneCache()

  // A selection from the ButtonV2 list arrives as .playpick <videoId>.
  if (command === 'playpick') {
    const videoId = String(args?.[0] || '').trim()
    const cached = searchCache.get(cacheKey(m))
    const video = cached?.videos.find(item => item.videoId === videoId)
    if (!video) return m.reply('Hasil pencarian sudah kedaluwarsa. Jalankan .play lagi.')

    await m.reply(getWaitMessage())
    try {
      await sendMp3(m, conn, video)
    } catch (error) {
      await m.reply(`Gagal mengirim MP3: ${error.message || 'Kesalahan tidak diketahui.'}`)
    }
    return
  }

  const query = String(text || '').trim()
  if (!query) {
    return m.reply(`*YouTube Player*\n\nContoh: ${usedPrefix}${command} Treat You Better`)
  }

  await m.reply(getWaitMessage())

  try {
    const result = await yts(query)
    const videos = (result?.videos || [])
      .filter(video => video?.videoId && video?.url && Number(video.seconds) > 0)
      .slice(0, MAX_RESULTS)

    if (!videos.length) throw new Error('Video tidak ditemukan. Coba kata kunci lain.')

    searchCache.set(cacheKey(m), { createdAt: Date.now(), videos })
    await sendSearchResults(m, conn, videos, usedPrefix, query)

    // Automatically send the MP3 from the first search result.
    await sendMp3(m, conn, videos[0])
  } catch (error) {
    await m.reply(`*YouTube Player*\n\n${error.message || 'Terjadi kesalahan saat memproses audio.'}`)
  }
}

handler.help = ['play <judul lagu>']
handler.tags = ['downloader']
handler.command = ['play', 'playpick']

export default handler
