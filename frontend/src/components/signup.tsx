import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Signup = () => {
    const navigate = useNavigate();

    const[email,setEmail] = useState("");
    const[password,setPassword] = useState("");

    const handleSignup = async () => {
        try{
            await axios.post("https://vi-notes-backend-vr28.onrender.com/api/auth/signup", { email,password });

            alert("Signup Successful !");
            navigate("/notes");

        } catch (err:any){
            alert(err.response?.data?.error || err.response?.data || "Signup failed !");

        } finally{
            setEmail("");
            setPassword("");
        }
    };

    return (
        <div style={{  
            backgroundColor:"#f2f2f2",
            display:"flex",
            height:"100vh",
            justifyContent:"center",
            alignItems:"center"
        }}>
            <div style={{ 
                backgroundColor:"white", 
                textAlign: "center" ,
                padding:"30px",
                borderRadius:"10px",
                boxShadow:"0 0 10px rgba(0,0,0,0.1)",
                width:"300px"
            }}>

                <h2>Signup</h2>

                <input 
                    type="email" 
                    value={email}
                    placeholder="Enter Email" 
                    onChange={ (e) => setEmail(e.target.value)}
                    style={{ display: "block", margin: "10px auto", padding: "8px" }}
                />

                <input 
                    type="Password" 
                    value={password}
                    placeholder="Enter password" 
                    onChange={ (e) => setPassword(e.target.value)}
                    style={{ display: "block", margin: "10px auto", padding: "8px" }}
                />

                <button 
                    onClick={handleSignup}
                    style={{ marginTop: "10px", padding: "8px 16px" }}
                > Signup </button>

                <p style={{ marginTop: "10px" }}>
                    Already have an account or Continue with Google ? <Link to='/login'>Login</Link>
                </p>

            </div>
        </div>
    );
};

export default Signup ;