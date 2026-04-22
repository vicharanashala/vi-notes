import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import './App.css';

function Home() {
  const [myText, setMyText] = useState("");
  const [username, setUsername] = useState("");
  const [typingLogs, setTypingLogs] = useState([]);
  const [lastTime, setLastTime] = useState(0);
  
  const [isSubmitting, setIsSubmitting] = useState(false); 
  
  const navigate = useNavigate(); 

  const onTypeThing = (event) => {
    setMyText(event.target.value);
  };

  const handleTheKeyPress = (e) => {

    let currentTime = new Date().getTime();
    let timeDifference = 0;

    if (lastTime !== 0) {
      timeDifference = currentTime - lastTime;
    }

    let newLogInfo = {
      theKey: e.key,
      timeItHappened: currentTime,
      speedFromLastOne: timeDifference
    };

    let tempArray = [...typingLogs];
    tempArray.push(newLogInfo);
    setTypingLogs(tempArray);
    console.log("key was hit: " + e.key + " at time difference : " + timeDifference);

    setLastTime(currentTime);
  };

  const clearEverything = () => {
    setMyText("");
    setTypingLogs([]);
    setLastTime(0);
  }

  const handlePaste = (e) => {
    let pastedContent = (e.clipboardData || window.clipboardData).getData('text')
    console.log('Pasted content : ' + pastedContent);

    let currentTime = new Date().getTime();
    let timeDifference = 0;

    if (lastTime !== 0) {
      timeDifference = currentTime - lastTime;
    }


    let newLogInfo = {
      
      theKey: "Pasted : " + pastedContent,
      timeItHappened: currentTime,
      speedFromLastOne: timeDifference
    };

    let tempArray = [...typingLogs];
    tempArray.push(newLogInfo);
    setTypingLogs(tempArray);

    setLastTime(currentTime);
  }

  const submitHandler = async () => {
    let dataInfo = {
      username: username,
      content: myText,
      typingLogs: typingLogs,
    };
    
    console.log("Submitting with data : ", dataInfo);

    setIsSubmitting(true);
    
    try {
      const response = await fetch("http://localhost:3000/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataInfo)
      });
      
      const responseData = await response.json();
      const sessionID = responseData.sessionID;
      console.log(responseData);

      if (sessionID) {
        navigate('/results/' + sessionID);
      } else {
        setIsSubmitting(false);
        console.log("Failed to retrieve session ID from server.");
      }
    } catch (error) {
      console.error("Error: ", error);
      setIsSubmitting(false); 
    }
  }

  const usernameChangeHandler = (e) => {
    setUsername(e.target.value);
  }

  return (
    <div className="my-cool-app-wrapper">
      <div className="center-container">
        <div className="layout-flex">
          <label className="username-lable">Enter your name here : </label>
          <input className="username-input" type='text' onChange={usernameChangeHandler} value={username} />
          
          <div className="box-area">
            <label>Text Editor Area:</label>
            <textarea
              value={myText}
              onChange={onTypeThing}
              onKeyDown={handleTheKeyPress}
              onPaste={handlePaste}
              className="the-textarea"
              placeholder="Start typing here..."
              disabled={isSubmitting}
            ></textarea>

            <button onClick={clearEverything} className="clear-btn" disabled={isSubmitting}>
              Clear Data
            </button>
            
            <button 
              onClick={submitHandler} 
              className="submit-btn" 
              disabled={(username === "" || myText === "" || isSubmitting) ? true : false}
            >
              {isSubmitting ? "Generating report..." : "Submit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Error({ details }) {
  return (
    <div className='error'>
      <h2 className='error-title'>Error occured</h2>
      <h3 className='error-details'>{details}</h3>
    </div>
  )
}

function Results() {
  const { sessionID } = useParams();
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function getMyData() {
      try {
        const response = await fetch('http://localhost:3000/results/' + sessionID);

        if (!response.ok) {
          setErrorMsg("Server gave an error: " + response.status);
          return;
        }

        const resultData = await response.json();
        console.log(resultData);
        setData(resultData);

      } catch (error) {
        setErrorMsg(error.toString());
      }
    }
    
    getMyData();
  }, [sessionID]);

  if (errorMsg !== "") {
    return <Error details={errorMsg} />;
  }

  if (data === null) {
    return <div>Loading results... give it a sec!</div>;
  }

  return (
    <>
      <div className='results-container'>
        <div className='overall-score result-card'>Overall Score : <span>{data.overallScore}</span>% Human</div>
        <div className='behavioral-metrics result-card'>
          <div className='result-card-title'>Behavioral Metrics</div>
          <div className='result-card-label'>The Paste-to-Type Ratio: <span>{data.pasteToTypeRatio}</span>%</div>
          <div className='result-card-label'>Revision and Backspace Index: <span>{data.revisionBackspaceIndex}</span></div>
          <div className='result-card-label'>Inter-Keystroke Timing: <span>{data.interKeystrokeTiming}</span>ms</div>
          <div className='result-card-label'>Pause Analysis: <span>{data.pauseAnalysis}</span></div>
        </div>
        <div className='time-based-metrics result-card'>
          <div className='result-card-title'>Time-Based Metrics</div>
          <div className='result-card-label'>Total Active Time: <span>{data.totalActiveTime}</span></div>
          <div className='result-card-label'>Document Length: <span>{data.documentLength}</span></div>
        </div>
        <div className='content-metrics result-card'>
          <div className='result-card-title'>Content Metrics</div>
          <div className='result-card-label'>Perplexity Score: <span>{data.perplexityScore}</span></div>
          <div className='result-card-label'>Burstiness Score: <span>{data.burstinessScore}</span></div>
        </div>
      </div>
      <a href={'http://localhost:3000/download/' + sessionID}>
        <button className='download-report-btn'>Download Report</button>
      </a>
    </>
  )
}

function Verify() {
  const { sessionID } = useParams();
  const [verifyData, setVerifyData] = useState(null);
  let [isLoading, setIsLoading] = useState(true);
  var [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    console.log("Fetching verification data for session ID: ", sessionID);
    
    fetch('http://localhost:3000/results/' + sessionID)
      .then(function(response) {
        console.log("Response received!!");
        if (response.ok == false) {
          setErrorMsg("Something went wrong status: " + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        console.log("The data is :", data);
        setVerifyData(data);
        setIsLoading(false);
      })
      .catch(function(error) {
        console.log("Catch block error: ", error);
        setErrorMsg(error.toString());
        setIsLoading(false);
      });
  }, []);

  if (errorMsg !== "") {
    return (
      <div className="verify-error-msg">
        ERROR: {errorMsg}
      </div>
    )
  }

  return (
    <div>
      {isLoading === true ? (
        <h2>Loading data please wait...</h2>
      ) : (
        <div className="verify-container">
          <h1 className="verify-title">
            Verification Page
          </h1>
          
          <div className="verify-author-section">
            <h3>Author Name:</h3>
            <p className="verify-author-name">{verifyData.name}</p>
          </div>

          <div className="verify-score-box">
            <h3>Scores:</h3>
            <ul>
              <li><b>Overall Score:</b> {verifyData.overallScore}% Human</li>
              <li><b>Paste/Type Ratio:</b> {verifyData.pasteToTypeRatio}%</li>
              <li><b>Perplexity:</b> {verifyData.perplexityScore}%</li>
              <li><b>Burstiness:</b> {verifyData.burstinessScore}%</li>
            </ul>
          </div>

          <br />
          
          <div className="verify-content-section">
            <h3 className="verify-content-title">Content Used to Verify:</h3>
            <div className="verify-content-box">
              {verifyData.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <nav>
        <h1 className="main-title">Vi-Notes</h1>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/results/:sessionID" element={<Results />} />
        <Route path="/verify/:sessionID" element={<Verify />} />
      </Routes>
    </Router>
  )
}

export default App;