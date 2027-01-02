import { registerUser, loginUser } from "../services/authService.js";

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