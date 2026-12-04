// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import databaseApi from '../../utils/rpgDatabase.js'

const handler = async (m) => {
  const monsters = [
    { name: 'Naga Purba Lembah Kematian', reward: 50000, difficulty: 'S-Rank' },
    { name: 'Raksasa Gunung Es', reward: 35000, difficulty: 'A-Rank' },
    { name: 'Siluman Serigala Berbulu Perak', reward: 20000, difficulty: 'B-Rank' },
    { name: 'Goblin Pencuri Permata', reward: 10000, difficulty: 'C-Rank' }
  ]
  const target = monsters[Math.floor(Math.random() * monsters.length)]
  await m.reply(`📜 *PAPAN BURONAN KERAJAAN*\n\nTarget: *${target.name}*\nRank Kesulitan: *${target.difficulty}*\n💰 Hadiah Sayembara: *Rp ${target.reward.toLocaleString()}*\n\nKalahkan target melalui petualangan di *.dungeon* atau *.boss*!`)
}
handler.help = ['bounty']
handler.tags = ['rpg']
handler.command = ['bounty', 'buronan']
handler.register = true
export default handler
