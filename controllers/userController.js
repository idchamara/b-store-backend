import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
import axios from "axios";
import nodemailer from "nodemailer";
import { OTP } from "../models/otp.js";
import { otpEmailTemplate } from "../templates/otpEmailTemplate.js";

dotenv.config();

const transport = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.GOOGLE_EMAIL,
        pass: process.env.GOOGLE_PASSWORD
    }
})

// register user ===================================================
export function saveUser(req, res) {
    // check the admin for, If user create an admin account
    if (req.body.role == "admin") {
        if (req.user == null) {
            res.status(403).json({
                message: "Please login as an admin, Before creating an admin account!"
            });
            return;
        }
        if (req.user.role != "admin") {
            res.status(403).json({
                message: "You are not authorized to create an admin account!"
            });
            return;
        }
    }
    const hashPassword = bcrypt.hashSync(req.body.password, 10)

    const user = new User(
        {
            email: req.body.email,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            password: hashPassword,
            phoneNumber: req.body.phoneNumber,
            role: req.body.role
        }
    )
    user.save().then(
        () => {
            res.json(
                {
                    message: "User saved successfully!"
                }
            )
        }
    ).catch(
        () => {
            res.status(500).json(
                {
                    message: "User not saved!"
                }
            )
        }
    )
};

// login user ===================================================
export function loginUser(req, res) {
    
    const loginEmail = req.body.email;
    const loginPassword = req.body.password;

    User.findOne(
        {
            email: loginEmail
        }
    ).then(
        (user) => {
            if (user == null) {
                res.status(404).json(
                    {
                        message: "Invalid Email"
                    }
                )
            } else {
                const isPasswordCorrect = bcrypt.compareSync(loginPassword, user.password)
                if (isPasswordCorrect) {

                    const userData = {
                        email: user.email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        role: user.role,
                        phoneNumber: user.phoneNumber,
                        isDisabled: user.isDisabled,
                        isEmailVerified: user.isEmailVerified
                    }
                    // crating a token
                    const token = jwt.sign(userData, process.env.JWT_KEY,{
                        expiresIn : "24h"
                    });

                    res.json(
                        {
                            message: "Login Successful",
                            token: token,
                            user: userData
                        }
                    )
                } else {
                    res.status(403).json(
                        {
                            message: "Invalid Password"
                        }
                    )
                };
            }
        }
    )
};

// google login ===================================================

export async function googleLogin(req, res) {
    const accessToken = req.body.access_token;

    try{
        const response = await axios
        .get("https://www.googleapis.com/oauth2/v3/userinfo",{
            headers: {
                Authorization : "Bearer "+accessToken
            }
        })
        const user = await User.findOne({
            email: response.data.email
        })

        if (user == null){
            const newUser = new User(
                {
                    email: response.data.email,
                    firstName: response.data.given_name,
                    lastName: response.data.family_name,
                    password: accessToken,
                    isEmailVerified: true
                }
            )
            await newUser.save()

            const userData = {
                email: response.data.email,
                firstName: response.data.given_name,
                lastName: response.data.family_name,
                role: "user",
                phoneNumber: "Not given",
                isDisabled: false,
                isEmailVerified: true
            }
            // crating a token
            const token = jwt.sign(userData, process.env.JWT_KEY,{
                expiresIn : "24h"
            });

            res.json(
                {
                    message: "Login Successful",
                    token: token,
                    user: userData
                }
            )

        }else{
            const userData = {
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                phoneNumber: user.phoneNumber,
                isDisabled: user.isDisabled,
                isEmailVerified: user.isEmailVerified
            }
            // crating a token
            const token = jwt.sign(userData, process.env.JWT_KEY,{
                expiresIn : "24h"
            });

            res.json(
                {
                    message: "Login Successful",
                    token: token,
                    user: userData
                }
            )
        }
    }catch{
        res.status(500).json({
            message: "Google login failed"
        })
    }
}

// get current user ===================================================
export function getCurrentUser(req, res) {
    if (req.user == null) {
        res.status(403).json({
            message: "Please login to get user details"
        });
        return;
    }
    res.json({
        user: req.user
    })
}

// OTP ===================================================
export async function sendOtp(req, res) {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const dbUser = await User.findOne({ email });

        if (!dbUser) {
            return res.status(400).json({
                message: "You are not registered user"
            });
        }

        const otp = Math.floor(Math.random() * 900000) + 100000;

        const newOtp = new OTP({
            email,
            otp: String(otp)
        });

        await newOtp.save();

        const message = {
            from: `"B.STORE" <${process.env.GOOGLE_EMAIL}>`,
            to: email,
            subject: "Password Reset - B.STORE",
            text: `Your B.STORE verification code is ${otp}. This code will expire in 5 minutes.`,
            html: otpEmailTemplate(otp)
        };

        const info = await transport.sendMail(message);

        console.log("Email sent successfully:", info.messageId);

        return res.status(200).json({
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.error("OTP Sending Error:", error);

        return res.status(500).json({
            message: "Failed to send OTP",
            error: error.message
        });
    }
}

// Change password ===================================================
export async function changePassword(req, res) {
    const email = req.body.email
    const password = req.body.password
    const otp = req.body.otp

    try{
        const lastOtpData = await OTP.findOne({
            email: email
        }).sort({createdAt: -1})

        if(lastOtpData == null) {
            res.status(404).json({
                message: "No OTP found for this email"
            })
            return;
        }

        if (lastOtpData.otp != otp) {
            res.status(403).json({
                message: "Invalied OTP"
            })
            return;
        }
        
        const hashPassword = bcrypt.hashSync(password, 10);
        await User.updateOne({
            email: email
        },{
            password: hashPassword
        })
        await OTP.deleteMany({
            email: email
        })

        res.json({
            message: "Password changed successfully"
        })

    } catch (e) {
        res.status(500).json({
            message: "Error changing password"
        })
    }
}