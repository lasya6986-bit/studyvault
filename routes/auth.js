const express=require("express");
const bcrypt=require("bcryptjs");
const User=require("../models/User");
const jwt=require("jsonwebtoken");
const authMiddleware=require("../middleware/auth");
const router=express.Router();

router.post("/register",async(req,res)=>{
try{
const {name,email,password}=req.body;
if(!name || !email || !password){
   return res.status(400).json({message:"All fields required"});
}

const existingUser=await User.findOne({email});

if(existingUser){
  return res.status(400).json({message:"Email already exists"});
}

const hashedPassword=await bcrypt.hash(password,10);

await User.create({name,email,password:hashedPassword});

res.status(201).json({message:"User registered successfully"});
}

catch(error){
  res.status(500).json({message:"Server error"});
}
});


router.post("/login",async(req,res)=>{
try{
const {email,password}=req.body;
if(!email || !password){
   return res.status(400).json({message:"All fields required"});
}
const user=await User.findOne({email});
if(!user){
  return res.status(401).json({message:"Invalid credentials"});
}
const isMatch = await bcrypt.compare(password, user.password);

if (!isMatch) {
  return res.status(401).json({ message: "Invalid credentials" });
}

const token=jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

return res.json({token});
}

catch(error){
  res.status(500).json({message:"Server error"});
}
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


module.exports=router;