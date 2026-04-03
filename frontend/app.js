const analyzeBtn = document.getElementById('analyzeBtn');
const resultBox = document.getElementById('resultBox');
const riskScore = document.getElementById('riskScore');
const verdict = document.getElementById('verdict');
const flagList = document.getElementById('flagList');
const imageUpload = document.getElementById('imageUpload');
const previewImg = document.getElementById('previewImg');
const ocrStatus = document.getElementById('ocrStatus');

// Image preview
imageUpload.addEventListener('change', function() {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      previewImg.src = e.target.result;
      previewImg.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

// Analyze button
analyzeBtn.addEventListener('click', async function() {
  let jobText = document.getElementById('jobText').value.trim();

  // If image uploaded — extract text first
  if (imageUpload.files.length > 0 && jobText === '') {
    ocrStatus.style.display = 'block';
    ocrStatus.textContent = '📖 Reading image... please wait';

    const { data: { text } } = await Tesseract.recognize(
      imageUpload.files[0],
      'eng'
    );

    jobText = text.trim();
    ocrStatus.textContent = '✅ Image read successfully!';
    console.log('Extracted text:', jobText);

    if (jobText === '') {
      alert('Could not read text from image. Please try a clearer image!');
      ocrStatus.style.display = 'none';
      return;
    }
  }

  if (jobText === '') {
    alert('Please paste a job description or upload an image!');
    return;
  }

  // Send to backend
  const response = await fetch('http://localhost:5000/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jobText }),
  });

  const data = await response.json();

  // Show result box
  resultBox.style.display = 'block';

  // Update score
  riskScore.textContent = data.score;

  // Update verdict
  verdict.textContent = data.verdict;
  verdict.className = '';
  if (data.verdict === 'Safe') {
    verdict.classList.add('verdict-safe');
  } else if (data.verdict === 'Suspicious') {
    verdict.classList.add('verdict-suspicious');
  } else {
    verdict.classList.add('verdict-fake');
  }

  // Update flag list
  flagList.innerHTML = '';
  if (data.flags.length === 0) {
    flagList.innerHTML = '<li style="color:green">No red flags found!</li>';
  } else {
    data.flags.forEach(function(flag) {
      const li = document.createElement('li');
      li.textContent = flag;
      flagList.appendChild(li);
    });
  }
});
// Chatbot responses
const chatResponses = {
  "fake job": "Fake jobs often promise high salary, ask for personal details, and have no proper interview process!",
  "red flags": "Red flags include: unrealistic salary, work from home with no experience, asking for bank details, urgent hiring!",
  "how to check": "Paste the job description in the box above and click Analyze Job — our AI will check it for you!",
  "salary": "If a job promises very high salary with no experience needed — it is likely fake!",
  "work from home": "Work from home jobs can be real, but be careful if they ask for money or personal details upfront!",
  "experience": "Legitimate jobs always mention required skills and experience. No experience needed is a red flag!",
  "interview": "Real companies always conduct interviews. If there is no interview — be careful!",
  "bank": "Never share your bank details with an employer before starting a job — it is a scam!",
  "hello": "Hello! Ask me anything about fake job detection!",
  "hi": "Hi there! How can I help you stay safe from fake jobs?",
};

function getBotResponse(userText) {
  const text = userText.toLowerCase();
  for (const key in chatResponses) {
    if (text.includes(key)) {
      return chatResponses[key];
    }
  }
  return "I am not sure about that. Try asking about red flags, salary, interviews, or how to check a job posting!";
}

const chatBtn = document.getElementById('chatBtn');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');

function addMessage(text, isUser) {
  const div = document.createElement('div');
  div.classList.add(isUser ? 'user-message' : 'bot-message');
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatBtn.addEventListener('click', function() {
  const userText = chatInput.value.trim();
  if (userText === '') return;

  addMessage(userText, true);
  chatInput.value = '';

  setTimeout(function() {
    const response = getBotResponse(userText);
    addMessage(response, false);
  }, 500);
});

chatInput.addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    chatBtn.click();
  }
});