const mongoose=require("mongoose");


const documentSchema=new mongoose.Schema({
 title:{ type:String, required:true},
 filename:{ type:String, required:true},
originalName:{type:String},
owner:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true}
},
{timestamps:true}
);
module.exports=mongoose.model("Document",documentSchema);