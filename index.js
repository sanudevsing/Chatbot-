document.addEventListener("DOMContentLoaded", () => {
    createParticles();
    initChatbot();
});

function createParticles() {
    const container = document.getElementById("particles-container");
    if (!container) return;

    const particleCount = 12;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement("div");
        particle.classList.add("particle");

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

    if (!chatInput || !sendBtn || !chatBody || !typingIndicator) {
        console.error("Required elements are missing in HTML.");
        return;
    }

    const showTypingIndicator = () => {
        typingIndicator.style.display = "block";
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const hideTypingIndicator = () => {
        typingIndicator.style.display = "none";
    };

    const formatText = (text) => {
        // Ensure proper HTML formatting for both user and bot messages
        return text.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                   .replace(/\*(.*?)\*/g, "<i>$1</i>")
                   .replace(/\n/g, "<br>");
    };

    const addMessage = (text, isUser = false) => {
        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", isUser ? "user-message" : "bot-message");

        // Apply formatting to both user and bot messages
        messageDiv.innerHTML = formatText(text);

        const timeDiv = document.createElement("div");
        timeDiv.classList.add("message-time");
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        messageDiv.appendChild(timeDiv);
        chatBody.insertBefore(messageDiv, typingIndicator);
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const handleSendMessage = async () => {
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
    };

    sendBtn.addEventListener("click", handleSendMessage);
    chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleSendMessage();
    });

    chatInput.focus();
}





