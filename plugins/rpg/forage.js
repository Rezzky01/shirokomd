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
  const now = Date.now()
  const cd = 3 * 60 * 1000
  if (user.rpg.lastForage && now - user.rpg.lastForage < cd) {
    const left = Math.ceil((cd - (now - user.rpg.lastForage)) / 1000)
    return m.reply(`⏳ Hutan sedang gersang! Tunggu ${left} detik lagi.`)
  }
  user.rpg.lastForage = now
  const herbal = Math.floor(Math.random() * 15) + 5
  user.rpg.inventory = user.rpg.inventory || {}
  user.rpg.inventory.herbal = (user.rpg.inventory.herbal || 0) + herbal
  user.exp = (user.exp || 0) + 30
  databaseApi.save()
  await m.reply(`🌿 *MEMETIK HERBAL & TANAMAN*\n\n🌱 Daun Herbal: *+${herbal}*\n📈 Exp: *+30 EXP*`)
}
handler.help = ['forage']
handler.tags = ['rpg']
handler.command = ['forage', 'petik']
handler.register = true
export default handler
