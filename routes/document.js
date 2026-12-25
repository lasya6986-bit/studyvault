const express=require("express");
const multer=require("multer");
const fs=require("fs");
const path=require("path");
const mongoose=require("mongoose");

const Document=require("../models/Document");

const authMiddleware=require("../middleware/auth");

fs.mkdirSync("uploads", { recursive: true });

const router=express.Router();

const storage = multer.diskStorage({
    destination:(req,file,cb)=> cb(null,"uploads/"),
    filename:(req,res,cb) =>{
        const unique= Date.now() + "-" + Math.round(Math.random()*1e9);
        cb(null,unique+ ".pdf");
    },
});

const fileFilter=(req,file,cb)=>{
    if(file.mimetype === "application/pdf"){
        cb(null,true);
    }
    else{
        cb(new Error("Only pdf files are allowed"));
    }
};

const upload=multer({
    storage,
    fileFilter,
    limits:{fileSize: 10*1024*1024},
});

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

            await fs.promises.unlink(req.file.path);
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