 const signupModalBtn = document.getElementById('signup-modal-btn');

document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    initChatbot();
});

function createParticles() {
    const container = document.getElementById('particles-container');
    const particleCount = 12;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        const size = Math.random() * 150 + 50;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.top = `${Math.random() * 100}vh`;

        const duration = Math.random() * 10 + 15;
        const delay = Math.random() * 5;
        particle.style.animationDuration = `${duration}s`;
        particle.style.animationDelay = `${delay}s`;

        container.appendChild(particle);
    }
}

function initChatbot() {
    const chatInput = document.getElementById("chat-input");
    const sendBtn = document.getElementById("send-btn");
    const chatBody = document.getElementById("chat-body");
    const typingIndicator = document.getElementById("typing-indicator");
    const questionCount = document.getElementById('question-count');
    const progress = document.getElementById('progress');
    const limitModal = document.getElementById('limit-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const signupBtn = document.querySelector('.signup-btn');
    const loginBtn = document.querySelector('.login-btn');

    let questionsAsked = 0;
    const MAX_QUESTIONS = 5;

    if (!chatInput || !sendBtn || !chatBody || !typingIndicator) {
        console.error("Required elements are missing in HTML.");
        return;
    }

    const updateQuestionCounter = () => {
        questionCount.textContent = questionsAsked;
        const progressPercentage = (questionsAsked / MAX_QUESTIONS) * 100;
        progress.style.width = `${progressPercentage}%`;

        if (progressPercentage >= 80) {
            progress.style.background = 'linear-gradient(to right, #ff9800, #ff5722)';
            questionCount.style.color = '#ff5722';
        } else if (progressPercentage >= 60) {
            progress.style.background = 'linear-gradient(to right, #ffc107, #ff9800)';
            questionCount.style.color = '#ff9800';
        }
    };

    const showTypingIndicator = () => {
        typingIndicator.style.display = "block";
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const hideTypingIndicator = () => {
        typingIndicator.style.display = "none";
    };

    const formatText = (text) => {
        return text.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                   .replace(/\*(.*?)\*/g, "<i>$1</i>")
                   .replace(/\n/g, "<br>");
    };

    const addMessage = (text, isUser = false) => {
        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", isUser ? "user-message" : "bot-message");
        messageDiv.innerHTML = formatText(text);

        const timeDiv = document.createElement("div");
        timeDiv.classList.add("message-time");
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        messageDiv.appendChild(timeDiv);
        chatBody.insertBefore(messageDiv, typingIndicator);
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const handleSendMessage = async () => {
        if (questionsAsked >= MAX_QUESTIONS) {
            showLimitModal();
            return;
        }

        const message = chatInput.value.trim();
        if (!message) return;

        chatInput.value = "";
        addMessage(message, true);
        showTypingIndicator();

        try {
            const response = await fetch("/api", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: message }),
            });

            if (!response.ok) throw new Error(`Server responded with ${response.status}`);

            const data = await response.json();
            hideTypingIndicator();
            addMessage(data.response || "<b>Error:</b> Sorry, something went wrong.");
        } catch (error) {
            hideTypingIndicator();
            console.error("Error fetching response:", error);
            addMessage("<b>Error:</b> Unable to fetch response. Please try again.");
        }

        questionsAsked++;
        updateQuestionCounter();
    };

    const showLimitModal = () => {
        limitModal.classList.add('show');
    };

    const hideLimitModal = () => {
        limitModal.classList.remove('show');
    };

    sendBtn.addEventListener("click", handleSendMessage);
    chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleSendMessage();
    });

    signupModalBtn.addEventListener('click', () => {
        window.location.href = 'signup.html';
        hideLimitModal();
    });

    closeModalBtn.addEventListener('click', hideLimitModal);
    signupBtn.addEventListener('click', () => {
        window.location.href = 'signup.html';
    });
    loginBtn.addEventListener('click', () => {
        window.location.href = 'login.html';
    });

    chatInput.focus();
}
