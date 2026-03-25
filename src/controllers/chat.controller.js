import { generateResponse, generateChatTitle, generateCareerAdvice } from "../services/ai.service.js";
import messageModel from "../models/message.model.js";
import chatModel from "../models/chat.model.js";
import userEvalModel from "../models/userEval.model.js";


export async function sendMessage(req, res) {

    const { message, chat: chatId, userTest } = req.body;

    let title = null, chat = null, aiEvaluation = null;

    if (!chatId) {
        title = await generateChatTitle(message);
        aiEvaluation = await generateCareerAdvice(message, req.user.interestedCareer, userTest);
        chat = await chatModel.create({
            user: req.user.id,
            title
        })

        const firstUserContent = `${message}\n\nUser's Behavioral Test Results:\n${userTest.map((test, index) => {
            return `${index + 1}. Question: ${test.question}\n   Answer: ${test.userAnswer}`;
        }).join("\n\n")}`;

        const userMessage = await messageModel.create({
            chat: chatId || chat._id,
            content: firstUserContent,
            role: "user"
        })

        const aiMessage = await messageModel.create({
            chat: chatId || chat._id,
            content: aiEvaluation,
            role: "ai"
        })

        return res.status(201).json({
            title,
            chatId: chatId || chat._id,
            chat,
            aiMessage
        })
    }

    const userMessage = await messageModel.create({
        chat: chatId || chat._id,
        content: message,
        role: "user"
    })

    const messages = await messageModel.find({ chat: chatId || chat._id })

    const result = await generateResponse(messages);

    const aiMessage = await messageModel.create({
        chat: chatId || chat._id,
        content: result,
        role: "ai"
    })

    // const userEval = await userEvalModel.create({
    //     user: req.user.id,
    //     userTest,
    //     interestedCareer: req.user.interestedCareer,
    //     aiEvaluation : result
    // })

    res.status(201).json({
        title,
        chatId: chatId || chat._id,
        chat,
        aiMessage
    })
}



export async function getMessages(req, res) {
    const { chatId } = req.params;

    const chat = await chatModel.findOne({
        _id: chatId,
        user: req.user.id
    })

    if (!chat) {
        return res.status(404).json({
            message: "Chat not found"
        })
    }

    const messages = await messageModel.find({
        chat: chatId
    })

    res.status(200).json({
        message: "Messages retrieved successfully",
        messages
    })
}