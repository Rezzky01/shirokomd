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
  if (user.rpg.lastMining && now - user.rpg.lastMining < cd) {
    const left = Math.ceil((cd - (now - user.rpg.lastMining)) / 1000)
    return m.reply(`⏳ Kamu masih lelah menambang! Istirahat ${left} detik lagi.`)
  }
  user.rpg.lastMining = now
  const batu = Math.floor(Math.random() * 20) + 10
  const besi = Math.floor(Math.random() * 8) + 2
  const emas = Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0
  user.rpg.inventory = user.rpg.inventory || {}
  user.rpg.inventory.batu = (user.rpg.inventory.batu || 0) + batu
  user.rpg.inventory.besi = (user.rpg.inventory.besi || 0) + besi
  if (emas > 0) user.rpg.inventory.emas = (user.rpg.inventory.emas || 0) + emas
  user.exp = (user.exp || 0) + 50
  databaseApi.save()
  await m.reply(`⛏️ *HASIL TAMBANG GOA*\n\n🪨 Batu: *+${batu}*\n⚙️ Besi: *+${besi}*` + (emas > 0 ? `\n✨ Emas: *+${emas}*` : '') + `\n📈 Exp: *+50 EXP*`)
}
handler.help = ['mining']
handler.tags = ['rpg']
handler.command = ['mining', 'tambang']
handler.register = true
export default handler
