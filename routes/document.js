const express=require("express");
const multer=require("multer");
const fs=require("fs");
const path=require("path");
const mongoose=require("mongoose");

const Document=require("../models/Document");

const authMiddleware=require("../middleware/auth");

const router=express.Router();

const upload=multer({dest:"uploads/"});

router.get("/",authMiddleware,async(req,res)=>{
   try{
      const documents=await Document.find({owner: req.userId }). sort({createdAt: -1});
     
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


router.delete("/:id",authMiddleware,async(req,res)=>{
   try{
       if(!mongoose.isValidObjectId(req.params.id)){
        return res.status(400).json({message:"Invalid id"});
      } 
     const doc=await Document.findOne({_id:req.params.id,owner:req.userId});

if(!doc){
return res.status(404).json({message:"Document not found"});
}
try{
await fs.promises.unlink(path.join("uploads",doc.filename));
} 
catch (e){
  if(e.code!=="ENOENT") throw e;
}

await doc.deleteOne();

return res.json({message:"Document deleted"});
}
catch(err){
   console.log(err.code);
   return status(500).json({message:"Server error"});
}
});
 

module.exports=router;