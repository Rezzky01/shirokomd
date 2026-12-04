// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'

const handler = async (m) => {
  const user = databaseApi.getUser(m.senderNumber || m.sender)
  user.rpg = user.rpg || {}
  const enemies = ['Gladiator Barbar', 'Ksatria Hitam', 'Pemanah Elit', 'Pendekar Bayangan']
  const enemy = enemies[Math.floor(Math.random() * enemies.length)]
  const win = Math.random() > 0.4
  if (win) {
    const reward = Math.floor(Math.random() * 10000) + 5000
    user.balance = (user.balance || 0) + reward
    user.exp = (user.exp || 0) + 80
    databaseApi.save()
    return m.reply(`⚔️ *ARENA COLISEUM*\n\nKamu menantang *${enemy}* dan berhasil MENANG! 🏆\n\n💰 Hadiah: *Rp ${reward.toLocaleString()}*\n📈 Exp: *+80 EXP*`)
  } else {
    user.rpg.hp = Math.max(10, (user.rpg.hp || 100) - 30)
    databaseApi.save()
    return m.reply(`⚔️ *ARENA COLISEUM*\n\nKamu kalah bertarung melawan *${enemy}*! HP berkurang 30. Pulihkan HP-mu dengan *.heal*.`)
  }
}
handler.help = ['arena']
handler.tags = ['rpg']
handler.command = ['arena', 'duel']
handler.register = true
export default handler
