// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

let handler = async (m) => {
  const userFam = getFamily(m.sender)
  if (!userFam) return m.reply('❌ Akun kamu belum terdaftar. Ketik *.daftar <nama>* terlebih dahulu!')

  const suitorNum = userFam.family.proposalFrom
  if (!suitorNum) {
    return m.reply('❌ Tidak ada lamaran pernikahan yang sedang menunggu persetujuanmu.')
  }

  userFam.family.proposalFrom = null
  saveFamily(userFam)

  const textMsg = [
    '╭─── ୨୧ TOLAK LAMARAN ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა keputusan hati...',
    '╰───────────────────────────╯',
    '',
    `💔 @${userFam.num} telah menolak lamaran pernikahan dari @${suitorNum}.`,
    'Jangan patah semangat, jodoh terbaik masih menantimu di masa depan!',
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'Hsin Asistent'} • Hsin Asistent`
  ].join('\n')

  return await m.reply(textMsg, {
    mentions: [`${suitorNum}@s.whatsapp.net`, `${userFam.num}@s.whatsapp.net`]
  })
}

handler.help = ['tolaklamar']
handler.tags = ['rpg']
handler.category = 'rpg'
handler.command = ['tolaklamar', 'tolak']
handler.register = true

export default handler
