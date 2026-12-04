// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import Economy, { formatCurrency, formatDuration, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const claimRes = Economy.claimDaily(senderNumber)

  if (!claimRes.success) {
    if (claimRes.reason === 'cooldown') {
      return m.reply(`⏳ Kamu sudah mengklaim hadiah harian hari ini!\nTunggu selama *${formatDuration(claimRes.remainingMs)}* lagi untuk klaim berikutnya.`)
    }
    return m.reply('❌ Gagal mengklaim hadiah harian.')
  }

  const caption = `╭━━━〔 ୨ৎ 🎁 *KLAIM HARIAN SUKSES* ୨ৎ 〕━━━╮
┇
┇ 🌟 *Pemain*     : ${user.name || m.pushName || 'Pengguna'}
┇ 🔥 *Streak*     : Hari ke-${claimRes.streak} ${claimRes.streak >= 7 ? '👑 (MAX STREAK!)' : ''}
┇
┇ 📦 *HADIAH YANG DIDAPATKAN:*
┇ ├ 🎟️ Limit Tambahan : +${claimRes.limitReward} Limit
┇ ├ 💰 Uang Tunai    : +${formatCurrency(claimRes.moneyReward)}
┇ └ ✨ EXP Karakter  : +${claimRes.expReward} EXP
┇
┇ 💵 *Total Saldo Sekarang* : ${formatCurrency(claimRes.newBalance)}
┇ 🎟️ *Total Limit Sekarang* : ${claimRes.newLimit} Limit
┇
┇ _💡 Pertahankan streak harianmu setiap hari untuk bonus lebih besar!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['daily', 'klaim']
handler.tags = ['rpg']
handler.command = ['daily', 'klaim']

export default handler
