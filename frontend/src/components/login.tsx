import axios from "axios";
import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
    const navigate = useNavigate();

    const[email,setEmail] = useState("");
    const[password,setPassword] = useState("");

    const handleLogin = async () => {
        try{
            const res = await axios.post("https://vi-notes-backend-vr28.onrender.com/api/auth/login", { 
                email:email.trim(),
                password : password.trim() 
            });
            localStorage.setItem("token",res.data.token);

            alert("Login Successful !");
            navigate("/notes");

        } catch (err:any){
            alert(err.response?.data?.error || (
                typeof err.response?.data === "string" ? err.response.data : null ) || 
                "Login failed !");

        } finally{
            setEmail("");
            setPassword("");
        }
    };

    const handleGoogleLogin = async (credentialResponse:any) => {
        try{
            const res = await axios.post(
                "https://vi-notes-backend-vr28.onrender.com/api/auth/google",
                { token : credentialResponse.credential }
            );

            localStorage.setItem("token",res.data.token);
            alert("Login with google successfull !");
            navigate('/notes');

        } catch(err:any){
            alert(err.response?.data?.error || "Login with google failed")
        }
    };

    return(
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

                <h2>Login</h2>

                <input 
                    type="email" 
                    value = {email}
                    placeholder="Enter Email" 
                    onChange={ (e) => setEmail(e.target.value)}
                    style={{ display: "block", margin: "10px auto", padding: "8px" }}
                />

                <input 
                    type="Password" 
                    value = {password}
                    placeholder="Enter password" 
                    onChange={ (e) => setPassword(e.target.value)}
                    style={{ display: "block", margin: "10px auto", padding: "8px" }}
                />

                <button 
                    onClick={handleLogin} 
                    style={{ marginTop: "10px", padding: "8px 16px" }}
                > Login </button>

                <p style ={{ margin:"15px "}}>-------------OR------------</p>

                <div style = {{ display:"flex" , justifyContent :"center"}}>
                    <GoogleLogin 
                        onSuccess={handleGoogleLogin}
                        onError={ () => alert("Login with google failed")}
                    />    
                </div>

                <p style={{ marginTop: "10px" }}>
                    Don't have an account? <Link to="/">Signup</Link>
                </p>
                
            </div>
        </div>
    );
};

export default Login ; 