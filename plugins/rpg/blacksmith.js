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
  user.rpg.equipment = user.rpg.equipment || {}
  const weaponLvl = user.rpg.equipment.weaponLevel || 1
  const cost = weaponLvl * 10000
  const ironNeed = weaponLvl * 5
  user.rpg.inventory = user.rpg.inventory || {}
  const iron = user.rpg.inventory.besi || 0

  if ((user.balance || 0) < cost || iron < ironNeed) {
    return m.reply(`⚒️ *BLACKSMITH FORGE*\n\nUntuk upgrade Senjata ke Level ${weaponLvl + 1}:\n💰 Biaya: *Rp ${cost.toLocaleString()}*\n⚙️ Besi: *${iron}/${ironNeed}*\n\nUang atau bahanmu belum cukup!`)
  }
  user.balance -= cost
  user.rpg.inventory.besi -= ironNeed
  user.rpg.equipment.weaponLevel = weaponLvl + 1
  databaseApi.save()
  await m.reply(`✓ Berhasil menempa senjata ke Level *${weaponLvl + 1}*! Seranganmu semakin tajam. ⚔️`)
}
handler.help = ['blacksmith']
handler.tags = ['rpg']
handler.command = ['blacksmith', 'tempaarmor']
handler.register = true
export default handler
