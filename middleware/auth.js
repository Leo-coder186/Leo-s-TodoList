
/*
 * ============================================================================
 *  auth.js — JWT 认证中间件（"门卫 / 保镖"）
 * ============================================================================
 *
 *  这个中间件的作用：检查来的人是不是"自己人"（已登录用户）
 *
 *  工作流程：
 *    1. 从请求头（Authorization header）里取出 Token
 *    2. 用 JWT_SECRET 验证 Token 是不是我们签发的
 *    3. 验证成功 → 把用户信息注入 req.user → 放行 next()
 *    4. 验证失败 → 返回 401 "你还没登录！"
 *
 *  每个需要登录才能访问的路由，都要加上这个中间件。
 *  就像办公楼的门禁：刷卡 → 验证 → 开门 / 报警 🚨
 *
 *  Token 长什么样？
 *    前端在请求头里写：Authorization: Bearer <一大串乱码>
 *    中间件拆出"一大串乱码"那部分来验证
 */
import dotenv from 'dotenv'
dotenv.config()

import jwt from 'jsonwebtoken'

// 从环境变量读取密钥，如果没有就用一个默认值（仅开发环境用）
const JWT_SECRET = process.env.JWT_SECRET || 'todo_app_secret_key_2026'

const auth = (req, res, next) => {
  try {
    // 第一步：从请求头里拿出 Authorization
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // 没带 Token 或者格式不对 → 401
      return res.status(401).json({ error: '请先登录' })
    }

    // 第二步：把 "Bearer " 前缀去掉，只保留 Token 本身
    const token = authHeader.split(' ')[1]

    // 第三步：用密钥验证 Token
    // jwt.verify() 会检查 Token 是否被篡改、是否过期
    // 如果验证失败会抛出错误，被下面的 catch 捕获
    const decoded = jwt.verify(token, JWT_SECRET)
    // decoded 长这样：{ id: 1, username: 'zhangsan', iat: ..., exp: ... }

    // 第四步：把解析出的用户信息挂在 req 上
    // 这样后面的路由处理函数就能通过 req.user 知道"是谁在操作"
    req.user = {
      id: decoded.id,
      username: decoded.username
    }

    // 第五步：放行！去下一个中间件或路由处理函数
    next()

  } catch (err) {
    // 区分错误类型，给前端更清晰的提示
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: '登录已过期，请重新登录' })
    }
    return res.status(401).json({ error: '无效的登录凭证' })
  }
}

export default auth
