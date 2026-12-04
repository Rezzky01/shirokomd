// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import Economy, { formatCurrency, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk membuat akun terlebih dahulu.`)
  }

  const packageId = args[0]
  if (!packageId) {
    return m.reply(`❌ Masukkan ID paket yang ingin dibeli!\n\nLihat daftar paket dengan *${usedPrefix}shop*\nContoh: *${usedPrefix}buylimit 1*`)
  }

  const buyRes = Economy.buyLimit(senderNumber, packageId)

  if (!buyRes.success) {
    if (buyRes.reason === 'package_not_found') {
      return m.reply(`❌ Paket ID '${packageId}' tidak ditemukan! Ketik *${usedPrefix}shop* untuk melihat ID paket yang tersedia.`)
    }
    if (buyRes.reason === 'insufficient_balance') {
      return m.reply(`❌ Saldo tidak mencukupi untuk membeli *${buyRes.pkg.name}*!\n\nHarga: *${formatCurrency(buyRes.requiredPrice)}*\nSaldo kamu saat ini: *${formatCurrency(buyRes.currentBalance)}*\n\nBekerja dulu dengan *${usedPrefix}work* atau klaim *${usedPrefix}daily*.`)
    }
    return m.reply('❌ Pembelian limit gagal diproses.')
  }

  const caption = `╭━━━〔 ୨ৎ 🛍️ *PEMBELIAN BERHASIL* ୨ৎ 〕━━━╮
┇
┇ 📦 *Paket*       : ${buyRes.pkg.name}
┇ 🎟️ *Limit Masuk* : +${buyRes.pkg.amount} Limit
┇ 💵 *Total Biaya* : ${formatCurrency(buyRes.pkg.price)}
┇
┇ 🎟️ *Sisa Limit*  : ${buyRes.newLimit} Limit
┇ 💰 *Sisa Saldo*  : ${formatCurrency(buyRes.newBalance)}
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['buylimit <id_paket>', 'belilimit <id_paket>']
handler.tags = ['rpg']
handler.command = ['buylimit', 'belilimit']

export default handler
