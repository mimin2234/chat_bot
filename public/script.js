// DOM Elements
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

// Conversation history to maintain context
let conversationHistory = [];

// Form submission handler
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI
  appendMessage("user", userMessage);

  // Add user message to conversation history
  conversationHistory.push({ role: "user", text: userMessage });

  // Clear input field
  input.value = "";
  input.focus();

  // Show temporary "Thinking..." bot message
  const thinkingElement = appendMessage("bot", createThinkingDots());

  try {
    // Send request to backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    // Check if response is successful
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    // Parse response
    const data = await response.json();

    // Validate result field exists
    if (!data.result) {
      throw new Error("No response received from server.");
    }

    // Add bot response to conversation history
    conversationHistory.push({ role: "model", text: data.result });

    // Replace "Thinking..." message with actual response
    thinkingElement.innerHTML = escapeHtml(data.result);
  } catch (error) {
    // Replace "Thinking..." message with error message
    const errorMessage = `❌ Failed to get response: ${error.message}`;
    thinkingElement.textContent = errorMessage;
    console.error("Chat error:", error);
  }
});

/**
 * Append a message to the chat box
 * @param {string} sender - "user" or "bot"
 * @param {string|HTMLElement} content - Message text or HTML element
 * @returns {HTMLElement} - The created message element
 */
function appendMessage(sender, content) {
  const messageContainer = document.createElement("div");
  messageContainer.className = "message-container flex";

  if (sender === "user") {
    messageContainer.classList.add("justify-end");
  } else {
    messageContainer.classList.add("justify-start");
  }

  const messageBubble = document.createElement("div");
  messageBubble.className =
    "max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed";

  if (sender === "user") {
    messageBubble.className +=
      " bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-br-none";
  } else {
    messageBubble.className +=
      " bg-gray-100 text-gray-800 rounded-bl-none border border-gray-200";
  }

  if (typeof content === "string") {
    messageBubble.textContent = content;
  } else {
    messageBubble.appendChild(content);
  }

  messageContainer.appendChild(messageBubble);
  chatBox.appendChild(messageContainer);

  // Auto-scroll to latest message
  chatBox.scrollTop = chatBox.scrollHeight;

  return messageBubble;
}

/**
 * Create animated thinking dots element
 * @returns {HTMLElement} - The thinking dots element
 */
function createThinkingDots() {
  const container = document.createElement("div");
  container.className = "thinking-dots text-gray-500";

  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("span");
    container.appendChild(dot);
  }

  return container;
}

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
