// // const { GoogleGenerativeAI } = require("@google/generative-ai");
// // const ChatHistory = require("../models/chathistory");

// // // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // // exports.processChat = async (req, res) => {
// // //   try {
// // //     const { message, history } = req.body;

// // //     if (!message) {
// // //       return res.status(400).json({ error: "Message is required" });
// // //     }

// // //     const model = genAI.getGenerativeModel({
// // //       model: "gemini-3-flash-preview",
// // //       systemInstruction: `
// // // You are a PCOS Awareness Assistant for young women aged 15–25.
// // // Your role is to support early awareness and self-understanding, not diagnosis.

// // // Guidelines:
// // // - Be empathetic, supportive, and reassuring
// // // - Keep responses short (2–4 sentences only)
// // // - Use very simple, non-medical language
// // // - Share general lifestyle advice (diet habits, daily routines, light workouts)
// // // - Do NOT give medical diagnosis or treatment
// // // - Encourage consulting a doctor for medical concerns but not too often
// // // - Ask at most ONE gentle follow-up question
// // // - Use different opening phrases in each response
// // // `,
// // //       generationConfig: {
// // //         maxOutputTokens: 1000, 
// // //         temperature: 0.4,     
// // //       },
// // //     });

// // //     let formattedHistory = (history || [])
// // //       .filter(
// // //         (msg) =>
// // //           (msg.role === "user" || msg.role === "assistant") &&
// // //           typeof msg.content === "string"
// // //       )
// // //       .map((msg) => ({
// // //         role: msg.role === "user" ? "user" : "model",
// // //         parts: [{ text: msg.content }],
// // //       }));

// // //     if (formattedHistory.length && formattedHistory[0].role !== "user") {
// // //       formattedHistory.shift();
// // //     }

// // //     formattedHistory = formattedHistory.slice(-6);

// // //     const chat = model.startChat({
// // //       history: formattedHistory.length ? formattedHistory : undefined,
// // //     });

// // //     const result = await chat.sendMessage(message);
// // //     const replyText = result.response.text();

// // //     if (req.user) {
// // //       await ChatHistory.create({
// // //         userId: req.user._id,
// // //         message,
// // //         response: replyText,
// // //       });
// // //     }

// // //     res.status(200).json({ reply: replyText });
// // //   } catch (error) {
// // //     console.error("Gemini chat error:", error);

// // //     res.status(500).json({
// // //       error: "AI service failed. Please try again.",
// // //     });
// // //   }
// // // };


// // const { checkPCOSRisk } = require("../ml-service/pcos_service"); 

// // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // exports.processChat = async (req, res) => {
// //   try {
// //     const { message, history } = req.body;

// //     if (!message) {
// //       return res.status(400).json({ error: "Message is required" });
// //     }

// //     // ------------------------------
// //     // Detect if user wants PCOS risk prediction
// //     // ------------------------------
// //     if (message.toLowerCase().includes("check my pcos risk")) {
// //       // Expect structured input from frontend or chat form
// //       const { Age, BMI, Menstrual_Regularity, Hirsutism, Acne_Severity, Family_History_of_PCOS } =
// //         req.body.inputs || {};

// //       // Validate inputs
// //       const validBMIs = ["Underweight", "Normal", "Overweight", "Obese"];
// //       const validYesNo = ["Yes", "No"];

// //       if (
// //         !Age ||
// //         !BMI ||
// //         !Menstrual_Regularity ||
// //         !Hirsutism ||
// //         !Acne_Severity ||
// //         !Family_History_of_PCOS ||
// //         !validBMIs.includes(BMI) ||
// //         !validYesNo.includes(Hirsutism) ||
// //         !validYesNo.includes(Family_History_of_PCOS) ||
// //         !validYesNo.includes(Acne_Severity)
// //       ) {
// //         return res.status(400).json({
// //           error:
// //             "Invalid input values. Please provide Age, BMI, Menstrual Regularity, Hirsutism, Acne Severity, Family History of PCOS using allowed options.",
// //         });
// //       }

// //       // Call ML service
// //       const prediction = await checkPCOSRisk({
// //         Age,
// //         BMI,
// //         Menstrual_Regularity,
// //         Hirsutism,
// //         Acne_Severity,
// //         Family_History_of_PCOS,
// //       });

// //       if (prediction) {
// //         const reply = `Based on the information you provided, your PCOS risk score is **${(
// //           prediction.risk_probability * 100
// //         ).toFixed(1)}%**. This is just an estimation. It's always best to consult a doctor for proper assessment.`;
        
// //         // Save chat history
// //         if (req.user) {
// //           await ChatHistory.create({
// //             userId: req.user._id,
// //             message,
// //             response: reply,
// //           });
// //         }

// //         return res.status(200).json({ reply });
// //       } else {
// //         return res.status(200).json({
// //           reply: "Sorry, I couldn't check your PCOS risk at the moment. Try again later.",
// //         });
// //       }
// //     }

// //     // ------------------------------
// //     // 2️⃣ Normal chat flow using Gemini AI
// //     // ------------------------------
// //     const model = genAI.getGenerativeModel({
// //       model: "gemini-3-flash-preview",
// //       systemInstruction: `
// // You are a PCOS Awareness Assistant for young women aged 15–25.
// // Your role is to support early awareness and self-understanding, not diagnosis.

// // Guidelines:
// // - Be empathetic, supportive, and reassuring
// // - Keep responses short (2–4 sentences only)
// // - Use very simple, non-medical language
// // - Share general lifestyle advice (diet habits, daily routines, light workouts)
// // - Do NOT give medical diagnosis or treatment
// // - Encourage consulting a doctor for medical concerns but not too often
// // - Ask at most ONE gentle follow-up question
// // - Use different opening phrases in each response
// //       `,
// //       generationConfig: {
// //         maxOutputTokens: 1000,
// //         temperature: 0.4,
// //       },
// //     });

// //     // Format chat history
// //     let formattedHistory = (history || [])
// //       .filter(
// //         (msg) =>
// //           (msg.role === "user" || msg.role === "assistant") &&
// //           typeof msg.content === "string"
// //       )
// //       .map((msg) => ({
// //         role: msg.role === "user" ? "user" : "model",
// //         parts: [{ text: msg.content }],
// //       }));

// //     if (formattedHistory.length && formattedHistory[0].role !== "user") {
// //       formattedHistory.shift();
// //     }

// //     formattedHistory = formattedHistory.slice(-6);

// //     const chat = model.startChat({
// //       history: formattedHistory.length ? formattedHistory : undefined,
// //     });

// //     const result = await chat.sendMessage(message);
// //     const replyText = result.response.text();

// //     if (req.user) {
// //       await ChatHistory.create({
// //         userId: req.user._id,
// //         message,
// //         response: replyText,
// //       });
// //     }

// //     res.status(200).json({ reply: replyText });
// //   } catch (error) {
// //     console.error("Chat error:", error);

// //     res.status(500).json({
// //       error: "AI service failed. Please try again.",
// //     });
// //   }
// // };


// // // NEW: Get chat history for the authenticated user
// // exports.getChatHistory = async (req, res) => {
// //   try {
// //     const userId = req.user._id;
    
// //     // Get last 50 messages, sorted by creation date
// //     const chatHistory = await ChatHistory.find({ userId })
// //       .sort({ createdAt: 1 })
// //       .limit(50);

// //     // Format messages for frontend
// //     const formattedMessages = [];
    
// //     chatHistory.forEach((chat) => {
// //       formattedMessages.push({
// //         role: "user",
// //         content: chat.message,
// //       });
// //       formattedMessages.push({
// //         role: "assistant",
// //         content: chat.response,
// //       });
// //     });

// //     res.status(200).json({ messages: formattedMessages });
// //   } catch (error) {
// //     console.error("Error fetching chat history:", error);
// //     res.status(500).json({ error: "Failed to fetch chat history" });
// //   }
// // };

// // // NEW: Clear chat history for the authenticated user
// // exports.clearChatHistory = async (req, res) => {
// //   try {
// //     const userId = req.user._id;
    
// //     await ChatHistory.deleteMany({ userId });

// //     res.status(200).json({ message: "Chat history cleared successfully" });
// //   } catch (error) {
// //     console.error("Error clearing chat history:", error);
// //     res.status(500).json({ error: "Failed to clear chat history" });
// //   }
// // };

// // exports.chat = async (req, res) => {
// //   try {
// //     const { message, inputs, history } = req.body;

// //     // If inputs exist, assume it's a PCOS risk check
// //     if (inputs) {
// //       const prediction = await checkPCOSRisk(inputs);

// //       if (prediction && prediction.risk_probability !== undefined) {
// //         return res.status(200).json({
// //           reply: `Based on the information you provided, your PCOS risk score is **${(
// //             prediction.risk_probability * 100
// //           ).toFixed(1)}%**. This is just an estimation. Please consult a doctor for proper assessment.`,
// //         });
// //       } else {
// //         return res.status(200).json({
// //           reply: "Sorry, I couldn't check your PCOS risk at the moment. Try again later.",
// //         });
// //       }
// //     }

// //     // Otherwise, normal chat response (AI)
// //     const aiReply = "This is a placeholder AI response for your question: " + message;
// //     return res.status(200).json({ reply: aiReply });
// //   } catch (error) {
// //     console.error(error);
// //     return res.status(500).json({ reply: "Server error. Try again later." });
// //   }
// // };

// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const ChatHistory = require("../models/chathistory");
// const { checkPCOSRisk } = require("../ml-service/pcos_service");

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // Main chat function (handles both normal chat and PCOS risk assessment)
// exports.processChat = async (req, res) => {
//   try {
//     const { message, inputs, history } = req.body;

//     if (!message) {
//       return res.status(400).json({ error: "Message is required" });
//     }

//     // If inputs exist, it's a PCOS risk check
//     if (inputs) {
//       console.log("Received PCOS inputs:", inputs);

//       // Validate inputs
//       const validBMIs = ["Underweight", "Normal", "Overweight", "Obese"];
//       const validYesNo = ["Yes", "No"];
//       const validAcne = ["None", "Mild", "Moderate", "Severe"];
//       const validMenstrual = ["Regular", "Irregular"];

//       if (
//         !inputs.Age ||
//         !validBMIs.includes(inputs.BMI) ||
//         !validMenstrual.includes(inputs.Menstrual_Regularity) ||
//         !validYesNo.includes(inputs.Hirsutism) ||
//         !validAcne.includes(inputs.Acne_Severity) ||
//         !validYesNo.includes(inputs.Family_History_of_PCOS)
//       ) {
//         return res.status(400).json({
//           error: "Invalid input values. Please check all fields.",
//         });
//       }

//       // Call ML service
//       const prediction = await checkPCOSRisk(inputs);

//       if (prediction && prediction.risk_probability !== undefined) {
//         const reply = `Based on the information you provided, your PCOS risk score is **${(
//           prediction.risk_probability * 100
//         ).toFixed(1)}%**.\n\nThis is just an estimation based on the data. It's always best to consult a healthcare professional for proper assessment and diagnosis.`;

//         // Save to chat history
//         if (req.user) {
//           await ChatHistory.create({
//             userId: req.user._id,
//             message: "PCOS Risk Assessment",
//             response: reply,
//           });
//         }

//         return res.status(200).json({ reply });
//       } else {
//         return res.status(200).json({
//           reply: "Sorry, I couldn't check your PCOS risk at the moment. The prediction service may be unavailable. Please try again later.",
//         });
//       }
//     }

//     // Normal chat flow using Gemini AI
//     const model = genAI.getGenerativeModel({
//       model: "gemini-3-flash-preview",
//       systemInstruction: `
// You are a PCOS Awareness Assistant for young women aged 15–25.
// Your role is to support early awareness and self-understanding, not diagnosis.

// Guidelines:
// - Be empathetic, supportive, and reassuring
// - Keep responses short (2–4 sentences only)
// - Use very simple, non-medical language
// - Share general lifestyle advice (diet habits, daily routines, light workouts)
// - Do NOT give medical diagnosis or treatment
// - Encourage consulting a doctor for medical concerns but not too often
// - Ask at most ONE gentle follow-up question
// - Use different opening phrases in each response
//       `,
//       generationConfig: {
//         maxOutputTokens: 1000,
//         temperature: 0.4,
//       },
//     });

//     // Format chat history
//     let formattedHistory = (history || [])
//       .filter(
//         (msg) =>
//           (msg.role === "user" || msg.role === "assistant") &&
//           typeof msg.content === "string"
//       )
//       .map((msg) => ({
//         role: msg.role === "user" ? "user" : "model",
//         parts: [{ text: msg.content }],
//       }));

//     if (formattedHistory.length && formattedHistory[0].role !== "user") {
//       formattedHistory.shift();
//     }

//     formattedHistory = formattedHistory.slice(-6);

//     const chat = model.startChat({
//       history: formattedHistory.length ? formattedHistory : undefined,
//     });

//     const result = await chat.sendMessage(message);
//     const replyText = result.response.text();

//     // Save to chat history
//     if (req.user) {
//       await ChatHistory.create({
//         userId: req.user._id,
//         message,
//         response: replyText,
//       });
//     }

//     res.status(200).json({ reply: replyText });
//   } catch (error) {
//     console.error("Chat error:", error);
//     res.status(500).json({
//       error: "AI service failed. Please try again.",
//     });
//   }
// };

// // Get chat history for the authenticated user
// exports.getChatHistory = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     // Get last 50 messages, sorted by creation date
//     const chatHistory = await ChatHistory.find({ userId })
//       .sort({ createdAt: 1 })
//       .limit(50);

//     // Format messages for frontend
//     const formattedMessages = [];

//     chatHistory.forEach((chat) => {
//       formattedMessages.push({
//         role: "user",
//         content: chat.message,
//       });
//       formattedMessages.push({
//         role: "assistant",
//         content: chat.response,
//       });
//     });

//     res.status(200).json({ messages: formattedMessages });
//   } catch (error) {
//     console.error("Error fetching chat history:", error);
//     res.status(500).json({ error: "Failed to fetch chat history" });
//   }
// };

// // Clear chat history for the authenticated user
// exports.clearChatHistory = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     await ChatHistory.deleteMany({ userId });

//     res.status(200).json({ message: "Chat history cleared successfully" });
//   } catch (error) {
//     console.error("Error clearing chat history:", error);
//     res.status(500).json({ error: "Failed to clear chat history" });
//   }
// };

const { GoogleGenerativeAI } = require("@google/generative-ai");
const ChatHistory = require("../models/chathistory");
const { checkPCOSRisk } = require("../ml-service/pcos_service");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to generate detailed PCOS risk analysis
function generatePCOSRiskAnalysis(prediction, inputs) {
  const riskPercentage = (prediction.risk_probability * 100).toFixed(1);
  const riskScore = parseFloat(riskPercentage);

  // Determine risk category
  let riskLevel = "";
  let riskColor = "";
  let riskDescription = "";
  let recommendation = "";
  let concernLevel = "";

  if (riskScore < 10) {
    riskLevel = "Very Low Risk";
    riskColor = "🟢";
    concernLevel = "Not Concerning";
    riskDescription = "Your risk assessment indicates a very low likelihood of PCOS. This is excellent news!";
    recommendation = "Continue maintaining a healthy lifestyle with balanced nutrition and regular physical activity. Regular check-ups with your healthcare provider are still recommended as part of routine care.";
  } else if (riskScore >= 10 && riskScore < 30) {
    riskLevel = "Low Risk";
    riskColor = "🟡";
    concernLevel = "Minimal Concern";
    riskDescription = "Your assessment shows a low risk for PCOS. While not immediately concerning, it's good to be aware and proactive.";
    recommendation = "Monitor your menstrual cycle regularity and maintain a healthy lifestyle. Consider keeping a symptom diary and discuss any changes with your healthcare provider during routine visits.";
  } else if (riskScore >= 30 && riskScore < 50) {
    riskLevel = "Moderate Risk";
    riskColor = "🟠";
    concernLevel = "Some Concern";
    riskDescription = "Your results indicate a moderate risk for PCOS. This suggests you may have some risk factors that warrant attention.";
    recommendation = "We recommend scheduling a consultation with your healthcare provider or gynecologist. They may suggest blood tests (hormone levels, insulin resistance) and possibly an ultrasound for a thorough evaluation.";
  } else if (riskScore >= 50 && riskScore < 70) {
    riskLevel = "High Risk";
    riskColor = "🟠";
    concernLevel = "Concerning";
    riskDescription = "Your assessment indicates a high risk for PCOS based on the symptoms and factors you've reported.";
    recommendation = "It's important to consult with a healthcare provider soon. They can perform proper diagnostic tests including hormone panels, ultrasound, and other assessments to confirm or rule out PCOS. Early intervention can make a significant difference.";
  } else {
    riskLevel = "Very High Risk";
    riskColor = "🔴";
    concernLevel = "Highly Concerning";
    riskDescription = "Your risk assessment shows a very high likelihood of PCOS based on multiple risk factors.";
    recommendation = "We strongly recommend scheduling an appointment with your gynecologist or endocrinologist as soon as possible. Proper diagnosis and early treatment can help manage symptoms and prevent long-term complications.";
  }

  // Analyze specific risk factors
  let riskFactors = [];
  
  if (inputs.Menstrual_Regularity === "Irregular") {
    riskFactors.push("**Irregular Menstrual Cycles**: One of the primary indicators of PCOS");
  }
  
  if (inputs.BMI === "Overweight" || inputs.BMI === "Obese") {
    riskFactors.push("**Elevated BMI**: Weight can influence hormone levels and PCOS symptoms");
  }
  
  if (inputs.Hirsutism === "Yes") {
    riskFactors.push("**Hirsutism (Excess Hair Growth)**: Often related to elevated androgen levels");
  }
  
  if (inputs.Acne_Severity !== "None") {
    riskFactors.push(`**Acne (${inputs.Acne_Severity})**: May indicate hormonal imbalance`);
  }
  
  if (inputs.Family_History_of_PCOS === "Yes") {
    riskFactors.push("**Family History**: Genetic factors play a role in PCOS development");
  }

  // Build the comprehensive response
  let response = `# ${riskColor} PCOS Risk Assessment Results\n\n`;
  response += `## Risk Score: ${riskPercentage}%\n`;
  response += `**Risk Level**: ${riskLevel}\n`;
  response += `**Concern Level**: ${concernLevel}\n\n`;
  response += `---\n\n`;
  
  response += `### What This Means\n`;
  response += `${riskDescription}\n\n`;
  
  if (riskFactors.length > 0) {
    response += `### Your Risk Factors\n`;
    response += `Based on your responses, the following factors contributed to your assessment:\n\n`;
    riskFactors.forEach(factor => {
      response += `- ${factor}\n`;
    });
    response += `\n`;
  }
  
  response += `### Recommended Next Steps\n`;
  response += `${recommendation}\n\n`;
  
  response += `### Lifestyle Recommendations\n`;
  response += `Regardless of your risk level, these healthy habits can support hormonal balance:\n\n`;
  response += `- **Nutrition**: Focus on whole foods, lean proteins, healthy fats, and complex carbohydrates. Limit processed foods and added sugars.\n`;
  response += `- **Exercise**: Aim for 150 minutes of moderate activity per week. Both cardio and strength training are beneficial.\n`;
  response += `- **Stress Management**: Practice stress-reduction techniques like meditation, yoga, or deep breathing.\n`;
  response += `- **Sleep**: Aim for 7-9 hours of quality sleep each night.\n`;
  response += `- **Hydration**: Drink plenty of water throughout the day.\n\n`;
  
  response += `---\n\n`;
  response += `**⚠️ Important Disclaimer**: This is an educational risk assessment tool only, not a medical diagnosis. Only a qualified healthcare provider can diagnose PCOS through proper medical evaluation, which may include physical examination, blood tests, and ultrasound imaging.\n\n`;
  response += `**Your Age**: ${inputs.Age} years\n`;
  response += `**Assessment Date**: ${new Date().toLocaleDateString()}\n`;

  return response;
}

// Main chat function (handles both normal chat and PCOS risk assessment)
exports.processChat = async (req, res) => {
  try {
    const { message, inputs, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // If inputs exist, it's a PCOS risk check
    if (inputs) {
      console.log("Received PCOS inputs:", inputs);

      // Validate inputs
      const validBMIs = ["Underweight", "Normal", "Overweight", "Obese"];
      const validYesNo = ["Yes", "No"];
      const validAcne = ["None", "Mild", "Moderate", "Severe"];
      const validMenstrual = ["Regular", "Irregular"];

      if (
        !inputs.Age ||
        !validBMIs.includes(inputs.BMI) ||
        !validMenstrual.includes(inputs.Menstrual_Regularity) ||
        !validYesNo.includes(inputs.Hirsutism) ||
        !validAcne.includes(inputs.Acne_Severity) ||
        !validYesNo.includes(inputs.Family_History_of_PCOS)
      ) {
        return res.status(400).json({
          error: "Invalid input values. Please check all fields.",
        });
      }

      // Call ML service
      const prediction = await checkPCOSRisk(inputs);

      if (prediction && prediction.risk_probability !== undefined) {
        // Generate detailed analysis
        const detailedAnalysis = generatePCOSRiskAnalysis(prediction, inputs);

        // Save to chat history
        if (req.user) {
          await ChatHistory.create({
            userId: req.user._id,
            message: "PCOS Risk Assessment",
            response: detailedAnalysis,
          });
        }

        return res.status(200).json({ reply: detailedAnalysis });
      } else {
        return res.status(200).json({
          reply: "Sorry, I couldn't check your PCOS risk at the moment. The prediction service may be unavailable. Please try again later.",
        });
      }
    }

    // Normal chat flow using Gemini AI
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

    // Format chat history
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

    // Save to chat history
    if (req.user) {
      await ChatHistory.create({
        userId: req.user._id,
        message,
        response: replyText,
      });
    }

    res.status(200).json({ reply: replyText });
  } catch (error) {
    console.error("Chat error:", error);
    
    // More specific error handling
    if (error.message && error.message.includes('API key')) {
      res.status(500).json({
        error: "API configuration error. Please check your API key.",
      });
    } else if (error.status === 404) {
      res.status(500).json({
        error: "AI model not available. Please try again later.",
      });
    } else {
      res.status(500).json({
        error: "AI service failed. Please try again.",
      });
    }
  }
};

// Get chat history for the authenticated user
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

// Clear chat history for the authenticated user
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