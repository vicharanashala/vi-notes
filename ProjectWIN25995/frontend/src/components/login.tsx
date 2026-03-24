import './../App.css'

function Login() {

const handleLogin= async (e:any)=>{
  e.preventDefault();
const email=e.target.email.value
const regex = /^(?=[a-z0-9.]{6,30}@gmail\.com$)(?!.*\.{2,})[a-z0-9](?:[a-z0-9.]*[a-z0-9])?@gmail\.com$/;
const isValid = regex.test(email);
if(!isValid){
        alert('Incorrect Email Id');
    return
}
const password=e.target.password.value
try{
const res=await fetch("http://localhost:5001/login",{
  method:"POST",
  headers:{
    "Content-Type":"application/json"
  },
  body:JSON.stringify({
    email:email,
    password:password
  })
});

const data = await res.json();

if(data.success){
  alert("Login Success")
}else{
  alert(data.message)
}

}
catch(err){
console.log(err);
}
}

  return (
    <div >
  
<div className="container">
<h1>Log In</h1>
<form onSubmit={handleLogin} autoComplete="off" id="myForm" >
<label>Email : <input type="text" name="email" required autoComplete="off"/></label>
<label>Password : <input type="password"
name="password" required autoComplete="off"/></label>


<div className="buttons">
<button type="submit"  className="submitBtn">Submit</button>

</div>
</form>
</div>
    
    </div>
  )
}

export default Login;