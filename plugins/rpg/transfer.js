// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import Economy, { formatCurrency, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, text, usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const senderUser = databaseApi.getUser(senderNumber)

  if (!senderUser || senderUser.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk membuat dompet terlebih dahulu.`)
  }

  // Determine recipient from mentions, quoted message, or first argument
  let targetJid = ''
  if ((m.mentionedJid || m.msg?.extendedTextMessage?.contextInfo?.mentionedJid || []).length > 0) {
    targetJid = (m.mentionedJid || m.msg?.extendedTextMessage?.contextInfo?.mentionedJid || [])[0]
  } else if (m.quoted && m.quoted.sender) {
    targetJid = m.quoted.sender
  } else if (args[0]) {
    targetJid = args[0]
  }

  const recipientNumber = getCleanNumber(targetJid)
  if (!recipientNumber) {
    return m.reply(`❌ Format salah!\n\nPenggunaan:\n👉 *${usedPrefix}transfer @user <nominal>*\n👉 *${usedPrefix}transfer <nomor> <nominal>*\nContoh: *${usedPrefix}transfer @628123456789 5000*`)
  }

  if (recipientNumber === senderNumber) {
    return m.reply('❌ Kamu tidak dapat mentransfer saldo ke dirimu sendiri!')
  }

  // Amount extraction
  const rawAmount = args.find(a => /^\d+$/.test(a.trim()) && a.trim() !== recipientNumber)
  const amount = parseInt(rawAmount, 10) || 0

  if (amount <= 0) {
    return m.reply(`❌ Masukkan nominal transfer yang valid (lebih dari 0)!\nContoh: *${usedPrefix}transfer @user 10000*`)
  }

  if ((senderUser.balance || 0) < amount) {
    return m.reply(`❌ Saldo tidak mencukupi!\nSaldo kamu saat ini: *${formatCurrency(senderUser.balance || 0)}*\nNominal transfer: *${formatCurrency(amount)}*`)
  }

  const recipientUser = databaseApi.getUser(recipientNumber)
  if (!recipientUser) {
    return m.reply('❌ Penerima tidak ditemukan dalam database bot.')
  }

  const result = Economy.transfer(senderNumber, recipientNumber, amount)

  if (!result.success) {
    if (result.reason === 'insufficient_balance') {
      return m.reply(`❌ Saldo tidak mencukupi! Sisa saldo: *${formatCurrency(result.currentBalance)}*`)
    }
    return m.reply(`❌ Transfer gagal diproses (${result.reason || 'error'}).`)
  }

  const caption = `╭━━━〔 ୨ৎ 💸 *TRANSFER BERHASIL* ୨ৎ 〕━━━╮
┇
┇ 📤 *Pengirim*       : @${senderNumber}
┇ 📥 *Penerima*       : @${recipientNumber}
┇
┇ 💵 *Nominal Kirim*  : ${formatCurrency(result.amount)}
┇ 🏦 *Pajak Biaya (5%)*: ${formatCurrency(result.tax)}
┇ 💰 *Diterima Bersih*: ${formatCurrency(result.netReceive)}
┇
┇ 💳 *Sisa Saldo Kamu*: ${formatCurrency(result.senderBalance)}
┇
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim(), { mentions: [m.sender, `${recipientNumber}@s.whatsapp.net`] })
}

handler.help = ['transfer @user <jumlah>', 'pay @user <jumlah>']
handler.tags = ['rpg']
handler.command = ['transfer', 'pay']

export default handler
