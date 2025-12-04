import  transporter  from "../middlewares/sendmail.js";
import { signInSchema, signupSchema, acceptCodeSchema, changePasswordSchema,acceptPasswordCode } from "../middlewares/validator.js";
import User from "../models/user.model.js";
import { doHash, hmacHash, isMatch } from "../utills/hash.password.js";
import  jwt  from "jsonwebtoken";

export const signUp = async (req, res)=>{
    const {username, email, password} = req.body
    try {
        const {error, value} = signupSchema.validate({email, password})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const existingUser = await User.findOne({email})
        if(existingUser){
            return res.status(404).json({success: false, message: "User Already Exist"})
        }
        const hashPassword = await doHash(password, 12)
        const newUser = new User({username, email, password: hashPassword})
        const result=  await newUser.save()
        result.password = undefined
        return res.status(200).json({success: true, users: result})
    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "AN ERROR OCCUR WHILE CREATING THE ACCOUNT"})
    }
}

export const signIn = async(req, res) =>{
    const {email, password} = req.body
    try {
        const {error, value} = signInSchema.validate({email, password})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const existingUser = await User.findOne({email}).select("+password")
        if(!existingUser){
            return res.status(404).json({message: "user does not exist"})
        }
        const comparePassword = await isMatch(password, existingUser.password)
        if(!comparePassword){
            return res.status(404).json({message: "invalid credential!"})
        }
        const token = jwt.sign({userId: existingUser._id, email:existingUser.email, password: existingUser.password}, process.env.TOKEN_SECRET)
        res.cookie("Authorization", "Bearer", token, {expire: "8h", httpOnly: process.env.NODE.ENV === "production", secure: process.env.NODE.ENV === "production"}).json({success: true, token, message: "logging successfully"})
        return res.status(200).json({message: "account login successfully"})
    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "server error"})
    }
}

export const signOut = async (req, res) => {
    res.clearCookie("Authorization").json({success: true, message: "logout successfully"})
}

export const sendVerificationCode = async(req, res)=>{
    const {email} = req.body
    try {
        const existingUser = await User.findOne({email})
        if(!existingUser){
            return res.status(404).json({message: "user not found"})
        }
        if(existingUser.isVerified){
            return res.status(400).json({message: "you already login"})
        }
        const codeValue = Math.floor(Math.random()* 100000).toString()
        const message = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: existingUser.email,
            subject: "verification code",
            html: `<h1> ${codeValue}</h1>`
        })
        if(message.accepted && message.accepted[0] === existingUser.email){
            const hashCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET)
            existingUser.verificationCode = hashCodeValue
            existingUser.verificationCodeValidation = Date.now()
            await existingUser.save()
            return res.status(200).json({success: true, message: "code sent"})
        }
        res.status(400).json({success: true, message: "code sent failed"})
    } catch (error) {
        console.log(error);
    }
}

export const verifyVerificationCode = async(req, res)=>{
    const {email, providedCode} = req.body
    try {
        const {error, value} = acceptCodeSchema.validate({email, providedCode})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const codeValue = providedCode.toString()
        const existingUser = await User.findOne({email}).select("+verificationCode +verificationValidationCode")
        if(!existingUser){
             if(!existingUser){
            return res.status(404).json({message: "user not found"})
        }
        if(existingUser.isVerified){
            return res.status(400).json({message: "you already verified"})
        }
        if(!existingUser.verificationCode || !existingUser.verificationCodeValidation){
            return res.status(400).json({message: "something went wrong with the code"})
        }
        if(date.now()- existingUser.verificationCodeValidation > 5*60*1000)
            return res.status(400).json({message: "code has expired"})
        }
        const hashedCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET)
        if(hashedCodeValue === existingUser.verificationCode){
            existingUser.isVerified = true
            existingUser.verificationCode = undefined
            existingUser.verificationCodeValidation = undefined
            await existingUser.save()
            return res.status(200).json({success: true, message: "your account has been verified"})
        }
        return res.status(400).json({message: "unexpected error occur"})
        
    } catch (error) {
        console.log(error);
    }

}
export const changePassword = async(req, res)=>{
    const {userId, verified} = req.user
    const {oldPassword, newPassword} = req.body
    try {
        const {error, value} = changePasswordSchema.validate({oldPassword, newPassword})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        if(!verified){
            return res.status(401).json({message: error.details[0].message})
        }
        const existingUser = await User.findOne({_id: userId}).select("+password")
        if(!existingUser){
            return res.status(401).json({success: false, message: "user does not exist"})
        }
        const hashPassword = await doHash(newPassword, 12)
        existingUser.password = hashPassword
        await existingUser.save()
        return res.status(200).json({success: true, message: "password successfully changed"})
    } catch (error) {
        console.log(error);
    }

}

export const sendForgotPasswordCode = async(req, res)=>{
    const {email} = req.body
    try {
        const existingUser = await User.findOne({email})
        if(!existingUser){
            return res.status(404).json({message: "user not found"})
        }
        if(existingUser.isVerified){
            return res.status(400).json({message: "you already login"})
        }
        const codeValue = Math.floor(Math.random()* 100000).toString()
        const message = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: existingUser.email,
        subject: "Reset Your Password - Verification Code",
        html: `
            <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello <strong>${existingUser.username}</strong>,</p>
            <p>You (or someone else) requested to reset your password. Use the code below to proceed:</p>
            <div style="margin: 20px 0; padding: 10px; background-color: #f2f2f2; border-left: 5px solid #4CAF50; font-size: 24px; letter-spacing: 2px;">
                <strong>${codeValue}</strong>
            </div>
            <p>This code will expire in <strong>10 minutes</strong>.</p>
            <p>If you didn't make this request, you can safely ignore this email.</p>
            <br />
            <p style="color: #555;">Thanks,<br>The VTU Support Team</p>
            </div>
        `
        });

        if(message.accepted && message.accepted[0] === existingUser.email){
            const hashCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET)
            existingUser.forgotPasswordCode = hashCodeValue
            existingUser.forgotPasswordCodeValidation = Date.now()
            await existingUser.save()
            return res.status(200).json({success: true, message: "code sent"})
        }
        res.status(400).json({success: true, message: "code sent failed"})
    } catch (error) {
        console.log(error);
    }
}
export const verifyForgotPasswordCode = async(req, res)=>{
    const {email, providedCode, newPassword} = req.body
    try {
        const {error, value} = acceptPasswordCode.validate({email, providedCode, newPassword})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const codeValue = providedCode.toString()
        const existingUser = await User.findOne({email}).select("+forgotPasswordCode +forgotPasswordCodeValidation  ")
        if(!existingUser){
            return res.status(404).json({message: "user not found"})
        }
        if(!existingUser.forgotPasswordCode || !existingUser.forgotPasswordCodeValidation){
            return res.status(400).json({message: "something went wrong with the code"})
        }
        if(Date.now()- existingUser.forgotPasswordCodeValidation > 5*60*1000){
            return res.status(400).json({message: "code has expired"})
        }
        const hashedCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET)
        if(hashedCodeValue === existingUser.forgotPasswordCode){
            existingUser.isVerified = true
            existingUser.forgotPasswordCode = undefined
            existingUser.forgotPasswordCodeValidation = undefined
            await existingUser.save()
            return res.status(200).json({success: true, message: "your password has been changed successfully"})
        }
        return res.status(400).json({message: "unexpected error occur"})
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({success: false, message: "something went wrong"})
    }

}