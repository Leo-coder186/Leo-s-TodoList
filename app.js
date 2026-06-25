// ============================================================================
//  app.js — Express 5 + Sequelize TodoList 项目入口
// ============================================================================

// 第一步：环境变量（必须在所有 import 之前加载）
import 'dotenv/config'

import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

// 路由
import todoRoute from './route/todoRoute.js'
import userRoute from './route/userRoute.js'

// 数据库连接 + 模型
import sequelize from './model/connect.js'
import User from './model/userModel.js'
import Todo from './model/todoModel.js'

// ============================================================================
// 路径处理（ESM 没有 __dirname，手动算）
// ============================================================================
const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)

// ============================================================================
// 创建 Express 应用
// ============================================================================
const app = express()
const port = process.env.PORT || 3000

// ============================================================================
// 中间件
// ============================================================================
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// ============================================================================
// 路由挂载
// ============================================================================
app.use('/api/todos', todoRoute)   // 受保护的 CRUD（路由内部已加 auth 中间件）
app.use('/api/users', userRoute)   // 公开路由：注册、登录；受保护：GET /me

// ============================================================================
// 全局错误处理
// ============================================================================
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message)
  res.status(500).json({ error: '服务器内部错误', message: err.message })
})

// ============================================================================
// 模型关联
// ============================================================================
User.hasMany(Todo, { foreignKey: 'userId' })
Todo.belongsTo(User, { foreignKey: 'userId' })

// ============================================================================
// 启动：先删旧表（避免 migrate 失败）+ 同步，再监听端口
// ============================================================================
async function start() {
  try {
    // 先强制重建表（解决旧 Todos 表缺 userId 列导致的 alter 失败问题）
    // 注意：force: true 会 DROP TABLE 再 CREATE，生产环境请用迁移脚本
    await sequelize.sync({ force: true })
    console.log('Database synced (force)')

    app.listen(port, () => {
      console.log('Server running at http://localhost:' + port)
    })
  } catch (err) {
    console.error('Startup failed:', err.message)
    process.exit(1)
  }
}

start()
