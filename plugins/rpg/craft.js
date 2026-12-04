// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import RPG, { CRAFT_RECIPES, RPG_ITEMS } from '../../utils/rpgEngine.js'
import { getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const recipeKey = (args[0] || '').toLowerCase()

  if (!recipeKey || !CRAFT_RECIPES[recipeKey]) {
    let caption = `╭━━━〔 ୨ৎ 🔨 *PANDAI BESI & CRAFTING* ୨ৎ 〕━━━╮\n┇\n`
    caption += `┇ 👤 *Penempa* : ${user.name || m.pushName || 'Player'}\n┇\n`
    caption += `┇ 📜 *DAFTAR RESEP TEMPAAN:*\n`

    for (const [key, r] of Object.entries(CRAFT_RECIPES)) {
      const it = RPG_ITEMS[r.resultId]
      const matReq = r.materials.map(m => `${m.count}x ${RPG_ITEMS[m.id]?.name || m.id}`).join(', ')
      caption += `┇ [ID: ${key}] *${it.name}*\n`
      caption += `┇ ├ 📦 Bahan : ${matReq}\n`
      caption += `┇ └ ⚔️ Efek  : ${it.desc}\n`
    }

    caption += `┇\n┇ 💡 *CARA MENEMPA:*\n`
    caption += `┇ Ketik: *${usedPrefix}craft <id_resep>*\n`
    caption += `┇ Contoh: *${usedPrefix}craft iron_blade*\n`
    caption += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    return m.reply(caption.trim())
  }

  const craftRes = RPG.craft(senderNumber, recipeKey)

  if (!craftRes.success) {
    if (craftRes.reason === 'insufficient_materials') {
      const matName = RPG_ITEMS[craftRes.missing]?.name || craftRes.missing
      return m.reply(`❌ Bahan tidak cukup untuk menempa perlengkapan ini!\n\nMembutuhkan: *${craftRes.required}x ${matName}*\nKamu memiliki: *${craftRes.available}x ${matName}*\n\nKumpulkan bahan dari *${usedPrefix}hunt*, *${usedPrefix}adventure*, atau *${usedPrefix}dungeon*.`)
    }
    return m.reply('❌ Gagal menempa perlengkapan.')
  }

  const caption = `╭━━━〔 ୨ৎ ✨ *TEMPAAN BERHASIL SELESAI* ୨ৎ 〕━━━╮
┇
┇ 🔨 Pandai besi berhasil menempa:
┇ *${craftRes.craftedItem.name}*
┇
┇ ℹ️ *Efek* : ${craftRes.craftedItem.desc}
┇ 🎒 *Status*: Sudah dimasukkan ke tasmu!
┇
┇ _Pasang perlengkapan barumu dengan ${usedPrefix}equip ${craftRes.craftedItem.id}!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['craft <id_resep>', 'tempa <id_resep>']
handler.tags = ['rpg']
handler.command = ['craft', 'tempa']

export default handler
