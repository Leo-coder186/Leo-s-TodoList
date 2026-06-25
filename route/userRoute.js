import express from 'express'
import userService from '../service/userService.js'
import auth from '../middleware/auth.js'

const userRouter = express.Router()
const svc = new userService()

userRouter.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body
    const user = await svc.register({ username, password })
    res.status(201).json({ message: '注册成功', user })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

userRouter.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    const result = await svc.login(username, password)
    res.status(200).json(result)
  } catch (error) {
    res.status(401).json({ error: error.message })
  }
})

userRouter.get('/me', auth, async (req, res) => {
  try {
    const user = await svc.getMe(req.user.id)
    res.status(200).json({ user })
  } catch (error) {
    res.status(404).json({ error: error.message })
  }
})

export default userRouter
