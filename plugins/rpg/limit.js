// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)
  const isPrem = databaseApi.isPremium(senderNumber)
  const currentLimit = user ? user.limit_count : 25

  const caption = `╭━━━〔 ୨ৎ 🎟️ *LIMIT PENGGUNA* ୨ৎ 〕━━━╮
┇
┇ 👤 *Nama*   : ${user?.name || m.pushName || 'Pengguna'}
┇ 💎 *Status* : ${isPrem ? '✨ Premium (Unlimited / Bebas Limit)' : '🌱 Free User'}
┇ 🎟️ *Sisa*   : ${isPrem ? 'Tak Terbatas' : `${currentLimit} Limit`}
┇
┇ 💡 *CARA MENDAPATKAN LIMIT:*
┇ ├ 1. Klaim harian dengan *${usedPrefix}daily* (+${global.settings?.limit?.dailyBonus ?? 15} Limit/hari)
┇ ├ 2. Beli paket limit menggunakan saldo: *${usedPrefix}shop* & *${usedPrefix}buylimit*
┇ ├ 3. Selesaikan misi petualangan: *${usedPrefix}quest*
┇ └ 4. Upgrade ke status *Premium* untuk akses tanpa batas
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['limit']
handler.tags = ['rpg']
handler.command = ['limit']

export default handler
