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
  if (!user.rpg.pet) {
    return m.reply('🐾 Kamu belum memiliki pet! Ketik *.adoptthepet kucing* atau *anjing* untuk mengadopsi pet barumu.')
  }
  const p = user.rpg.pet
  await m.reply(`🐾 *STATUS PET COMPANION*\n\n📛 Nama : *${p.name}*\n🏷️ Jenis : *${p.type}*\n⭐ Level : *${p.level || 1}*\n🍖 Lapar : *${p.hunger || 100}%*\n❤️ Nyawa : *${p.hp || 100}%*\n\nJangan lupa beri makan dengan *.feed* yaa! ♡`)
}
handler.help = ['pet', 'adoptthepet <jenis>']
handler.tags = ['rpg']
handler.command = ['pet', 'adoptthepet']
handler.register = true
export default handler
