// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import RPG, { RPG_CLASSES } from '../../utils/rpgEngine.js'
import { getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, text, usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const selectedKey = (args[0] || '').toLowerCase()

  if (!selectedKey || !RPG_CLASSES[selectedKey]) {
    let caption = `╭━━━〔 ୨ৎ 🛡️ *PILIHAN KELAS RPG* ୨ৎ 〕━━━╮\n┇\n`
    caption += `┇ 👤 *Pemain* : ${user.name || m.pushName || 'Player'}\n`
    caption += `┇ 🔰 *Kelas Saat Ini* : *${user.job || 'Novice'}*\n┇\n`
    caption += `┇ 📜 *DAFTAR KELAS TERSEDIA:*\n`

    for (const [key, cls] of Object.entries(RPG_CLASSES)) {
      if (key === 'novice') continue
      caption += `┇ ${cls.emoji} *${cls.name}* (${key})\n`
      caption += `┇ ├ ❤️ HP: ${cls.baseHp} | ⚡ Stamina: ${cls.baseStamina}\n`
      caption += `┇ ├ 🗡️ ATK: ${cls.baseAtk} | 🛡️ DEF: ${cls.baseDef}\n`
      caption += `┇ └ _${cls.description}_\n`
    }

    caption += `┇\n┇ 💡 *CARA MEMILIH:*\n`
    caption += `┇ Ketik: *${usedPrefix}selectjob <nama_kelas>*\n`
    caption += `┇ Contoh: *${usedPrefix}selectjob warrior*\n`
    caption += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

    return m.reply(caption.trim())
  }

  const result = RPG.selectJob(senderNumber, selectedKey)
  if (!result.success) {
    return m.reply('❌ Gagal mengubah kelas karakter.')
  }

  const { targetClass } = result
  const successCaption = `╭━━━〔 ୨ৎ 🎉 *KELAS BERHASIL DIPILIH* ୨ৎ 〕━━━╮
┇
┇ Selamat! Kamu resmi menjadi seorang:
┇ ${targetClass.emoji} *${targetClass.name.toUpperCase()}*
┇
┇ 📊 *STATISTIK DASAR BARU:*
┇ ├ ❤️ Max HP     : ${targetClass.baseHp}
┇ ├ ⚡ Max Stamina: ${targetClass.baseStamina}
┇ ├ 🗡️ Base ATK   : ${targetClass.baseAtk}
┇ └ 🛡️ Base DEF   : ${targetClass.baseDef}
┇
┇ _💡 Lengkapi senjata dan zirahmu dengan ${usedPrefix}craft & ${usedPrefix}equip!_
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(successCaption.trim())
}

handler.help = ['selectjob <kelas>', 'job <kelas>']
handler.tags = ['rpg']
handler.command = ['selectjob', 'job']

export default handler
