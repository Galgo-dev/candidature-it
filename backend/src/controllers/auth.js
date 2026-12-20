import * as authService from '../services/auth.js';

export const register = async (req, res) => res.status(201).json(await authService.register(req.data));
export const login = async (req, res) => res.json(await authService.login(req.data));
export const me = (req, res) => res.json(req.user);
