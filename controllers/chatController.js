const Chat = require("../models/chat");

// PCOS assessment questions
const PCOS_QUESTIONS = [
  "Do you have irregular menstrual cycles? (yes/no)",
  "Do you experience heavy bleeding during periods? (yes/no)",
  "Do you notice excessive hair growth on your face or body? (yes/no)",
  "Do you have acne or oily skin frequently? (yes/no)",
  "Do you have unexplained weight gain? (yes/no)",
  "Do you experience hair thinning or hair loss? (yes/no)",
  "Do you face difficulty losing weight? (yes/no)",
  "Do you have darkened skin patches (like on neck or armpits)? (yes/no)",
  "Do you have mood swings or depression? (yes/no)",
  "Do you have pelvic pain? (yes/no)",
  "Do you notice multiple cysts on your ovaries? (yes/no)",
  "Do you have trouble getting pregnant? (yes/no)",
  "Do you feel fatigued often? (yes/no)",
  "Do you experience bloating frequently? (yes/no)",
  "Do you have cravings for sugary foods often? (yes/no)",
];

let currentQuestionIndex = 0;
let yesCount = 0;

// Generate bot reply based on user message
const generateBotReply = (userMessage) => {
  const msg = userMessage.toLowerCase();

  // Greeting & start
  if (msg.includes("hi") || msg.includes("hello")) {
    currentQuestionIndex = 0;
    yesCount = 0;
    return "Hello! 👋 I'm your PCOS Awareness Assistant. I'm here to help you learn about PCOS and guide you. Type 'start' to begin a short assessment.";
  }

  // Start questionnaire
  if (msg === "start") {
    currentQuestionIndex = 0;
    yesCount = 0;
    return `Great! Let's begin. ${PCOS_QUESTIONS[currentQuestionIndex]}`;
  }

  // Questionnaire flow
  if (currentQuestionIndex < PCOS_QUESTIONS.length) {
    if (msg === "yes" || msg === "no") {
      if (msg === "yes") yesCount++;
      currentQuestionIndex++;

      if (currentQuestionIndex < PCOS_QUESTIONS.length) {
        return PCOS_QUESTIONS[currentQuestionIndex];
      } else {
        // Assessment result
        let resultMessage = "Thank you for completing the assessment.\n\n";
        if (yesCount >= 10) {
          resultMessage += "⚠️ You may have a higher chance of PCOS. Please consult a healthcare provider.\n";
        } else if (yesCount >= 5) {
          resultMessage += "ℹ️ You may have some symptoms of PCOS. Consider lifestyle adjustments and consulting a doctor if symptoms persist.\n";
        } else {
          resultMessage += "✅ Your responses indicate a lower chance of PCOS, but regular check-ups are always good.\n";
        }

        resultMessage += "\nGeneral recommendations:\n";
        if (yesCount >= 5) {
          resultMessage += "- Follow a balanced diet rich in vegetables, lean protein, and low in sugar.\n";
          resultMessage += "- Regular physical activity to manage weight and hormones.\n";
          resultMessage += "- Track menstrual cycles and symptoms for better consultation.\n";
        } else {
          resultMessage += "- Maintain a healthy lifestyle with diet and exercise.\n";
        }

        resultMessage += "\nPlease consult a healthcare provider for personalized advice. Type 'diet' if you want a PCOS-friendly diet chart.";

        // Reset for next session
        currentQuestionIndex = PCOS_QUESTIONS.length;
        return resultMessage;
      }
    } else {
      return "Please answer with 'yes' or 'no'.";
    }
  }

  // Casual queries
  if (msg.includes("period")) return "Can you tell me about your last menstrual cycle?";
  if (msg.includes("weight") || msg.includes("bmi")) return "Would you like me to calculate your BMI?";
  if (msg.includes("symptoms")) return "Please list your current symptoms, and I can guide you.";
  if (msg.includes("diet")) return "I can suggest a diet chart based on your condition.";
  if (msg.includes("emergency")) return "If you experience severe pain or heavy bleeding, please seek medical help immediately.";

  return "I'm here to help with PCOS awareness. Type 'start' to begin the assessment.";
};

// POST: /api/chat
const postChat = async (req, res) => {
  try {
    const { userMessage } = req.body;
    if (!userMessage) return res.status(400).json({ message: "Message is required" });

    const botReply = generateBotReply(userMessage);

    const chat = new Chat({ userMessage, botReply });
    await chat.save();

    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET: /api/chat
const getChatHistory = async (req, res) => {
  try {
    const chats = await Chat.find().sort({ createdAt: 1 });
    res.status(200).json(chats);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { postChat, getChatHistory };
