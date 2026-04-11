const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let sessions = [];

app.get("/" , (req,res) => {
    res.send("Server is running");
});

app.get("/sessions" , (req,res) => {
    res.json(sessions);
})

app.listen(PORT , () =>{
    console.log(`Server running on port ${PORT}`);
})

app.post("/save-session" , (req,res) => {
    const data = req.body;

    sessions.push(data);

    console.log("All sessions", sessions);

    res.send("Session Received");
    
});