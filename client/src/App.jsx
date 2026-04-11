import { useState , useRef , useEffect} from "react";


function App() {

  const [text , setText] = useState("");
  const lastKeyTime = useRef(null);
  const [timings , setTimings] = useState([]);
  const [allSessions , setAllSessions] = useState([]);
  const [pastedLength, setPastedLength] = useState(0);

  const handleSave = async () => {
    const sessionData = {
      text ,
      timings ,
      timestamp : Date.now(),
    };

    try{
      const response = await fetch("http://localhost:5000/save-session",{
        method : "POST",
        headers : {
          "Content-Type" : "application/json",
        },
        body : JSON.stringify(sessionData),
      });

      const result = await response.text();
      console.log(result);
    }
    catch(error){
      console.error("Error: ", error);
    }
  };

  const fetchSessions = async () => {
    try{
      const response = await fetch("http://localhost:5000/sessions");
      const data = await response.json();
      
      console.log("Fetched:", data);

      setAllSessions(data);

    }
    catch(error){
      console.log("Error fetching sessions" , error);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("session");

    if(saved){
      const parsed = JSON.parse(saved);
      setText(parsed.text);
      setTimings(parsed.timings);
    }
  },[]);
  return (
    <div>
      <h1>Vi-Notes</h1>
      
      <textarea 
        value = {text}

        onChange={(e) => setText(e.target.value)}
        
        // pasted content detection + length
        onPaste={(e) => {
          const pastedText = e.clipboardData.getData("text");
          const length = pastedText.length;

          console.log("Pasted length:", length);

          setPastedLength(length); 
        }}
        
        // key press detection + time interval
        onKeyDown = {() => {
          const currentTime = Date.now();
          if (lastKeyTime.current != null){
            const diff = currentTime - lastKeyTime.current;
            console.log("Time between keys:" , diff , "ms");
            setTimings((prev) => [...prev , diff]);

          }
          
          lastKeyTime.current = currentTime;

        }}
        placeholder="Type here..." 
        rows = {10}
        style = {
          {width : "100%" , padding : "10px"}
        }
      />

      

      <button onClick ={handleSave}> Save Session</button>
      <button onClick = {fetchSessions}>Load Sessions</button>
      <p>Word Count: {text.split(" ").filter(Boolean).length}</p>
      <p>Text: {text}</p>
      <p>Pasted characters: {pastedLength}</p>
      <div>
        <p>Saved Sessions: </p>
        <p>Total Sessions: {allSessions.length}</p>
        {allSessions.map((session,index) => (
          <div key = {index}>
            <p>{session.text}</p>
            <p>{JSON.stringify(session.timings)}</p>
            <hr />
          </div>
        ))}
      </div>
        
      </div>
    
  );
}

export default App;