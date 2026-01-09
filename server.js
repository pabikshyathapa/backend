require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// MIDDLEWARES
app.use(cors({ origin: "*" }));
app.use(express.json());

// ROUTES
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const trackerRoutes = require("./routes/trackerRoutes");
const chatbotroutes=require("./routes/chatbotRoutes")

app.use("/api/auth", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/period", trackerRoutes);
app.use("/api/chatbot",chatbotroutes)


// CONNECT DATABASE
connectDB();

// START SERVER
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;
