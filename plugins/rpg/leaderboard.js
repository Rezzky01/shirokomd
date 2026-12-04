// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'
import { formatCurrency } from '../../utils/rpgEconomy.js'

let handler = async (m, { args, usedPrefix }) => {
  const category = (args[0] || 'balance').toLowerCase()
  const validCategories = {
    balance: 'Saldo Terkaya',
    money: 'Saldo Terkaya',
    limit: 'Limit Terbanyak',
    level: 'Level Tertinggi',
    wins: 'Kemenangan RPG',
    boss: 'Pembunuh Boss Naga'
  }

  const title = validCategories[category] || 'Saldo Terkaya'
  const filterCat = category === 'boss' ? 'boss_kills' : category
  const leaders = databaseApi.getLeaderboard(filterCat, 10)

  if (!leaders || leaders.length === 0) {
    return m.reply('🏆 Belum ada data pemain terdaftar dalam papan peringkat.')
  }

  const medalEmojis = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟']
  let caption = `╭━━━〔 ୨ৎ 🏆 *PAPAN PERINGKAT: ${title.toUpperCase()}* ୨ৎ 〕━━━╮\n┇\n`

  leaders.forEach((u, idx) => {
    const medal = medalEmojis[idx] || `${idx + 1}.`
    let valStr = ''
    if (category === 'limit') {
      valStr = `${u.limit_count} Limit`
    } else if (category === 'level') {
      valStr = `Lv. ${u.level} (${u.exp} EXP)`
    } else if (category === 'wins') {
      valStr = `${u.rpg_wins} Menang`
    } else if (category === 'boss') {
      valStr = `${u.boss_kills} Kills`
    } else {
      valStr = formatCurrency(u.balance)
    }

    const name = u.name || `User @${u.id}`
    caption += `┇ ${medal} *${name}* [${valStr}]\n`
  })

  caption += `┇\n┇ 💡 *KATEGORI LAIN:* ${usedPrefix}leaderboard <balance | limit | level | wins | boss>\n`
  caption += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`

  await m.reply(caption.trim())
}

handler.help = ['leaderboard [kategori]', 'top [kategori]']
handler.tags = ['rpg']
handler.command = ['leaderboard', 'top']

export default handler
