// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { formatCurrency, getCleanNumber } from '../../utils/rpgEconomy.js'

let handler = async (m, { usedPrefix }) => {
  const senderNumber = getCleanNumber(m.senderNumber || m.sender)
  const user = databaseApi.getUser(senderNumber)

  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu belum terdaftar!\nKetik *${usedPrefix}daftar <nama>* untuk mendaftar terlebih dahulu.`)
  }

  const txs = databaseApi.getTransactions(senderNumber, 10)
  if (!txs || txs.length === 0) {
    return m.reply('📜 Belum ada catatan riwayat transaksi untuk akunmu.')
  }

  let text = `╭━━━〔 ୨ৎ 📜 *RIWAYAT TRANSAKSI* ୨ৎ 〕━━━╮\n┇\n`
  for (let i = 0; i < txs.length; i++) {
    const t = txs[i]
    const icon = t.type === 'credit' ? '🟢 (+)' : (t.type === 'debit' ? '🔴 (-)' : '🔵')
    const unit = t.category === 'limit' ? 'Limit' : 'Saldo'
    const val = t.category === 'money' ? formatCurrency(t.amount) : `${t.amount} ${unit}`
    const dateStr = new Date(t.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

    text += `┇ ${i + 1}. ${icon} *${val}* [${dateStr}]\n`
    text += `┇    ↳ _${t.description || 'Transaksi Sistem'}_\n`
  }
  text += `┇\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(text.trim())
}

handler.help = ['transactions', 'riwayat']
handler.tags = ['rpg']
handler.command = ['transactions', 'riwayat']

export default handler
