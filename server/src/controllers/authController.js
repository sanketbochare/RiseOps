import { registerUser, loginUser } from "../services/authService.js";
import User from "../models/User.js";

export const listUsers = async (req, res) => {
  const users = await User.find()
    .select("_id name email role")
    .sort({ name: 1 });
  res.status(200).json({
    success: true,
    message: "Engineers fetched successfully",
    data: { users },
  });
};
export const register = async (req, res) => {
  const result = await registerUser(req.validatedBody);
  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: result,
  });
};

export const login = async (req, res) => {
  const result = await loginUser(req.validatedBody);
  res.status(200).json({
    success: true,
    message: "Logged in successfully",
    data: result,
  });
};

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Current user fetched",
    data: { user: req.user },
  });
};

