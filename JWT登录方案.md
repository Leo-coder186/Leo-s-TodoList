# JWT 登录/注册功能 — 实施方案

> 本文档描述如何为现有的 Express 5 + Sequelize 6 + MySQL TodoList 项目添加完整的 JWT 身份验证系统。

## 一、项目背景

当前 TodoList 项目没有任何用户概念：所有任务全局共享，任何人访问 `http://localhost:3000` 都能看到、操作所有待办事项。需要实现多用户隔离。

## 二、整体架构

```
用戶端（浏览器）
    │
    │  JWT Token 放在 Authorization 头
    │  每次请求自动携带
    ▼
Express 服务器 (app.js)
    │
    ├── /api/auth/*     → authRoute.js (认证路由：注册、登录、获取当前用户)
    │
    ├── middleware/auth.js → JWT 验证中间件（守卫）
    │   验证 Token 有效性
    │   注入 req.user = { id, username }
    │
    ├── /api/todos/*    → todoRoute.js (受保护的路由)
    │   auth 中间件保护
    │   所有查询自动带上 userId 过滤
    │   只能看到/操作自己的数据
    │
    └── 数据库 (MySQL)
         ├── Users 表 (userModel.js)
         │    id, username, password(bcrypt 哈希)
         │
         └── Todos 表 (todoModel.js)
              id, title, todoContent, isComplete, userId
              userId 外键关联 Users 表
```

## 三、新增/修改文件清单

### 3.1 新增文件

| # | 文件 | 说明 |
|---|------|------|
| 1 | `model/userModel.js` | User 模型：username (STRING, unique)、password (STRING, bcrypt 哈希) |
| 2 | `model/todoModel.js` | 在现有字段中添加 `userId` (INTEGER, NOT NULL, 外键关联 Users) |
| 3 | `service/userService.js` | UserService 类：register() 注册、login() 登录、getMe() 获取当前用户 |
| 4 | `middleware/auth.js` | JWT 验证中间件：验证 Bearer Token、注入 req.user |
| 5 | `route/authRoute.js` | 认证路由：POST /api/auth/register、POST /api/auth/login、GET /api/auth/me |
| 6 | `route/todoRoute.js` | Todo 路由添加 auth 中间件保护，所有端点从 req.user.id 获取 userId，传递给 service 方法 |
| 7 | `service/todoService.js` | 所有方法加入 userId 参数，查询/操作只过滤当前用户的数据 |
| 8 | `.env` | JWT_SECRET、JWT_EXPIRES_IN、DB_NAME、DB_USER、DB_PASS |
| 9 | `package.json` | 新增依赖：bcryptjs、jsonwebtoken、dotenv |
| 10 | `public/index.html` | 前端添加登录/注册 UI、Token 管理、Axios 拦截器、401 处理 |

### 3.2 修改文件

| # | 文件 | 改动说明 |
|---|------|----------|
| 1 | `package.json` | 新增 bcryptjs、jsonwebtoken、dotenv 三个依赖 |
| 2 | `.env` | 编辑：添加 JWT_SECRET、JWT_EXPIRES_IN |
| 3 | `model/connect.js` | (可选) 数据库凭据改为从环境变量读取 |
| 4 | `app.js` | 入口文件修改：① 最顶部加 `import 'dotenv/config'`；② 引入新模块挂载；③ 建立模型关联（sync 之前）；④ 数据迁移处理；⑤ 全局错误处理 |
| 5 | `public/index.html` | 前端改造：登录/注册容器 + 切换；Token/localStorage 管理；Axios 拦截器 + 401 响应处理；登出函数 |

## 四、实施步骤（严格顺序）

| 步骤 | 操作 | 文件 | 说明 |
|------|------|------|------|
| 1 | 安装依赖 | — | `npm install bcryptjs jsonwebtoken dotenv` |
| 2 | 配置环境变量 | `.env` | `JWT_SECRET=xxx`、`JWT_EXPIRES_IN=7d` |
| 3 | 加载 dotenv | `app.js` | 最顶部添加 `import 'dotenv/config'` |
| 4 | 新增 User 模型 | `model/userModel.js` | 新建：定义 Users 表 |
| 5 | 修改 Todo 模型 | `model/todoModel.js` | 在现有字段中加 `userId` 外键 |
| 6 | 新增 auth 中间件 | `middleware/auth.js` | 新建：JWT 验证守卫 |
| 7 | 新增 userService | `service/userService.js` | 新建：注册/登录/获取当前用户 |
| 8 | 新增 authRoute | `route/authRoute.js` | 新建：认证路由端点 |
| 9 | 修改 todoRoute | `route/todoRoute.js` | 添加 auth 中间件保护所有端点 |
| 10 | 修改 todoService | `service/todoService.js` | 所有方法加 userId 参数过滤 |
| 11 | 挂载 auth 路由 | `app.js` | `app.use('/api/auth', authRoute)` |
| 12 | 改造 todoService | `service/todoService.js` | 所有方法加入 userId |
| 13 | 关联模型 | `app.js` | sync 之前：`User.hasMany(Todo)` + `Todo.belongsTo(User)` |
| 14 | 数据迁移 | `app.js` | sync 前清理旧 Todos 表 |
| 15 | 前端改造 | `public/index.html` | 登录/注册容器 + Todo 主容器切换 |

## 五、验证方案

改完后端所有代码和前端后：

1. `npm start`（或 `npm run dev`）启动服务器
2. 打开浏览器 `http://localhost:3000`
3. 注册一个新账号
4. 用新账号登录
5. 创建一条 Todo
6. 验证只能看到自己的数据
7. 退出登录
8. 注册另一个账号
9. 验证数据隔离
