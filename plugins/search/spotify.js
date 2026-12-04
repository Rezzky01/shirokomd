// Credits
// Script Hsin Asistent By ONEPAY-ID
// Developer RyuZen
// Website panel https://onepay.web.id

import { deliverTrack, kyzzzRequest, unwrap } from '../../utils/kyzzz.js'
import { getWaitMessage } from '../../utils/myfunction.js'

// "spotify <judul>" searches Spotify and sends the top hit: cover + track details, then the audio.
const handler = async (m, { conn, text, usedPrefix, command }) => {
  const query = String(text || '').trim()

  // 1. GUARD
  if (!query) {
    return await m.reply(
      `*Spotify*\n\n` +
      `Cari lagu di Spotify dan kirim lagunya langsung.\n\n` +
      `Format: ${usedPrefix}${command} <judul / artis>\n` +
      `Contoh: ${usedPrefix}${command} Bohemian Rhapsody Queen\n\n` +
      `Punya link lagu? Pakai ${usedPrefix}spotifydl <link>.`
    )
  }

  // 2. NOTIFY
  await m.reply(getWaitMessage())

  // 3. WORK — search, then download the first hit that has a link.
  const searched = await kyzzzRequest({ path: '/api/music/spotify/search', query: { query } })
  const result = unwrap(searched.json)
  const list = Array.isArray(result) ? result : result?.tracks || result?.items || result?.results || []
  const hit = list.find((t) => t && typeof t.url === 'string' && /^https?:\/\//.test(t.url))

  if (!hit) return await m.reply(`*Spotify*\n\nLagu "${query}" tidak ditemukan.`)

  const downloaded = await kyzzzRequest({ path: '/api/music/spotify/download', query: { url: hit.url } })
  const { url: _link, ...hitInfo } = hit

  // 4. DELIVER
  return await deliverTrack(conn, m, downloaded, { title: 'Spotify', extra: hitInfo })
}

handler.help = ['spotify <judul>']
handler.tags = ['search']
handler.command = ['spotify', 'spotisearch']

export default handler
