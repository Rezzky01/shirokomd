// Credits
// Creator 1: kyuu
// Creator 2: RyuZen
// Project: Hsin Asistent
// WhatsApp Channel: https://whatsapp.com/channel/0029Vb96s5LCHDyl8NQpXy1q
// GitHub: https://github.com/shirokocode

import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

const directory = path.resolve('./database')
fs.mkdirSync(directory, { recursive: true })
const db = new Database(path.join(directory, 'rpg.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT DEFAULT '',
    limit_count INTEGER DEFAULT 25,
    exp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 0,
    role TEXT DEFAULT 'Beginner',
    premium INTEGER DEFAULT 0,
    premium_time INTEGER DEFAULT 0,
    registered INTEGER DEFAULT 0,
    reg_time INTEGER DEFAULT 0,
    balance INTEGER DEFAULT 0,
    bank INTEGER DEFAULT 0,
    total_earned INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    last_daily INTEGER DEFAULT 0,
    daily_streak INTEGER DEFAULT 0,
    last_work INTEGER DEFAULT 0,
    last_beg INTEGER DEFAULT 0,
    health INTEGER DEFAULT 100,
    max_health INTEGER DEFAULT 100,
    stamina INTEGER DEFAULT 100,
    max_stamina INTEGER DEFAULT 100,
    attack INTEGER DEFAULT 10,
    defense INTEGER DEFAULT 5,
    job TEXT DEFAULT 'novice',
    equipped_weapon TEXT DEFAULT '',
    equipped_armor TEXT DEFAULT '',
    last_hunt INTEGER DEFAULT 0,
    last_adventure INTEGER DEFAULT 0,
    last_dungeon INTEGER DEFAULT 0,
    last_boss INTEGER DEFAULT 0,
    rpg_wins INTEGER DEFAULT 0,
    rpg_losses INTEGER DEFAULT 0,
    boss_kills INTEGER DEFAULT 0,
    dungeon_floor INTEGER DEFAULT 1,
    data TEXT DEFAULT '{}'
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount INTEGER NOT NULL,
    balance_after INTEGER DEFAULT 0,
    target_id TEXT DEFAULT '',
    description TEXT DEFAULT '',
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    count INTEGER DEFAULT 1,
    durability INTEGER DEFAULT 100,
    extra TEXT DEFAULT '{}',
    UNIQUE(user_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS quests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    progress INTEGER DEFAULT 0,
    target INTEGER DEFAULT 1,
    completed INTEGER DEFAULT 0,
    claimed INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL,
    UNIQUE(user_id, quest_id)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    achievement_id TEXT NOT NULL,
    unlocked_at INTEGER NOT NULL,
    UNIQUE(user_id, achievement_id)
  );

  CREATE INDEX IF NOT EXISTS idx_rpg_transactions_user ON transactions(user_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_rpg_inventory_user ON inventory(user_id);
  CREATE INDEX IF NOT EXISTS idx_rpg_users_registered ON users(registered);
`)

const cleanNumber = (value) => String(value || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')
const parseData = (value) => {
  try { return JSON.parse(value || '{}') } catch { return {} }
}
const userRow = (row) => row ? ({ ...row, data: parseData(row.data) }) : null
const getRawUser = db.prepare('SELECT * FROM users WHERE id = ?')
const userCache = new Map()
const insertTransaction = db.prepare(`
  INSERT INTO transactions (user_id, type, category, amount, balance_after, target_id, description, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`)

function addTransaction(userId, type, category, amount, balanceAfter, targetId = '', description = '') {
  insertTransaction.run(userId, type, category, amount, balanceAfter, targetId, description, Date.now())
}

function updateUser(userId, fields = {}) {
  const id = cleanNumber(userId)
  if (!id || !fields || typeof fields !== 'object') return false
  const allowed = new Set([
    'name','limit_count','exp','level','role','premium','premium_time','registered','reg_time',
    'balance','bank','total_earned','total_spent','last_daily','daily_streak','last_work','last_beg',
    'health','max_health','stamina','max_stamina','attack','defense','job','equipped_weapon',
    'equipped_armor','last_hunt','last_adventure','last_dungeon','last_boss','rpg_wins',
    'rpg_losses','boss_kills','dungeon_floor','data'
  ])
  const entries = Object.entries(fields).filter(([key]) => allowed.has(key))
  if (!entries.length) return false
  const values = entries.map(([key, value]) => key === 'data' ? JSON.stringify(value ?? {}) : value)
  const assignments = entries.map(([key]) => `${key} = ?`).join(', ')
  db.prepare(`UPDATE users SET ${assignments} WHERE id = ?`).run(...values, id)
  const cached = userCache.get(id)
  if (cached) {
    for (const [key, value] of entries) {
      cached[key] = key === 'data' ? (value ?? {}) : value
    }
  }
  return true
}

function ensureUser(userId, name = '') {
  const id = cleanNumber(userId)
  if (!id) return null
  let user = getRawUser.get(id)
  if (!user) {
    db.prepare(`
      INSERT INTO users (id, name, registered, reg_time, data)
      VALUES (?, ?, 0, 0, '{}')
    `).run(id, name || '')
    user = getRawUser.get(id)
  }
  return userRow(user)
}

function addBalance(userId, amount, reason = '', targetId = '') {
  const id = cleanNumber(userId)
  const qty = Math.floor(Number(amount) || 0)
  if (!id || qty <= 0) return getBalance(id)
  const user = ensureUser(id)
  const next = (user.balance || 0) + qty
  updateUser(id, { balance: next, total_earned: (user.total_earned || 0) + qty })
  addTransaction(id, 'credit', 'balance', qty, next, targetId, reason)
  return next
}

function deductBalance(userId, amount, reason = '', targetId = '') {
  const id = cleanNumber(userId)
  const qty = Math.floor(Number(amount) || 0)
  if (!id || qty <= 0) return { success: false, reason: 'invalid_amount' }
  const user = getUser(id)
  if (!user || (user.balance || 0) < qty) return { success: false, reason: 'insufficient_balance', currentBalance: user?.balance || 0 }
  const next = user.balance - qty
  updateUser(id, { balance: next, total_spent: (user.total_spent || 0) + qty })
  addTransaction(id, 'debit', 'balance', qty, next, targetId, reason)
  return { success: true, balance: next, deducted: qty }
}

function getBalance(userId) {
  return getUser(userId)?.balance || 0
}

function addLimit(userId, amount, reason = '', targetId = '') {
  const id = cleanNumber(userId)
  const qty = Math.floor(Number(amount) || 0)
  if (!id || qty <= 0) return getLimit(id)
  const user = ensureUser(id)
  const next = (user.limit_count || 0) + qty
  updateUser(id, { limit_count: next })
  addTransaction(id, 'credit', 'limit', qty, next, targetId, reason)
  return next
}

function getLimit(userId) {
  return getUser(userId)?.limit_count || 0
}

function getUser(userId) {
  const id = cleanNumber(userId)
  if (!id) return null
  const row = getRawUser.get(id)
  if (!row) return null
  const cached = userCache.get(id)
  if (cached && cached.__loadedAt === row.reg_time + ':' + row.balance + ':' + row.exp + ':' + row.level) return cached
  const data = parseData(row.data)
  const user = { ...row, ...data, data, __id: id }
  Object.defineProperty(user, '__loadedAt', { value: row.reg_time + ':' + row.balance + ':' + row.exp + ':' + row.level, writable: true, enumerable: false })
  userCache.set(id, user)
  return user
}

function withTransaction(callback) {
  if (typeof callback !== 'function') {
    throw new TypeError('withTransaction expects a synchronous callback')
  }

  const transaction = db.transaction(() => {
    const result = callback()
    if (result && typeof result.then === 'function') {
      throw new TypeError('RPG database transactions must be synchronous')
    }
    return result
  })

  try {
    return transaction()
  } catch (error) {
    // Database changes are rolled back by better-sqlite3. Clear cached rows too,
    // otherwise in-memory user data could disagree with the rolled-back database.
    userCache.clear()
    throw error
  }
}

function saveCachedUsers() {
  const columns = [
    'name','limit_count','exp','level','role','premium','premium_time','registered','reg_time',
    'balance','bank','total_earned','total_spent','last_daily','daily_streak','last_work','last_beg',
    'health','max_health','stamina','max_stamina','attack','defense','job','equipped_weapon',
    'equipped_armor','last_hunt','last_adventure','last_dungeon','last_boss','rpg_wins',
    'rpg_losses','boss_kills','dungeon_floor'
  ]
  const updateRow = db.prepare(`UPDATE users SET ${columns.map((key) => `${key} = @${key}`).join(', ')}, data = @data WHERE id = @id`)
  for (const [id, user] of userCache) {
    const data = { ...(user.data || {}) }
    for (const key of Object.keys(user)) {
      if (!columns.includes(key) && !['id','data','__id'].includes(key)) data[key] = user[key]
    }
    const values = { id, data: JSON.stringify(data) }
    for (const key of columns) values[key] = user[key] ?? (key === 'name' ? '' : 0)
    updateRow.run(values)
  }
  return true
}

const databaseApi = {
  db,
  save() { return saveCachedUsers() },
  withTransaction,
  getUser,
  updateUser,
  isRegistered(userId) { return getUser(userId)?.registered === 1 },
  registerUser(userId, name = '') {
    const id = cleanNumber(userId)
    if (!id) return { success: false, reason: 'invalid_user' }

    // Keep the RPG's own resource economy separate from Hsin's bot-wide features.
    // These are starting resources for the game, not a restriction on bot commands.
    const toAmount = (value, fallback) => {
      const parsed = Number(value)
      return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : fallback
    }
    const startingLimit = toAmount(global.settings?.registration?.startingLimit, 25)
    const startingBalance = toAmount(global.settings?.registration?.startingBalance, 10000)
    const startingExp = toAmount(global.settings?.registration?.startingExp, 100)
    const finalName = String(name || '').trim().slice(0, 35) || 'Player'
    const registrationBonuses = [
      { key: 'limit', category: 'limit', amount: startingLimit, description: 'Bonus Registrasi Akun' },
      { key: 'balance', category: 'balance', amount: startingBalance, description: 'Bonus Modal Awal Registrasi' },
      { key: 'exp', category: 'exp', amount: startingExp, description: 'Bonus EXP Registrasi Akun' }
    ]

    return withTransaction(() => {
      let existing = getUser(id)
      const now = Date.now()

      if (existing?.registered === 1) {
        // Older migration builds marked the account registered before daftar.js
        // crashed while reading the missing `bonuses` result. Repair only rewards
        // whose ledger entry is absent, so rerunning .daftar cannot duplicate them.
        const hasBonus = db.prepare(
          'SELECT 1 FROM transactions WHERE user_id = ? AND description = ? LIMIT 1'
        )
        const missing = registrationBonuses.filter((bonus) => !hasBonus.get(id, bonus.description))

        if (!missing.length) {
          return { success: false, reason: 'already_registered', user: existing }
        }

        const granted = { limit: 0, balance: 0, exp: 0 }
        for (const bonus of missing) {
          if (bonus.key === 'limit') {
            const next = (existing.limit_count || 0) + bonus.amount
            updateUser(id, { limit_count: next })
            addTransaction(id, 'credit', bonus.category, bonus.amount, next, '', bonus.description)
            granted.limit = bonus.amount
          } else if (bonus.key === 'balance') {
            const next = (existing.balance || 0) + bonus.amount
            updateUser(id, { balance: next, total_earned: (existing.total_earned || 0) + bonus.amount })
            addTransaction(id, 'credit', bonus.category, bonus.amount, next, '', bonus.description)
            granted.balance = bonus.amount
          } else {
            const next = (existing.exp || 0) + bonus.amount
            updateUser(id, { exp: next, level: Math.floor(next / 500) })
            addTransaction(id, 'credit', bonus.category, bonus.amount, next, '', bonus.description)
            granted.exp = bonus.amount
          }
          existing = getUser(id)
        }

        return { success: true, user: getUser(id), bonuses: granted, repaired: true }
      }

      // Match Rubby's original first-registration behavior for a new/unregistered
      // account: initialize the starting resources, then write their ledger entries.
      if (!existing) existing = ensureUser(id, finalName)
      updateUser(id, {
        name: finalName,
        registered: 1,
        reg_time: now,
        limit_count: startingLimit,
        balance: startingBalance,
        total_earned: startingBalance,
        exp: startingExp,
        level: Math.floor(startingExp / 500)
      })

      addTransaction(id, 'credit', 'limit', startingLimit, startingLimit, '', 'Bonus Registrasi Akun')
      addTransaction(id, 'credit', 'balance', startingBalance, startingBalance, '', 'Bonus Modal Awal Registrasi')
      addTransaction(id, 'credit', 'exp', startingExp, startingExp, '', 'Bonus EXP Registrasi Akun')

      return {
        success: true,
        user: getUser(id),
        bonuses: { limit: startingLimit, balance: startingBalance, exp: startingExp }
      }
    })
  },
  unregUser(userId) {
    const id = cleanNumber(userId)
    if (!id) return { success: false, reason: 'invalid_user' }
    const result = db.prepare('UPDATE users SET registered = 0, reg_time = 0 WHERE id = ?').run(id)
    return result.changes ? { success: true } : { success: false, reason: 'user_not_found' }
  },
  isPremium(userId) {
    const user = getUser(userId)
    if (!user || user.premium !== 1) return false
    if (user.premium_time > 0 && Date.now() > user.premium_time) {
      updateUser(userId, { premium: 0, premium_time: 0 })
      return false
    }
    return true
  },
  getLimit,
  hasLimit(userId, amount = 1) { return getLimit(userId) >= Math.max(0, Number(amount) || 0) },
  addLimit,
  deductLimit(userId, amount = 1, reason = '', targetId = '') {
    const id = cleanNumber(userId), qty = Math.max(0, Math.floor(Number(amount) || 0))
    const user = getUser(id)
    if (!user) return { success: false, reason: 'user_not_found' }
    if (user.limit_count < qty) return { success: false, reason: 'insufficient_limit', limit: user.limit_count }
    const next = user.limit_count - qty
    updateUser(id, { limit_count: next })
    addTransaction(id, 'debit', 'limit', qty, next, targetId, reason)
    return { success: true, limit: next, deducted: qty }
  },
  setLimit(userId, amount, reason = '') {
    const id = cleanNumber(userId), qty = Math.max(0, Math.floor(Number(amount) || 0))
    if (!id) return 0
    const user = ensureUser(id), delta = qty - (user.limit_count || 0)
    updateUser(id, { limit_count: qty })
    if (delta) addTransaction(id, delta > 0 ? 'credit' : 'debit', 'limit', Math.abs(delta), qty, '', reason)
    return qty
  },
  getBalance,
  hasBalance(userId, amount = 1) { return getBalance(userId) >= Math.max(0, Number(amount) || 0) },
  addBalance,
  deductBalance,
  setBalance(userId, amount, reason = '') {
    const id = cleanNumber(userId), qty = Math.max(0, Math.floor(Number(amount) || 0))
    if (!id) return 0
    const user = ensureUser(id), delta = qty - (user.balance || 0)
    updateUser(id, { balance: qty })
    if (delta) addTransaction(id, delta > 0 ? 'credit' : 'debit', 'balance', Math.abs(delta), qty, '', reason)
    return qty
  },
  transferBalance(senderId, recipientId, amount, taxRate = 0.05, reason = 'Transfer Saldo') {
    const sender = cleanNumber(senderId), recipient = cleanNumber(recipientId), qty = Math.floor(Number(amount) || 0)
    if (!sender || !recipient) return { success: false, reason: 'invalid_target' }
    if (sender === recipient) return { success: false, reason: 'self_transfer' }
    if (qty <= 0) return { success: false, reason: 'invalid_amount' }
    const from = getUser(sender), to = getUser(recipient)
    if (!from || !to) return { success: false, reason: 'user_not_found' }
    if ((from.balance || 0) < qty) return { success: false, reason: 'insufficient_balance', currentBalance: from.balance }
    const tax = Math.floor(qty * taxRate), net = qty - tax
    updateUser(sender, { balance: from.balance - qty, total_spent: (from.total_spent || 0) + qty })
    updateUser(recipient, { balance: (to.balance || 0) + net, total_earned: (to.total_earned || 0) + net })
    addTransaction(sender, 'debit', 'transfer', qty, from.balance - qty, recipient, reason)
    addTransaction(recipient, 'credit', 'transfer', net, (to.balance || 0) + net, sender, reason)
    return { success: true, amount: qty, tax, netReceive: net, senderBalance: from.balance - qty }
  },
  addExp(userId, amount) {
    const id = cleanNumber(userId), qty = Math.max(0, Math.floor(Number(amount) || 0))
    const user = getUser(id)
    if (!user) return false
    const exp = (user.exp || 0) + qty
    updateUser(id, { exp, level: Math.floor(exp / 500) })
    return true
  },
  getTransactions(userId, limit = 10) {
    const id = cleanNumber(userId)
    if (!id) return []
    return db.prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY id DESC LIMIT ?').all(id, Math.max(1, Math.floor(Number(limit) || 10)))
  },
  addTransaction,
  getInventory(userId) {
    const id = cleanNumber(userId)
    return id ? db.prepare('SELECT * FROM inventory WHERE user_id = ? AND count > 0 ORDER BY type, item_id').all(id) : []
  },
  getItem(userId, itemId) {
    const id = cleanNumber(userId)
    return id && itemId ? db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_id = ?').get(id, itemId) || null : null
  },
  addItem(userId, itemId, name, type, count = 1, durability = 100, extra = {}) {
    const id = cleanNumber(userId), qty = Math.max(1, Math.floor(Number(count) || 1))
    if (!id || !itemId) return false
    db.prepare(`
      INSERT INTO inventory (user_id, item_id, name, type, count, durability, extra)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, item_id) DO UPDATE SET count = inventory.count + excluded.count
    `).run(id, itemId, name, type, qty, durability, JSON.stringify(extra || {}))
    return true
  },
  removeItem(userId, itemId, count = 1) {
    const id = cleanNumber(userId), qty = Math.max(1, Math.floor(Number(count) || 1))
    const item = this.getItem(id, itemId)
    if (!item || item.count < qty) return false
    if (item.count === qty) db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ?').run(id, itemId)
    else db.prepare('UPDATE inventory SET count = count - ? WHERE user_id = ? AND item_id = ?').run(qty, id, itemId)
    return true
  },
  getLeaderboard(category = 'balance', limit = 10) {
    const cols = { balance: 'balance', level: 'level', exp: 'exp', wins: 'rpg_wins', boss: 'boss_kills' }
    const col = cols[category] || 'balance'
    return db.prepare(`SELECT id, name, balance, limit_count, level, exp, role, rpg_wins, boss_kills FROM users WHERE registered = 1 ORDER BY ${col} DESC LIMIT ?`).all(Math.max(1, Math.floor(Number(limit) || 10)))
  },
  getQuests(userId) {
    const id = cleanNumber(userId)
    return id ? db.prepare('SELECT * FROM quests WHERE user_id = ? ORDER BY id').all(id) : []
  },
  updateQuestProgress(userId, questId, increment = 1, target = 1) {
    const id = cleanNumber(userId)
    if (!id || !questId) return false
    const row = db.prepare('SELECT * FROM quests WHERE user_id = ? AND quest_id = ?').get(id, questId)
    const now = Date.now()
    if (row) {
      if (row.claimed) return false
      const progress = Math.min(row.target || target, (row.progress || 0) + increment)
      db.prepare('UPDATE quests SET progress = ?, target = ?, completed = ? WHERE user_id = ? AND quest_id = ?').run(progress, target, progress >= target ? 1 : 0, id, questId)
    } else {
      const progress = Math.min(target, increment)
      db.prepare('INSERT INTO quests (user_id, quest_id, progress, target, completed, claimed, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)').run(id, questId, progress, target, progress >= target ? 1 : 0, now)
    }
    return true
  },
  claimQuest(userId, questId) {
    const id = cleanNumber(userId)
    const row = id && questId ? db.prepare('SELECT * FROM quests WHERE user_id = ? AND quest_id = ?').get(id, questId) : null
    if (!row || !row.completed || row.claimed) return false
    db.prepare('UPDATE quests SET claimed = 1 WHERE user_id = ? AND quest_id = ?').run(id, questId)
    return true
  },
  getAchievements(userId) {
    const id = cleanNumber(userId)
    return id ? db.prepare('SELECT achievement_id, unlocked_at FROM achievements WHERE user_id = ? ORDER BY id').all(id) : []
  },
  unlockAchievement(userId, achievementId) {
    const id = cleanNumber(userId)
    if (!id || !achievementId) return false
    const result = db.prepare('INSERT OR IGNORE INTO achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)').run(id, achievementId, Date.now())
    return result.changes > 0
  }
}

export default databaseApi
