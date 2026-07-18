const API_KEY = "AQ.Ab8RN6IVq0ggzrfpunNx-ENLwSzWNCv8J9yU28JHrS4TCrircQ"; // Google AI Studio se li hui key
const chatBox = document.getElementById('chat-box');
const sendBtn = document.getElementById('send-btn');
const userInput = document.getElementById('user-input');

sendBtn.onclick = sendMessage;

// Enter se bhi send ho
userInput.addEventListener("keypress", function(e){
  if(e.key === "Enter"){
    sendMessage();
  }
});

async function sendMessage() {
  const question = userInput.value.trim();
  if(!question) return;

  addMessage(question, 'user');
  userInput.value = '';

  // Button ko 1 dafa hi click hone do
  sendBtn.disabled = true;
  sendBtn.innerText = "⏳";

  const loadingId = addMessage("Socha raha hun...", 'bot'); // Loading msg

  const answer = await getGeminiAnswer(question);

  // "socha raha hun" wala msg update kar do
  document.getElementById(loadingId).innerHTML = formatText(answer);

  // Button wapis on
  sendBtn.disabled = false;
  sendBtn.innerText = "➤";
  userInput.focus();
}

async function getGeminiAnswer(prompt) {
  // 3 Backup Models
  const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro"];

  for(let model of models){
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are "Ijaz Ai", a helpful assistant made by M Ijaz GHS 124Nb. Always reply in simple Urdu with proper formatting. Use **bold** for headings. Question: ${prompt}`
            }]
          }],
          "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 1000
          }
        })
      });

      const data = await res.json();

      if(data.error){
        console.log(`${model} Error:`, data.error.message);
        continue;
      }

      if(data.candidates && data.candidates[0]?.content?.parts?.[0]?.text){
        return data.candidates[0].content.parts[0].text;
      }

    } catch(e) {
      console.log(`${model} Failed:`, e);
      continue;
    }
  }
  return "❌ Server busy hai. 2 minute baad dobara try karein ya API key check karein.";
}

function addMessage(text, sender) {
  const div = document.createElement('div');
  const msgId = 'msg-' + Date.now();
  div.id = msgId;
  div.className = `message ${sender}`;
  div.innerHTML = formatText(text); // innerHTML for formatting
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgId;
}

// **bold** aur \n ko theek karne ke liye
function formatText(text){
  return text
   .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') // **bold**
   .replace(/\n/g, '<br>'); // new line
}
