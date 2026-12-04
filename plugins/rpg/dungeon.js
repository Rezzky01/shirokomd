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

  const dngRes = RPG.dungeon(senderNumber)

  if (!dngRes.success) {
    if (dngRes.reason === 'cooldown') {
      return m.reply(`⏳ Gerbang dungeon terkunci sihir!\nTunggu selama *${formatDuration(dngRes.remainingMs)}* sebelum masuk kembali.`)
    }
    if (dngRes.reason === 'too_weak') {
      return m.reply(`⚠️ Kondisi HP terlalu lemah untuk masuk dungeon (*${dngRes.stats.currentHp} HP*)!\nSembuhkan dirimu dengan *${usedPrefix}heal*.`)
    }
    if (dngRes.reason === 'out_of_stamina') {
      return m.reply(`⚡ Stamina tidak cukup untuk mendaki menara dungeon (*${dngRes.stats.currentStamina} Stamina*)!`)
    }
    return m.reply('❌ Terjadi kesalahan saat memasuki dungeon.')
  }

  const battleLogs = dngRes.battle.logs.slice(-4).join('\n┇ ')

  if (dngRes.isWin) {
    const lootText = dngRes.loot.join(', ')
    const caption = `╭━━━〔 ୨ৎ 🏰 *DUNGEON LANTAI ${dngRes.floor} DITAKLUKKAN* ୨ৎ 〕━━━╮
┇
┇ ⚔️ Kamu berhasil menumbangkan Penjaga Menara Lantai ${dngRes.floor}!
┇
┇ 📜 *CATATAN PERTARUNGAN:*
┇ ${battleLogs}
┇
┇ 🎁 *HADIAH LANTAI:*
┇ ├ 💵 Uang Hadiah : +${formatCurrency(dngRes.moneyGain)}
┇ ├ ✨ EXP Didapat  : +${dngRes.expGain} EXP
┇ ├ 💎 Harta Karun  : ${lootText}
┇ └ 🆙 Lantai Baru  : Lantai ke-${dngRes.nextFloor}
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    await m.reply(caption.trim())
  } else {
    const caption = `╭━━━〔 ୨ৎ 💀 *GAGAL MENEMBUS LANTAI ${dngRes.floor}* ୨ৎ 〕━━━╮
┇
┇ ⚠️ Kamu dipukul mundur oleh Penjaga Menara Lantai ${dngRes.floor}!
┇
┇ 📜 *CATATAN PERTARUNGAN:*
┇ ${battleLogs}
┇
┇ _💡 Tempa senjatamu di ${usedPrefix}craft dan naikkan level sebelum mencoba lagi!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    await m.reply(caption.trim())
  }
}

handler.help = ['dungeon']
handler.tags = ['rpg']
handler.command = ['dungeon']

export default handler
