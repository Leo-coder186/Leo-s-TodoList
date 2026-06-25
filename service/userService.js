import bcrypt from 'bcryptjs'
import User from '../model/userModel.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

export default class UserService {

  async register({ username, password }) {
    if (!username || !password) {
      throw new Error('用户名和密码不能为空')
    }

    const trimmed = username.trim()
    if (trimmed.length < 2 || trimmed.length > 50) {
      throw new Error('用户名需要 2-50 个字符')
    }
    if (password.length < 6) {
      throw new Error('密码至少需要 6 个字符')
    }

    const existing = await User.findOne({ where: { username: trimmed } })
    if (existing) {
      throw new Error('该用户名已被注册')
    }

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({
      username: trimmed,
      password: hashed
    })

    return { id: user.id, username: user.username }
  }

  async login(username, password) {
    if (!username || !password) {
      throw new Error('用户名和密码不能为空')
    }

    const user = await User.findOne({ where: { username } })
    if (!user) {
      throw new Error('用户名或密码错误')
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      throw new Error('用户名或密码错误')
    }

    const secret = process.env.JWT_SECRET || 'todo_app_secret_key_2026'
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d'

    const token = jwt.sign(
      { id: user.id, username: user.username },
      secret,
      { expiresIn }
    )

    return {
      token,
      user: { id: user.id, username: user.username }
    }
  }

  async getMe(userId) {
    const user = await User.findByPk(userId, { attributes: ['id', 'username', 'createdAt'] })
    if (!user) {
      throw new Error('用户不存在')
    }
    return user
  }
}
