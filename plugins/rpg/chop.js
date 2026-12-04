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
  if (user.rpg.lastChop && now - user.rpg.lastChop < cd) {
    const left = Math.ceil((cd - (now - user.rpg.lastChop)) / 1000)
    return m.reply(`⏳ Kapakmu tumpul dan kamu butuh istirahat! Tunggu ${left} detik lagi.`)
  }
  user.rpg.lastChop = now
  const kayu = Math.floor(Math.random() * 25) + 15
  user.rpg.inventory = user.rpg.inventory || {}
  user.rpg.inventory.kayu = (user.rpg.inventory.kayu || 0) + kayu
  user.exp = (user.exp || 0) + 35
  databaseApi.save()
  await m.reply(`🪓 *HASIL MENEBANG POHON*\n\n🪵 Kayu: *+${kayu} Balok*\n📈 Exp: *+35 EXP*`)
}
handler.help = ['chop']
handler.tags = ['rpg']
handler.command = ['chop', 'tebang']
handler.register = true
export default handler
