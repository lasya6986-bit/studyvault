const express=require("express");
const multer=require("multer");

const Document=require("../models/Document");

const authMiddleware=require("../middleware/auth");

const router=express.Router();

const upload=multer({dest:"uploads/"});

router.get("/",authMiddleware,async(req,res)=>{
   try{
      let documents=await Document.find({owner: req.userId }). sort({createdAt: -1});
     
       res.json(documents);
} 
catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Server error"
        });
    }
});
router.post("/", authMiddleware, upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a file"
            });
        }

        if (!req.body.title) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        const newDocument = await Document.create({
            title: req.body.title,
            filename: req.file.filename,
            originalName: req.file.originalname,
            owner: req.userId
        });

        return res.status(201).json({
            message: "Document uploaded successfully",
            document: newDocument
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Server error"
        });
    }
});


module.exports=router;