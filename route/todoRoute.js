import express from 'express'
import TodoService from '../service/todoService.js'
import auth from '../middleware/auth.js'

const router = express.Router()
const todoService = new TodoService()

// 所有 CRUD 端点受 auth 中间件保护
router.use(auth)

// GET / — 获取当前用户所有待办事项
router.get('/', async (req, res) => {
  try {
    const todos = await todoService.getAllTodos(req.user.id)
    res.status(200).json(todos)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /:id — 获取单条待办事项
router.get('/:id', async (req, res) => {
  try {
    const todo = await todoService.getTodoById(req.params.id, req.user.id)
    if (!todo) {
      return res.status(404).json({ error: '待办事项不存在' })
    }
    res.status(200).json(todo)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST / — 创建新待办事项
router.post('/', async (req, res) => {
  try {
    const { title, todoContent } = req.body
    if (!title || !title.trim()) {
      return res.status(400).json({ error: '标题不能为空' })
    }
    const todo = await todoService.createTodo(
      { title: title.trim(), todoContent },
      req.user.id
    )
    res.status(201).json(todo)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /:id — 更新待办事项
router.put('/:id', async (req, res) => {
  try {
    const todo = await todoService.updateTodo(req.params.id, req.user.id, req.body)
    if (!todo) {
      return res.status(404).json({ error: '待办事项不存在' })
    }
    res.status(200).json(todo)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /:id — 删除待办事项
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await todoService.deleteTodo(req.params.id, req.user.id)
    if (!deleted) {
      return res.status(404).json({ error: '待办事项不存在' })
    }
    res.status(200).json({ message: '删除成功' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
