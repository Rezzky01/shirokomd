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

  const begRes = Economy.beg(senderNumber)

  if (!begRes.success) {
    if (begRes.reason === 'cooldown') {
      return m.reply(`⏳ Kamu baru saja meminta-minta di jalanan!\nTunggu selama *${formatDuration(begRes.remainingMs)}* lagi.`)
    }
    return m.reply('❌ Terjadi kesalahan saat meminta receh.')
  }

  if (begRes.isGotMoney) {
    await m.reply(`🥺 ${begRes.story}\n\n💵 Kamu mendapatkan: *+${formatCurrency(begRes.moneyGain)}*\n💰 Saldo sekarang: *${formatCurrency(begRes.newBalance)}*`)
  } else {
    await m.reply(`😅 ${begRes.story}\n\nKamu tidak mendapatkan uang sepeser pun!`)
  }
}

handler.help = ['beg', 'minta']
handler.tags = ['rpg']
handler.command = ['beg', 'minta']

export default handler
