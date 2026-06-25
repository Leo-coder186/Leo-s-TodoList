import Todo from '../model/todoModel.js'

export default class TodoService {

  async getAllTodos(userId) {
    return await Todo.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    })
  }

  async getTodoById(id, userId) {
    return await Todo.findOne({ where: { id, userId } })
  }

  async createTodo(todoData, userId) {
    return await Todo.create({ title: todoData.title, todoContent: todoData.todoContent, userId })
  }

  async updateTodo(id, userId, updateData) {
    const todo = await Todo.findOne({ where: { id, userId } })
    if (!todo) return null

    const fieldsToUpdate = {}
    if (updateData.title !== undefined) fieldsToUpdate.title = updateData.title
    if (updateData.todoContent !== undefined) fieldsToUpdate.todoContent = updateData.todoContent
    if (updateData.isComplete !== undefined) fieldsToUpdate.isComplete = updateData.isComplete
    await todo.update(fieldsToUpdate)
    return await Todo.findOne({ where: { id, userId } })
  }

  async deleteTodo(id, userId) {
    const todo = await Todo.findOne({ where: { id, userId } })
    if (!todo) return null
    await todo.destroy()
    return true
  }
}
