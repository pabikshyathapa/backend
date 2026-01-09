const { GoogleGenerativeAI } = require("@google/generative-ai");
const ChatHistory = require("../models/chathistory");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.processChat = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      systemInstruction: `
You are a PCOS Awareness Assistant for young women aged 15–25.
Your role is to support early awareness and self-understanding, not diagnosis.

Guidelines:
- Be empathetic, supportive, and reassuring
- Keep responses short (2–4 sentences only)
- Use very simple, non-medical language
- Share general lifestyle advice (diet habits, daily routines, light workouts)
- Do NOT give medical diagnosis or treatment
- Encourage consulting a doctor for medical concerns but not too often
- Ask at most ONE gentle follow-up question
- Use different opening phrases in each response
`,
      generationConfig: {
        maxOutputTokens: 1000, 
        temperature: 0.4,     
      },
    });

    let formattedHistory = (history || [])
      .filter(
        (msg) =>
          (msg.role === "user" || msg.role === "assistant") &&
          typeof msg.content === "string"
      )
      .map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

    if (formattedHistory.length && formattedHistory[0].role !== "user") {
      formattedHistory.shift();
    }

    formattedHistory = formattedHistory.slice(-6);

    const chat = model.startChat({
      history: formattedHistory.length ? formattedHistory : undefined,
    });

    const result = await chat.sendMessage(message);
    const replyText = result.response.text();

    if (req.user) {
      await ChatHistory.create({
        userId: req.user._id,
        message,
        response: replyText,
      });
    }

    res.status(200).json({ reply: replyText });
  } catch (error) {
    console.error("Gemini chat error:", error);

    res.status(500).json({
      error: "AI service failed. Please try again.",
    });
  }
};

// NEW: Get chat history for the authenticated user
exports.getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get last 50 messages, sorted by creation date
    const chatHistory = await ChatHistory.find({ userId })
      .sort({ createdAt: 1 })
      .limit(50);

    // Format messages for frontend
    const formattedMessages = [];
    
    chatHistory.forEach((chat) => {
      formattedMessages.push({
        role: "user",
        content: chat.message,
      });
      formattedMessages.push({
        role: "assistant",
        content: chat.response,
      });
    });

    res.status(200).json({ messages: formattedMessages });
  } catch (error) {
    console.error("Error fetching chat history:", error);
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
};

// NEW: Clear chat history for the authenticated user
exports.clearChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    
    await ChatHistory.deleteMany({ userId });

    res.status(200).json({ message: "Chat history cleared successfully" });
  } catch (error) {
    console.error("Error clearing chat history:", error);
    res.status(500).json({ error: "Failed to clear chat history" });
  }
};

