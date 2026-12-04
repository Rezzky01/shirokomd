// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { formatCurrency, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { text, usedPrefix, command }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  if (!senderNumber) {
    return m.reply('❌ Gagal mengidentifikasi nomor pengirim.')
  }

  // registerUser also repairs legacy registrations that missed their welcome bonuses.

  const name = (text || m.pushName || 'Player').trim().slice(0, 35)
  const regResult = databaseApi.registerUser(senderNumber, name)

  if (!regResult.success) {
    if (regResult.reason === 'already_registered') {
      return m.reply(`🌸 Akunmu sudah terdaftar! Ketik *${usedPrefix}profile* untuk melihat profil.`)
    }
    return m.reply('❌ Gagal melakukan registrasi akun.')
  }

  const { bonuses, user } = regResult
  const replyMsg = `╭━━━〔 ୨ৎ 🌸 *REGISTRASI BERHASIL* ୨ৎ 〕━━━╮
┇
┇ Selamat datang di Hsin Asistent, *${user.name}*!
┇ Akunmu telah berhasil diverifikasi dan terdaftar.
┇
┇ 🎁 *BONUS PENGGUNA BARU:*
┇ ├ 🎟️ Limit Awal  : +${bonuses.limit} Limit
┇ ├ 💰 Saldo Awal  : ${formatCurrency(bonuses.balance)}
┇ └ 🌟 EXP Awal    : +${bonuses.exp} EXP
┇
┇ 📌 *LANGKAH SELANJUTNYA:*
┇ ├ Ketik *${usedPrefix}profile* untuk melihat kartu identitasmu
┇ ├ Ketik *${usedPrefix}rpg* untuk melihat menu game lengkap
┇ └ Ketik *${usedPrefix}selectjob* untuk memilih kelas karaktermu
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(replyMsg)
}

handler.help = ['daftar <nama>', 'register <nama>']
handler.tags = ['rpg']
handler.command = ['daftar']

export default handler

handler.unregistered = true
