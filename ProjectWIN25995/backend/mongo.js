const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app=express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/mydb")
.then(()=>console.log("DB connected"))
.catch(err=>console.log(err));

const UserSchema=new mongoose.Schema({
    email:{type:String,unique: true},
    password:String
});

const verifier=mongoose.model("User",UserSchema);

app.post("/login",async (req,res)=>{
    console.log(req.body);
    const {email,password}=req.body;
    

    try{
        const user=await verifier.findOne({email});

        if(!user){
            return res.json({success:false,message:"No email found"});
        }

        const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({ success: false ,message:"Invalid password"});
    }

        const token = jwt.sign(
      { userId: user._id },
      "secretkey",   
      { expiresIn: "1h" }
    );

    return res.json({ success: true, token });
    }catch(err){
       return res.status(500).json({error:err})
    }
})
app.post("/register",async (req,res)=>{
  

      console.log(req.body);
    const {email,password}=req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
    try{
          const user=await verifier.findOne({email});
 if(user){
            res.json({success:false,message:"User already registered"});
            const user2 = await verifier.find({});
console.log(user2);

        }else{
          
        await verifier.create({email,password:hashedPassword});
        
        const user2=await verifier.findOne({email});

        if(user2){
            res.json({success:true});
        }else{
            res.json({success:false,message:"Error in registering"});
        }
    }
    }
    catch(err){
        res.status(500).json({error:err})
    }
})
app.listen(5001,()=>{
    console.log("http://localhost:5001/")
})