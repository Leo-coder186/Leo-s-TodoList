# TodoList — Express + JWT 认证待办事项应用

> 基于 Express 5 + Sequelize 6 + MySQL + JWT 的全栈 TodoList 应用，支持多用户数据隔离。

---

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 后端框架 | Express 5 | Node.js Web 框架 |
| ORM | Sequelize 6 | MySQL 对象关系映射 |
| 数据库 | MySQL 8 | 关系型数据库 |
| 认证 | JWT + bcryptjs | Token 认证 + 密码哈希 |
| 前端 | 原生 HTML + Tailwind CSS v4 + Axios | 单页应用（SPA） |

---

## 快速开始

### 前置条件

- Node.js ≥ 18
- MySQL 8.0+ 已启动

### 安装与运行

`ash
# 1. 进入项目目录
cd todo

# 2. 安装依赖
npm install

# 3. 配置环境变量（按需修改 .env 文件中的数据库连接）

# 4. 启动服务器（首次启动自动创建数据库表）
npm start
`

浏览器打开 http://localhost:3000

### 环境变量说明

.env 文件默认配置：

`env
JWT_SECRET=todo_app_secret_key_2026_change_this_in_production
JWT_EXPIRES_IN=7d
DB_NAME=todoSql
DB_USER=root
DB_PASS=123456
DB_HOST=localhost
`

> 首次启动会自动删除并重建 Users 和 Todos 两张表（force: true），确保旧数据不影响新表结构。

---

## 项目结构

`
todo/
  app.js                    # 应用入口：中间件、路由、模型关联、同步
  .env                      # 环境变量
  middleware/
    auth.js                 # JWT 验证中间件（401 拦截、注入 req.user）
  model/
    connect.js              # Sequelize 数据库连接
    userModel.js            # Users 表模型
    todoModel.js            # Todos 表模型（含 userId 外键）
  route/
    userRoute.js            # 认证路由（register / login / me）
    todoRoute.js            # Todo CRUD 路由（受 auth 保护）
  service/
    userService.js          # 用户业务逻辑
    todoService.js          # Todo 业务逻辑（按 userId 隔离数据）
  public/
    index.html              # 前端 SPA
  README.md
`

---

## API 接口文档

所有 Todo 接口需要 Authorization: Bearer <token> 请求头。

### 认证接口（无需 Token）

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| POST | /api/users/register | 注册新用户 | { "username": "xxx", "password": "xxx" } | { "message": "注册成功", "user": {...} } |
| POST | /api/users/login | 登录获取 Token | { "username": "xxx", "password": "xxx" } | { "token": "eyJ...", "user": {...} } |
| GET | /api/users/me | 获取当前用户信息（需 Token） | - | { "user": { "id", "username", "createdAt" } } |

### Todo CRUD 接口（均需 Token）

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| GET | /api/todos | 获取当前用户所有任务 | - | [...] |
| GET | /api/todos/:id | 获取单条任务 | - | {...} |
| POST | /api/todos | 创建新任务 | { "title": "xxx", "todoContent": "xxx" } | {...} |
| PUT | /api/todos/:id | 更新任务 | { "title"? , "todoContent"? , "isComplete"? } | {...} |
| DELETE | /api/todos/:id | 删除任务 | - | { "message": "删除成功" } |

---

## 数据模型

### Users 表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PK, AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| password | VARCHAR(255) | NOT NULL | bcrypt 哈希密文 |
| createdAt | DATETIME | - | 注册时间 |
| updatedAt | DATETIME | - | 更新时间 |

### Todos 表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PK, AUTO_INCREMENT | 任务 ID |
| userId | INTEGER | NOT NULL, FK to Users.id | 所属用户 |
| title | VARCHAR(255) | NOT NULL | 任务标题 |
| todoContent | TEXT | NULLABLE | 详细描述 |
| isComplete | BOOLEAN | DEFAULT false | 是否完成 |
| createdAt | DATETIME | - | 创建时间 |
| updatedAt | DATETIME | - | 更新时间 |

---

## 安全设计

- 密码存储: bcrypt 哈希（salt rounds=10），不存明文
- JWT 认证: 7 天过期，Authorization Bearer 头部传输
- 数据隔离: 所有 Todo 查询强制加上 userId 过滤，用户只能操作自己的数据
- 401 自动拦截: Token 过期/无效自动回到登录页
- SQL 注入防护: 全程使用 Sequelize 参数化查询
- 外键约束: 数据库层面保证 Todos.userId 参照 Users.id

---

## 请求流程示例

`
登录:
  POST /api/users/login
    1. User.findOne({ where: { username } })
    2. bcrypt.compare(password, hash)
    3. jwt.sign({ id, username }, JWT_SECRET, { expiresIn: '7d' })
    4. 返回 { token, user }

创建 Todo:
  POST /api/todos
    Header: Authorization: Bearer <token>
    1. auth 中间件: jwt.verify(token) -> req.user = { id, username }
    2. todoService.createTodo({ title, todoContent }, req.user.id)
    3. Todo.create({ title, todoContent, userId })
    4. 返回新创建的 todo

查询 Todo:
  GET /api/todos
    1. auth 中间件验证 Token -> req.user
    2. todoService.getAllTodos(req.user.id)
    3. Todo.findAll({ where: { userId: req.user.id }, order: [...] })
    4. 只返回当前用户的任务
`

---

## 开发命令

`ash
npm start        # 生产模式启动
npm run dev      # 开发模式（--watch 自动重启）
`

---
