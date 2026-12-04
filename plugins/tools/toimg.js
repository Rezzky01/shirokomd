// Credits
// Script Hsin Asistent By ONEPAY-ID
// Developer RyuZen
// Website panel https://onepay.web.id

import sharp from 'sharp'
import { downloadMedia, getWaitMessage } from '../../utils/myfunction.js'

const MAX_STICKER_BYTES = 10 * 1024 * 1024

const handler = async (m, { conn, usedPrefix, command }) => {
  const quoted = m.quoted
  const targetMsg = quoted ? quoted.msg : m.msg
  const targetType = quoted ? quoted.type : m.type
  const isSticker =
    targetType === 'stickerMessage' ||
    Boolean(targetMsg?.stickerMessage)

  if (!isSticker) {
    return await m.reply(
      `*Sticker to Image*\n\n` +
      `Kirim atau reply sebuah sticker dengan command ${usedPrefix}${command}.\n\n` +
      `Contoh: reply sticker lalu ketik ${usedPrefix}${command}\n\n` +
      `*Output:* PNG (untuk sticker animasi, frame pertama yang diambil).`
    )
  }

  await m.reply(getWaitMessage())

  const stickerBuffer = await downloadMedia(targetMsg, 'sticker')
  if (!Buffer.isBuffer(stickerBuffer) || stickerBuffer.length === 0) {
    throw new Error('Sticker kosong atau gagal diunduh.')
  }
  if (stickerBuffer.length > MAX_STICKER_BYTES) {
    throw new Error('Ukuran sticker terlalu besar (maksimal 10 MB).')
  }

  const metadata = await sharp(stickerBuffer, { animated: false }).metadata()
  if (metadata.format !== 'webp') {
    throw new Error(`Format sticker tidak didukung: ${metadata.format || 'unknown'}.`)
  }

  // WhatsApp stickers are WebP. Convert the first frame to a regular PNG image.
  const imageBuffer = await sharp(stickerBuffer, { animated: false })
    .rotate()
    .png({ compressionLevel: 9 })
    .toBuffer()

  return await conn.sendMessage(
    m.chat,
    {
      image: imageBuffer,
      mimetype: 'image/png',
      fileName: 'sticker.png',
      caption: '*Sticker converted to PNG*'
    },
    { quoted: m }
  )
}

handler.help = ['toimg']
handler.tags = ['tools']
handler.command = ['toimg', 'toimage']

export default handler
