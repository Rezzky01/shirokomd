// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { formatCurrency, getCleanNumber } from '../../utils/rpgEconomy.js'
import { calculateEffectiveStats, RPG_CLASSES } from '../../utils/rpgEngine.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk membuat profil dan klaim modal awal.`)
  }

  const stats = calculateEffectiveStats(user)
  const isPrem = databaseApi.isPremium(senderNumber)
  const regDate = user.reg_time ? new Date(user.reg_time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Tidak Diketahui'

  const jobKey = String(user.job || 'novice').toLowerCase()
  const classObj = RPG_CLASSES[jobKey] || RPG_CLASSES.novice

  const caption = `╭━━━〔 ୨ৎ 👤 *PROFIL PENGGUNA* ୨ৎ 〕━━━╮
┇
┇ 🌸 *INFORMASI PENGGUNA*
┇ ├ 🏷️ Nama       : ${user.name || m.pushName || 'Player'}
┇ ├ 📱 Nomor      : +${user.id}
┇ ├ 💎 Status     : ${isPrem ? '✨ Premium VIP' : '🌱 Free User'}
┇ ├ 📅 Terdaftar  : ${regDate}
┇ └ 🎖️ Gelar      : ${user.role || 'Beginner'}
┇
┇ 💰 *FINANSIAL & LIMIT*
┇ ├ 🎟️ Sisa Limit : ${user.limit_count} Limit
┇ ├ 💵 Saldo      : ${formatCurrency(user.balance)}
┇ ├ 📈 Total Cari : ${formatCurrency(user.total_earned)}
┇ └ 🔥 Streak     : ${user.daily_streak || 0} Hari
┇
┇ ⚔️ *STATUS RPG*
┇ ├ 🛡️ Kelas      : ${classObj.emoji} ${classObj.name}
┇ ├ 📊 Level      : Lv. ${user.level || 0} (${user.exp || 0} EXP)
┇ ├ ❤️ HP         : ${stats.currentHp}/${stats.maxHp}
┇ ├ ⚡ Stamina    : ${stats.currentStamina}/${stats.maxStamina}
┇ ├ 🗡️ Serangan   : ${stats.effectiveAtk} ATK
┇ ├ 🛡️ Pertahanan : ${stats.effectiveDef} DEF
┇ ├ 🏆 Kemenangan : ${user.rpg_wins || 0} Menang / ${user.rpg_losses || 0} Kalah
┇ └ 🐉 Boss Kills : ${user.boss_kills || 0} Naga Dikalahkan
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['profile', 'me']
handler.tags = ['rpg']
handler.command = ['profile', 'me']

export default handler
