import * as taskService from '../services/taskService.js';

export async function getTasks(req, res) {
  const result = await taskService.getTasks(req.user.userId, req.query);

  res.status(200).json({
    message: 'Tasks retrieved successfully',
    data: result,
  });
}

export async function createTask(req, res) {
  const task = await taskService.createTask(req.user.userId, req.body);

  res.status(201).json({
    message: 'Task created successfully',
    data: task,
  });
}

export async function getTaskById(req, res) {
  const task = await taskService.getTaskById(req.user.userId, req.params.id);

  res.status(200).json({
    message: 'Task retrieved successfully',
    data: task,
  });
}

export async function updateTask(req, res) {
  const task = await taskService.updateTask(
    req.user.userId,
    req.params.id,
    req.body
  );

  res.status(200).json({
    message: 'Task updated successfully',
    data: task,
  });
}

export async function deleteTask(req, res) {
  await taskService.deleteTask(req.user.userId, req.params.id);

  res.status(200).json({
    message: 'Task deleted successfully',
  });
}
