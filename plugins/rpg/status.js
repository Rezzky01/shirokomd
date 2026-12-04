// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { calculateEffectiveStats, RPG_CLASSES, RPG_ITEMS } from '../../utils/rpgEngine.js'
import { getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk membuat karakter terlebih dahulu.`)
  }

  const stats = calculateEffectiveStats(user)
  const jobKey = String(user.job || 'novice').toLowerCase()
  const classObj = RPG_CLASSES[jobKey] || RPG_CLASSES.novice

  const weaponObj = user.equipped_weapon ? RPG_ITEMS[user.equipped_weapon] : null
  const armorObj = user.equipped_armor ? RPG_ITEMS[user.equipped_armor] : null

  const weaponName = weaponObj ? `${weaponObj.name} (+${weaponObj.bonusAtk} ATK)` : 'Tidak Ada (Tangan Kosong)'
  const armorName = armorObj ? `${armorObj.name} (+${armorObj.bonusDef} DEF)` : 'Tidak Ada (Pakaian Biasa)'

  const totalBattles = (user.rpg_wins || 0) + (user.rpg_losses || 0)
  const winRate = totalBattles > 0 ? Math.round(((user.rpg_wins || 0) / totalBattles) * 100) : 0

  const caption = `╭━━━〔 ୨ৎ ⚔️ *STATUS KARAKTER RPG* ୨ৎ 〕━━━╮
┇
┇ 🏷️ *Nama*        : ${user.name || m.pushName || 'Player'}
┇ 🛡️ *Kelas*       : ${classObj.emoji} ${classObj.name}
┇ 📊 *Level*       : Lv. ${user.level || 0} (${user.exp || 0} EXP)
┇
┇ 🩸 *Darah (HP)*  : ${stats.currentHp} / ${stats.maxHp}
┇ ⚡ *Stamina*     : ${stats.currentStamina} / ${stats.maxStamina}
┇ 🗡️ *Total ATK*   : ${stats.effectiveAtk} (Dasar: ${classObj.baseAtk})
┇ 🛡️ *Total DEF*   : ${stats.effectiveDef} (Dasar: ${classObj.baseDef})
┇
┇ 🎒 *PERLENGKAPAN AKTIF:*
┇ ├ 🗡️ Senjata  : ${weaponName}
┇ └ 🛡️ Zirah    : ${armorName}
┇
┇ 🏆 *REKOR PETUALANGAN:*
┇ ├ 🏰 Dungeon  : Lantai ke-${user.dungeon_floor || 1}
┇ ├ ⚔️ Kemenangan: ${user.rpg_wins || 0} Win / ${user.rpg_losses || 0} Lose (${winRate}% Winrate)
┇ └ 🐉 Boss Raid: ${user.boss_kills || 0} Naga Dikalahkan
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['rpgstatus']
handler.tags = ['rpg']
handler.command = ['rpgstatus']

export default handler
