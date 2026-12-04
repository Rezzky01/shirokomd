// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import RPG from '../../utils/rpgEngine.js'
import { formatCurrency, formatDuration, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const advRes = RPG.adventure(senderNumber)

  if (!advRes.success) {
    if (advRes.reason === 'cooldown') {
      return m.reply(`⏳ Kamu masih dalam perjalanan ekspedisi!\nTunggu selama *${formatDuration(advRes.remainingMs)}* sebelum memulai petualangan baru.`)
    }
    if (advRes.reason === 'out_of_stamina') {
      return m.reply(`⚡ Stamina tidak mencukupi untuk berpetualang jauh (*${advRes.stats.currentStamina} Stamina*)!\nIstirahatlah terlebih dahulu dengan *${usedPrefix}heal*.`)
    }
    return m.reply('❌ Terjadi kesalahan saat berpetualang.')
  }

  const itemsText = advRes.collected && advRes.collected.length > 0
    ? advRes.collected.join(', ')
    : 'Tidak ada item tambahan'

  const caption = `╭━━━〔 ୨ৎ 🗺️ *PETUALANGAN SELESAI* ୨ৎ 〕━━━╮
┇
┇ 📍 *Lokasi*       : ${advRes.place}
┇ 📜 *Kisah*        : ${advRes.desc}
┇
┇ 🎁 *HASIL TEMUAN EKSPEDISI:*
┇ ├ 💵 Harta Karun  : +${formatCurrency(advRes.money)}
┇ ├ ✨ EXP Diperoleh : +${advRes.exp} EXP
┇ └ 🎒 Harta Bawaan  : ${itemsText}
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['adventure', 'petualang']
handler.tags = ['rpg']
handler.command = ['adventure', 'petualang']

export default handler
