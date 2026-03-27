let startTime = Date.now();
let keystrokes = 0;
let pauses = 0;
let lastKeyTime = Date.now();
let pasted = false;

const editor = document.getElementById("editor");

editor.addEventListener("keydown", () => {
  let now = Date.now();

  if (now - lastKeyTime > 2000) {
    pauses++;
  }

  keystrokes++;
  lastKeyTime = now;
});

editor.addEventListener("paste", () => {
  pasted = true;
});

async function generateReport() {
  let totalTime = (Date.now() - startTime) / 1000;
  let speed = keystrokes / totalTime;

  let data = {
    speed,
    pauses,
    pasted
  };

  const res = await fetch("http://localhost:5000/save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await res.json();

  document.getElementById("report").innerHTML = `
    <h3>Report</h3>
    <p>Typing Speed: ${speed.toFixed(2)}</p>
    <p>Pauses: ${pauses}</p>
    <p>Pasted: ${pasted ? "YES" : "NO"}</p>
    <p><b>${result.message}</b></p>
  `;
}