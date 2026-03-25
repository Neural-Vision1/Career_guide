import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        interestedCareer: {
            type: String,
            trim: true,
            enum : ['Software Engineer', 'AI ML Engineer'],
        },
    },
    { timestamps: true }
);

const userModel = mongoose.model('users', userSchema);

export default userModel;