// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import RPG from '../../utils/rpgEngine.js'
import { getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const itemId = args[0]
  if (!itemId) {
    return m.reply(`❌ Masukkan ID item perlengkapan yang ingin dipasang!\n\nLihat isi tasmu dengan *${usedPrefix}inventory*\nContoh: *${usedPrefix}equip iron_blade* atau *${usedPrefix}equip iron_armor*`)
  }

  const equipRes = RPG.equip(senderNumber, itemId)

  if (!equipRes.success) {
    if (equipRes.reason === 'not_equippable') {
      return m.reply('❌ Item tersebut bukan senjata atau armor yang dapat dipasang!')
    }
    if (equipRes.reason === 'item_not_owned') {
      return m.reply(`❌ Kamu tidak memiliki item '${itemId}' di dalam tasmu!\nTempa terlebih dahulu dengan *${usedPrefix}craft*.`)
    }
    return m.reply('❌ Gagal memasang perlengkapan.')
  }

  const slotName = equipRes.equippedSlot === 'weapon' ? '🗡️ Senjata' : '🛡️ Zirah/Armor'
  await m.reply(`✅ *PERLENGKAPAN BERHASIL DIPASANG!*\n\n${slotName}: *${equipRes.item.name}*\nEfek: *${equipRes.item.desc}*\n\nKetik *${usedPrefix}status* untuk melihat statistik tempur terbarumu.`)
}

handler.help = ['equip <id_item>', 'pakai <id_item>']
handler.tags = ['rpg']
handler.command = ['equip', 'pakai']

export default handler
