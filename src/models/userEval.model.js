import mongoose from "mongoose";

const userEvalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    userTest: [
        {
            question: { type: String, required: true },
            userAnswer: { type: String, required: true },
        }
    ],

    interestedCareer: {
        type: String,
        trim: true,
        enum : ['Software Engineer', 'AI ML Engineer'],
    },

    aiEvaluation: {
        type: String,
    }
}, { timestamps: true });

const userEvalModel = mongoose.model('UserEval', userEvalSchema);

export default userEvalModel;
