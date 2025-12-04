import express from "express"
import { signIn, signOut, signUp, sendVerificationCode, verifyVerificationCode, changePassword, sendForgotPasswordCode, verifyForgotPasswordCode} from "../controllers/auth.controller.js"
import { identifier } from "../middlewares/identification.js"

const authRouter = express.Router()

authRouter.post("/signup", signUp)
authRouter.post("/signin", signIn)
authRouter.post("/signout", identifier, signOut)
authRouter.patch("/send-verification-code", identifier, sendVerificationCode);
authRouter.patch("/verify-verification-code", identifier, verifyVerificationCode)
authRouter.patch("/change-password", identifier, changePassword)
authRouter.patch("/send-forgot-password-code", sendForgotPasswordCode)
authRouter.patch("/verify-forgot-password-code", verifyForgotPasswordCode)

export default authRouter