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
  if (user.rpg.lastFishing && now - user.rpg.lastFishing < cd) {
    const left = Math.ceil((cd - (now - user.rpg.lastFishing)) / 1000)
    return m.reply(`⏳ Tanganmu masih pegal sehabis memancing! Tunggu ${left} detik lagi.`)
  }
  user.rpg.lastFishing = now
  const ikan = Math.floor(Math.random() * 12) + 3
  const kepiting = Math.floor(Math.random() * 5) + 1
  user.rpg.inventory = user.rpg.inventory || {}
  user.rpg.inventory.ikan = (user.rpg.inventory.ikan || 0) + ikan
  user.rpg.inventory.kepiting = (user.rpg.inventory.kepiting || 0) + kepiting
  user.exp = (user.exp || 0) + 40
  databaseApi.save()
  await m.reply(`🎣 *HASIL MEMANCING DI DANAU*\n\n🐟 Ikan: *+${ikan}*\n🦀 Kepiting: *+${kepiting}*\n📈 Exp: *+40 EXP*`)
}
handler.help = ['fishing']
handler.tags = ['rpg']
handler.command = ['fishing', 'mancingikan']
handler.register = true
export default handler
