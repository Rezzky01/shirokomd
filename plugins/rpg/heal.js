// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import RPG from '../../utils/rpgEngine.js'
import { formatDuration, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const healRes = RPG.heal(senderNumber)

  if (!healRes.success) {
    if (healRes.reason === 'already_full') {
      return m.reply('✨ Darah (HP) dan Stamina karaktermu sudah penuh!')
    }
    if (healRes.reason === 'cooldown') {
      return m.reply(`⏳ Kamu masih segar sehabis beristirahat!\nTunggu selama *${formatDuration(healRes.remainingMs)}* lagi untuk istirahat berikutnya, atau beli ramuan darah di *${usedPrefix}rpgshop*.`)
    }
    return m.reply('❌ Gagal melakukan pemulihan.')
  }

  if (healRes.method === 'potion') {
    await m.reply(`🧪 *MEMINUM POTION DARAH*\n\nKamu meminum 1x Potion Darah dari tasmu.\n❤️ HP bertambah: *+${healRes.healedAmount} HP*\n🩸 Kondisi HP saat ini: *${healRes.currentHp} / ${healRes.maxHp}*`)
  } else {
    await m.reply(`⛺ *BERISTIRAHAT DI KEMAH*\n\nKamu beristirahat sejenak di perkemahan yang nyaman.\n❤️ HP dipulihkan: *+${healRes.healedHp} HP*\n⚡ Stamina dipulihkan: *+${healRes.healedStamina} Stamina*\n\n🩸 HP: *${healRes.currentHp}* | ⚡ Stamina: *${healRes.currentStamina}*`)
  }
}

handler.help = ['heal', 'istirahat']
handler.tags = ['rpg']
handler.command = ['heal', 'istirahat']

export default handler
