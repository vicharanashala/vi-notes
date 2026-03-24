import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dataDir = path.resolve(__dirname, '../data')
const usersFile = path.join(dataDir, 'users.json')
const draftsFile = path.join(dataDir, 'drafts.json')

async function ensureFile(filePath, fallback) {
  try {
    await fs.access(filePath)
  } catch {
    await fs.writeFile(filePath, JSON.stringify(fallback, null, 2), 'utf8')
  }
}

export async function initStore() {
  await fs.mkdir(dataDir, { recursive: true })
  await ensureFile(usersFile, [])
  await ensureFile(draftsFile, {})
}

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, 'utf8')
  return JSON.parse(raw)
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), 'utf8')
}

export async function findUserByEmail(email) {
  const users = await readJson(usersFile)
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase())
}

export async function findUserById(id) {
  const users = await readJson(usersFile)
  return users.find((user) => user.id === id)
}

export async function createUser(user) {
  const users = await readJson(usersFile)
  users.push(user)
  await writeJson(usersFile, users)
  return user
}

export async function getDraftByUserId(userId) {
  const drafts = await readJson(draftsFile)
  return drafts[userId] ?? ''
}

export async function saveDraftByUserId(userId, text) {
  const drafts = await readJson(draftsFile)
  drafts[userId] = text
  await writeJson(draftsFile, drafts)
  return text
}
