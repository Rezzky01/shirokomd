// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'

const handler = async (m) => {
  const user = databaseApi.getUser(m.senderNumber || m.sender)
  const now = Date.now()
  const cd = 10 * 60 * 1000
  user.rpg = user.rpg || {}
  if (user.rpg.lastRob && now - user.rpg.lastRob < cd) {
    const left = Math.ceil((cd - (now - user.rpg.lastRob)) / 1000)
    return m.reply(`⏳ Polisi kerajaan masih berpatroli! Tunggu ${left} detik lagi sebelum merampok.`)
  }
  user.rpg.lastRob = now
  const success = Math.random() > 0.5
  if (success) {
    const loot = Math.floor(Math.random() * 15000) + 5000
    user.balance = (user.balance || 0) + loot
    databaseApi.save()
    return m.reply(`🦹 *PERAMPOKAN BERHASIL!*\n\nKamu berhasil merampok pedagang jalanan dan membawa kabur *Rp ${loot.toLocaleString()}*! 💰`)
  } else {
    const denda = 5000
    user.balance = Math.max(0, (user.balance || 0) - denda)
    databaseApi.save()
    return m.reply(`🚨 *TERTANGKAP BASAH!*\n\nKamu tertangkap oleh prajurit kerajaan dan didenda sebesar *Rp ${denda.toLocaleString()}*! 💸`)
  }
}
handler.help = ['rob']
handler.tags = ['rpg']
handler.command = ['rob', 'rampok']
handler.register = true
export default handler
