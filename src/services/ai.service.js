import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";
import { HumanMessage , SystemMessage , AIMessage } from "langchain";
import dotenv from 'dotenv';
dotenv.config();


const geminiModel = new ChatGoogleGenerativeAI({
    model : "models/gemini-2.5-flash-lite",
    apiKey : process.env.GOOGLE_GEMINI_API_KEY
})

const mistralModel = new ChatMistralAI({
    model : "mistral-small-latest",
    apiKey : process.env.MISTRALAI_API_KEY
})

export async function generateResponse(messages){
    const response = await geminiModel.invoke(messages.map(msg => {
        if (msg.role === 'user'){
            return new HumanMessage(msg.content)
        }else if (msg.role === 'ai'){
            return new AIMessage(msg.content)
        }  
    }))

    return response.text;
}


export async function generateChatTitle(message) {

    const response = await mistralModel.invoke([
        new SystemMessage(`
            You are a helpful assistant that generates concise and descriptive titles for chat conversations.
            
            User will provide you with the first message of a chat conversation, and you will generate a title that captures the essence of the conversation in 2-4 words. The title should be clear, relevant, and engaging, giving users a quick understanding of the chat's topic.    
        `),
        new HumanMessage(`
            Generate a title for a chat conversation based on the following first message:
            "${message}"
            `)
    ])

    return response.text;

}

export async function generateCareerAdvice(message, interestedCareer, userTest) {
    try {
        // Format userTest into a readable string
        const formattedUserTest = userTest.map((test, index) => {
            return `${index + 1}. Question: ${test.question}\n   Answer: ${test.userAnswer}`;
        }).join("\n\n");

        // Invoke the AI model with a refined prompt
        const response = await geminiModel.invoke([
            new SystemMessage(`
                You are a career guidance assistant that provides concise and focused advice to users based on their interests and behavioral test results. 
                When a user shares their behavioral test answers and career interest, you analyze the information and provide a brief evaluation of whether the career is suitable for them or not.

                Your response must include:
                1. A clear "yes" or "no" evaluation of whether the career is suitable for the user.
                2. A brief explanation (2-3 sentences) based on the user's behavioral test answers.
                3. Optionally, 2-3 actionable tips to help the user improve their suitability for the career.
                4. A suitable follow-up question to keep the conversation moving forward.

                IMPORTANT: Keep your response concise and do not exceed 150 words.
            `),
            new HumanMessage(`Behavioral questions and answers:\n\n${formattedUserTest}`),
            new HumanMessage(`User's interested career: ${interestedCareer}`),
            new HumanMessage(`Based on the above information, provide a concise evaluation of the user's suitability for a career in ${interestedCareer}.`)
        ]);

        return response.text;
    } catch (error) {
        console.error("Error generating career advice:", error);
        throw new Error("Failed to generate career advice. Please try again later.");
    }
}

// {
//     "message" : "I've heard software dev's print a lots of money, maybe i can choose that as my career?",
//     "userTest" : [
//         {"question" : "do you love to code?", "userAnswer" : "no, looks brainy stuff, not for me"},
//         {"question" : "do you like solving puzzles?", "userAnswer" : "somethimes"}
//     ]
// }