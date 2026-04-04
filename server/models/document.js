const mongoose = require("mongoose");
const noteSchema = new mongoose.Schema({
     user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title:{
    type:String,
    default:"Untitled",
    trim:true
},
    content:{
    type:String,
    default:"",
},
    wordCount: {
      type: Number,
      default: 0,
    },
},{

    timestamps:true,
}
)
module.exports = mongoose.model("Note", noteSchema);
