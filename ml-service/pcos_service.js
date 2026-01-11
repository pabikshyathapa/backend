// backend/ml-service/pcos_service.js
const axios = require("axios");

/**
 * Sends user data to Python ML service and gets PCOS risk prediction
 * @param {Object} userInput - User data with 6 features
 * @returns {Object|null} - { risk_probability: 0.42, pcos_prediction: 0 } or null if error
 */
async function checkPCOSRisk(userInput) {
  try {
    // Validate input before sending
    const requiredFields = [
      "Age",
      "BMI",
      "Menstrual_Regularity",
      "Hirsutism",
      "Acne_Severity",
      "Family_History_of_PCOS",
    ];

    for (let field of requiredFields) {
      if (!(field in userInput)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    console.log("Sending to ML service:", userInput);

    // Make POST request to Python ML API
    const response = await axios.post("http://localhost:8001/predict", userInput, {
      headers: { "Content-Type": "application/json" },
      timeout: 10000, // 10 second timeout
    });

    console.log("ML service response:", response.data);

    // Check for error in response
    if (response.data.error) {
      console.error("ML service returned error:", response.data.error);
      return null;
    }

    // Expecting Python to return { risk_probability: 0.xx, pcos_prediction: 0 or 1 }
    if (response.data && typeof response.data.risk_probability === "number") {
      return response.data;
    } else {
      console.error("Unexpected response format from ML service:", response.data);
      return null;
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.error("ML service is not running on port 8001");
    } else {
      console.error("Error calling PCOS ML service:", error.message);
    }
    return null;
  }
}

module.exports = { checkPCOSRisk };