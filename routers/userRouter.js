import express from 'express';
import { changePassword, getCurrentUser, googleLogin, loginUser, saveUser, sendOtp } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.post("/", saveUser)
userRouter.post("/login", loginUser)
userRouter.post("/google", googleLogin)
userRouter.get("/current", getCurrentUser)
userRouter.post("/send-mail", sendOtp)
userRouter.post("/change-password", changePassword)

export default userRouter;