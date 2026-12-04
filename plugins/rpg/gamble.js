// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'

const handler = async (m, { text }) => {
  const user = databaseApi.getUser(m.senderNumber || m.sender)
  const bet = parseInt(text, 10)
  if (!bet || bet < 1000 || bet > (user.balance || 0)) {
    return m.reply(`🎲 *KEDAI TARUHAN TAVERNA*\n\nMinimal taruhan adalah Rp 1.000 dan tidak boleh melebihi saldo dompetmu!\nContoh: *.gamble 5000*`)
  }
  const userRoll = Math.floor(Math.random() * 6) + 1
  const botRoll = Math.floor(Math.random() * 6) + 1
  if (userRoll > botRoll) {
    user.balance += bet
    databaseApi.save()
    return m.reply(`🎲 Hasil: Kamu (${userRoll}) vs Tavern (${botRoll})\n\n🎉 *KAMU MENANG!* Hadiah: *+Rp ${bet.toLocaleString()}*`)
  } else if (userRoll < botRoll) {
    user.balance -= bet
    databaseApi.save()
    return m.reply(`🎲 Hasil: Kamu (${userRoll}) vs Tavern (${botRoll})\n\n💀 *KAMU KALAH!* Uangmu berkurang *-Rp ${bet.toLocaleString()}*`)
  } else {
    return m.reply(`🎲 Hasil: Kamu (${userRoll}) vs Tavern (${botRoll})\n\n🤝 *SERI!* Taruhan dikembalikan.`)
  }
}
handler.help = ['gamble <jumlah>']
handler.tags = ['rpg']
handler.command = ['gamble', 'judi']
handler.register = true
export default handler
