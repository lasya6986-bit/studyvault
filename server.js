

require("dotenv").config();

if (process.env.USE_GOOGLE_DNS === "true") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const express = require("express");
const mongoose = require("mongoose");
const cors=require("cors");
const app = express();

const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:5173"].filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err.message));

app.get("/", (req, res) => {
  res.send("StudyVault API is running");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/documents",require("./routes/document"));

app.use((err,req,res,next)=>{
  if(err.code === "LIMIT_FILE_SIZE"){
    return res.status(400).json({message: "File too large (max 10 MB)"});
  }
  return res.status(400).json({message: err.message || "Something went wrong"});
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});