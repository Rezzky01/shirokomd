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
  const packages = global.settings?.shop?.limitPackages || []

  if (!Array.isArray(packages) || packages.length === 0) {
    return m.reply('Toko limit belum dikonfigurasi oleh owner Hsin Asistent.')
  }

  let caption = `╭━━━〔 ୨ৎ 🛒 *TOKO LIMIT HSIN* ୨ৎ 〕━━━╮\n┇\n`
  caption += `┇ 👤 *Pembeli* : ${user?.name || m.pushName || 'Pengguna'}\n`
  caption += `┇ 💵 *Saldo*   : ${formatCurrency(user?.balance || 0)}\n┇\n`
  caption += `┇ 📦 *DAFTAR PAKET LIMIT TERSEDIA:*\n`

  for (const pkg of packages) {
    caption += `┇ [ID: ${pkg.id}] *${pkg.name}*\n`
    caption += `┇ ├ 🎟️ Jumlah : +${pkg.amount} Limit\n`
    caption += `┇ └ 💵 Harga  : ${formatCurrency(pkg.price)}\n`
  }

  caption += `┇\n┇ 💡 *CARA MEMBELI:*\n`
  caption += `┇ Ketik: *${usedPrefix}buylimit <id_paket>*\n`
  caption += `┇ Contoh: *${usedPrefix}buylimit 2* (Beli Paket Sedang)\n`
  caption += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['shop', 'toko']
handler.tags = ['rpg']
handler.command = ['shop', 'toko']

export default handler
