import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authUser } from "../middlewares/auth.middleware.js";
import dotenv from "dotenv";
dotenv.config();

export async function registerUser(req, res) {
    const { username, email, password, interestedCareer } = req.body;

    try {
        // Check if user already exists
        const doUserExist = await userModel.findOne({
            $or: [{ username }, { email }],
        });

        if (doUserExist) {
            return res.status(400).json({
                message: "Username or email already exists",
                success: false,
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hashedPassword,
            interestedCareer
        });

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                interestedCareer: user.interestedCareer
            },
            process.env.JWT_SECRET,
            { expiresIn: "3d" }
        );

        // res.cookie("token", token);
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax"
        });

        // Send success response
        res.status(201).json({
            message: "User registered successfully",
            success: true,
            user,
            token,
        });
    } catch (error) {
        console.error("Error during user registration:", error);
        res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
}

export async function loginUser(req, res) {
    const { email, password } = req.body;

    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                interestedCareer: user.interestedCareer
            },
            process.env.JWT_SECRET,
            { expiresIn: "3d" }
        );

        // res.cookie("token", token);

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax"
        });

        res.status(200).json({
            message: "Login successful",
            success: true,
            user,
            token,
        });
    } catch (error) {
        console.error("Error during user login:", error);
        res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
}

export async function getUser(req, res) {
    const userId = req.user.id;

    try {
        const user = await userModel.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        res.status(200).json({
            message: "User fetched successfully",
            success: true,
            user,
        });
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
}   