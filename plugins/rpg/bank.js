// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'

const handler = async (m, { text }) => {
  const user = databaseApi.getUser(m.senderNumber || m.sender)
  user.bank = user.bank || 0
  if (!text) {
    return m.reply(`🏛️ *BANK KERAJAAN HSIN*\n\n💰 Saldo Dompet : *Rp ${(user.balance || 0).toLocaleString()}*\n🏛️ Saldo di Bank : *Rp ${user.bank.toLocaleString()}*\n\nKetik *.bank tabung <jumlah>* untuk menabung\nKetik *.bank tarik <jumlah>* untuk menarik uang.`)
  }
  const args = text.trim().split(/\s+/)
  const action = args[0]?.toLowerCase()
  const amount = parseInt(args[1], 10)
  if (action === 'tabung') {
    if (!amount || amount <= 0 || amount > (user.balance || 0)) return m.reply('Jumlah tabungan tidak valid atau uang tidak cukup!')
    user.balance -= amount
    user.bank += amount
    databaseApi.save()
    return m.reply(`✓ Berhasil menabung *Rp ${amount.toLocaleString()}* ke Bank Kerajaan.`)
  }
  if (action === 'tarik') {
    if (!amount || amount <= 0 || amount > user.bank) return m.reply('Saldo bank tidak mencukupi!')
    user.bank -= amount
    user.balance = (user.balance || 0) + amount
    databaseApi.save()
    return m.reply(`✓ Berhasil menarik *Rp ${amount.toLocaleString()}* dari Bank.`)
  }
}
handler.help = ['bank [tabung/tarik <jumlah>]']
handler.tags = ['rpg']
handler.command = ['bank', 'deposito']
handler.register = true
export default handler
