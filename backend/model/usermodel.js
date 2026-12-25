import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            minlength: 3,
            maxlength: 50,
            trim: true,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },
        studentId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            match: /^UGR\/\d{5}\/\d{2}$/
        },
        department: {
            type: String,
            required: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student"
        },
        status: {
            type: String,
            enum: ["pending", "active", "rejected", "blocked"],
            default: "pending"
        },
        tokenVersion: {
            type: Number,
            default: 0
        },
        resetPasswordToken: {
            type: String,
            default: null
        },
        resetPasswordExpires: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);
