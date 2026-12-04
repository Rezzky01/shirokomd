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

  const huntRes = RPG.hunt(senderNumber)

  if (!huntRes.success) {
    if (huntRes.reason === 'cooldown') {
      return m.reply(`⏳ Kamu masih kelelahan sehabis berburu rimba!\nTunggu selama *${formatDuration(huntRes.remainingMs)}* lagi.`)
    }
    if (huntRes.reason === 'too_weak') {
      return m.reply(`⚠️ Darah (HP) karaktermu sekarat (*${huntRes.stats.currentHp} HP*)!\nPulihkan dirimu terlebih dahulu dengan *${usedPrefix}heal* sebelum bertarung.`)
    }
    if (huntRes.reason === 'out_of_stamina') {
      return m.reply(`⚡ Stamina kamu tidak mencukupi untuk berburu (*${huntRes.stats.currentStamina} Stamina*)!\nIstirahatlah dengan *${usedPrefix}heal* atau minum Potion Stamina.`)
    }
    return m.reply('❌ Terjadi kesalahan saat melakukan perburuan.')
  }

  const battleLogs = huntRes.battle.logs.slice(-4).join('\n┇ ')

  if (huntRes.isWin) {
    const dropsText = huntRes.droppedItems && huntRes.droppedItems.length > 0
      ? huntRes.droppedItems.join(', ')
      : 'Tidak ada material yang terjatuh'

    const caption = `╭━━━〔 ୨ৎ ⚔️ *HASIL PERBURUAN MENANG* ୨ৎ 〕━━━╮
┇
┇ 🌲 Menghadapi Monster: *${huntRes.monster}*
┇
┇ 📜 *CATATAN PERTEMPURAN:*
┇ ${battleLogs}
┇
┇ 🎁 *HADIAH PERBURUAN:*
┇ ├ 💵 Uang Hadiah : +${formatCurrency(huntRes.moneyGain)}
┇ ├ ✨ EXP Diperoleh: +${huntRes.expGain} EXP
┇ ├ 🎒 Item Drop   : ${dropsText}
┇ └ ❤️ Sisa HP     : ${huntRes.currentHp} HP
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    await m.reply(caption.trim())
  } else {
    const caption = `╭━━━〔 ୨ৎ 💀 *PERBURUAN GAGAL / KALAH* ୨ৎ 〕━━━╮
┇
┇ 🌲 Kamu diserang balik oleh: *${huntRes.monster}*!
┇
┇ 📜 *CATATAN PERTEMPURAN:*
┇ ${battleLogs}
┇
┇ ⚠️ Kamu terpaksa melarikan diri ke perkemahan terdekat.
┇ ❤️ Sisa HP: *${huntRes.currentHp} HP*
┇ _Segera pulihkan darahmu dengan ${usedPrefix}heal!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    await m.reply(caption.trim())
  }
}

handler.help = ['hunt', 'berburu']
handler.tags = ['rpg']
handler.command = ['hunt', 'berburu']

export default handler
