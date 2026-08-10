import * as adminService from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (req, res) => {
  const users = await adminService.listUsers(req.query);
  res.json({ users });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUser(req.user.id, req.params.id, req.body);
  res.json({ user });
});

export const stats = asyncHandler(async (req, res) => {
  const stats = await adminService.getStats();
  res.json({ stats });
});
