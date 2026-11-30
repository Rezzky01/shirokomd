import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { ButtonV2 } from '@shirokocode/shiroko-baileys'
import { getConfig, getSystemInfo } from '../../utils/myfunction.js'

const PLUGINS_ROOT = './plugins'
const MENU_IMAGE = './media/menu.jpg'

// ─── THUMBNAIL (read + resized once) ─────────────────────────────────────────
let cachedThumb = null

async function getThumb() {
  if (cachedThumb) return cachedThumb
  if (!fs.existsSync(MENU_IMAGE)) return null

  cachedThumb = await sharp(fs.readFileSync(MENU_IMAGE))
    .resize(300, 300, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 85 })
    .toBuffer()
  return cachedThumb
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const ICONS = {
  downloader: '⬇️',
  fun: '🎭',
  general: '🧭',
  group: '👥',
  owner: '👑',
  tools: '🛠️',
  user: '👤'
}
const iconOf = (cat) => ICONS[cat] || '📁'
const titleOf = (cat) => cat.charAt(0).toUpperCase() + cat.slice(1)

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date())
  )
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

// category folder → unique string commands (primary + aliases)
function collectCommands(plugins) {
  const menuData = new Map()
  const seen = new Set()

  for (const [pluginPath, module] of plugins.entries()) {
    const fn = module.default || module
    const rawCmd = fn.command || module.command
    if (!rawCmd) continue

    const parts = path.relative(PLUGINS_ROOT, pluginPath).split(path.sep)
    if (parts.length < 2) continue
    const category = parts[0].toLowerCase()

    for (const cmd of Array.isArray(rawCmd) ? rawCmd : [rawCmd]) {
      if (typeof cmd !== 'string' || !cmd.trim()) continue
      const name = cmd.trim().toLowerCase()
      if (seen.has(name)) continue
      seen.add(name)

      if (!menuData.has(category)) menuData.set(category, [])
      menuData.get(category).push(name)
    }
  }

  for (const list of menuData.values()) list.sort()
  return { menuData, categories: [...menuData.keys()].sort(), total: seen.size }
}

function buildBody({ m, config, sys, prefix, command, sub, menuData, categories, total }) {
  const number = m.senderNumber || String(m.sender || '').split('@')[0]
  const prefixText = config.prefix?.multi ? config.prefix.list.join(' ') : config.prefix?.single || prefix

  // all commands, grouped
  if (sub === 'all') {
    const blocks = categories.map(
      (cat) => `*${iconOf(cat)} ${titleOf(cat)}*\n${menuData.get(cat).map((c) => `${prefix}${c}`).join(' · ')}`
    )
    return { body: `*Semua perintah* — ${total}\n\n${blocks.join('\n\n')}\n\n_Kembali ke awal: ${prefix}${command}_` }
  }

  // one category
  if (sub) {
    if (!menuData.has(sub)) {
      return { error: `Kategori "${sub}" tidak ditemukan.\nKetik ${prefix}${command} untuk melihat kategori.` }
    }
    const cmds = menuData.get(sub)
    return {
      body:
        `*${iconOf(sub)} ${titleOf(sub)}* — ${cmds.length} perintah\n\n` +
        '```\n' + cmds.map((c) => `${prefix}${c}`).join('\n') + '\n```\n\n' +
        `_Kembali ke awal: ${prefix}${command}_`
    }
  }

  // home - CAPTION VERSI JEPANG, YANG LAIN GAK GUE UBAH
  const list = categories.map((cat) => `${iconOf(cat)} ${titleOf(cat)} · ${menuData.get(cat).length}`).join('\n')
  return {
    body:
      `hallo @${number}, ${greeting()} 🌅\n` +
      `i am a WhatsApp bot developed By -${config.ownerName}, The latest generation of script 2026!\n\n` +
      `『 ボット情報 • INFO BOT 』\n` +
      `◦ Name : ${config.botName} bots\n` +
      `◦ Owner : ${config.ownerName}\n` +
      `◦ Version : v${config.botVersion}\n` +
      `◦ developed : RyuZen\n` +
      `◦ Mode : Public\n` +
      `◦ Prefix : [ ${prefixText} ]\n` +
      `◦ Runtime : ${sys.uptime}\n` +
      `◦ Library : @shirokocode/shiroko-baileys\n\n` +

      `_Ketuk tombol di bawah untuk buka menu_`
  }
}

// ─── COMMAND ─────────────────────────────────────────────────────────────────
// ButtonV2 menu: the artwork is the thumbnail (location header), with a category list
// button and a status button underneath. Picking a category re-runs this command.
const handler = async (m, { conn, args, usedPrefix, command, plugins }) => {
  const config = getConfig()
  const sys = getSystemInfo()
  const sub = String(args[0] || '').toLowerCase()

  const { menuData, categories, total } = collectCommands(plugins)

  const result = buildBody({ m, config, sys, prefix: usedPrefix, command, sub, menuData, categories, total })
  if (result.error) return await m.reply(result.error)

  const rows = [
    {
      header: '✨ Ringkasan',
      title: 'Semua perintah',
      description: `${total} perintah dalam satu daftar`,
      id: `${usedPrefix}${command} all`
    },
    ...categories.map((cat) => ({
      header: `${iconOf(cat)} ${titleOf(cat)}`,
      title: titleOf(cat),
      description: `${menuData.get(cat).length} perintah`,
      id: `${usedPrefix}${command} ${cat}`
    }))
  ]

  const button = new ButtonV2(conn)
    .setTitle(`✦ ${config.botName}`)
    .setSubtitle('Asisten WhatsApp Kamu ^_^')
    .setBody(result.body)
    .setFooter(`Dibuat oleh ${config.ownerName}`)
    .setContextInfo({ mentionedJid: m.senderNumber ? [`${m.senderNumber}@s.whatsapp.net`] : [] })

  const thumb = await getThumb()
  if (thumb) button.setThumbnail(thumb)

  button.addRawButton({
    buttonId: 'menu',
    buttonText: { displayText: '☰ Buka Menu' },
    type: 1,
    nativeFlowInfo: {
      name: 'single_select',
      paramsJson: JSON.stringify({
        title: 'Pilih bagian menu',
        sections: [{ title: 'Kategori', rows }]
      })
    }
  })
  button.addButton(' Status', `${usedPrefix}stats`)

  return await button.send(m.chat, { quoted: m })
}

handler.help = ['menu']
handler.tags = ['general']
handler.command = ['menu']

export default handler