const BASE_URL = "http://localhost:3000/api";

let selectedCareer = "";
let userTestAnswers = [];
let chatId = null;

// ---------------- AUTH ----------------

async function register() {
  const username = document.getElementById("reg-username").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  selectedCareer = document.getElementById("career").value;

  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    credentials: "include",
    body: JSON.stringify({ username, email, password, interestedCareer: selectedCareer })
  });

  const data = await res.json();
  alert(data.message);

  showQuestions();
}

async function login() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    credentials: "include",
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  alert(data.message);

  selectedCareer = data.user.interestedCareer;
  showQuestions();
}

// ---------------- QUESTIONS ----------------

function showQuestions() {
  document.getElementById("auth").classList.add("hidden");
  document.getElementById("test").classList.remove("hidden");

  const container = document.getElementById("questions");
  container.innerHTML = "";

  const questions = getQuestions(selectedCareer);

  questions.forEach((q, i) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <p>${q.question}</p>
      ${q.options.map(opt => 
        `<label><input type="radio" name="q${i}" value="${opt}"> ${opt}</label><br>`
      ).join("")}
    `;
    container.appendChild(div);
  });
}

function getQuestions(career) {

  if (career === "Software Engineer") {
    return [
      {
        question: "Do you enjoy coding?",
        options: ["Love it", "It's okay", "Not really", "Hate it"]
      },
      {
        question: "Do you like solving logical problems?",
        options: ["Very much", "Sometimes", "Rarely", "Never"]
      },
      {
        question: "How do you feel about debugging?",
        options: ["Fun", "Okay", "Frustrating", "Avoid it"]
      }
    ];
  }

  return [
    {
      question: "Do you enjoy working with data?",
      options: ["Love it", "It's okay", "Not really", "Hate it"]
    },
    {
      question: "Are you interested in AI models?",
      options: ["Very interested", "Somewhat", "Not much", "Not at all"]
    },
    {
      question: "Do you like math/statistics?",
      options: ["Love it", "Okay", "Hard", "Avoid"]
    }
  ];
}

// ---------------- TEST SUBMIT ----------------

function submitTest() {
  const questions = getQuestions(selectedCareer);
  userTestAnswers = [];

  questions.forEach((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    if (selected) {
      userTestAnswers.push({
        question: q.question,
        userAnswer: selected.value
      });
    }
  });

  document.getElementById("test").classList.add("hidden");
  document.getElementById("chat").classList.remove("hidden");
}

// ---------------- CHAT ----------------

async function sendMessage() {
  const input = document.getElementById("messageInput");
  const message = input.value;

  addMessage("user", message);

  let body;

  if (!chatId) {
    body = {
      message,
      userTest: userTestAnswers
    };
  } else {
    body = {
      message,
      chat: chatId
    };
  }

  const res = await fetch(`${BASE_URL}/chats/message`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    credentials: "include",
    body: JSON.stringify(body)
  });

  const data = await res.json();

  chatId = data.chatId;

  addMessage("ai", data.aiMessage.content);

  input.value = "";
}

function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = role;
  div.innerText = `${role}: ${text}`;
  document.getElementById("messages").appendChild(div);
}

// ---------------- FETCH OLD MESSAGES ----------------

async function loadMessages() {
  if (!chatId) return;

  const res = await fetch(`${BASE_URL}/chats/${chatId}/messages`, {
    credentials: "include"
  });

  const data = await res.json();

  data.messages.forEach(msg => {
    addMessage(msg.role, msg.content);
  });
}