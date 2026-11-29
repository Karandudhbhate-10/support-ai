(function () {
  const scriptTag = document.currentScript;
  if (!scriptTag) {
    console.error("Could not locate chatbot script tag.");
    return;
  }

  let api_url = "https://support-ai-puce.vercel.app/api/chat";
  try {
    if (scriptTag.src) {
      api_url = new URL("/api/chat", scriptTag.src).toString();
    }
  } catch {
    // Fallback to default api_url
  }

  const ownerId = scriptTag.getAttribute("data-owner-id");

  if (!ownerId) {
    console.error("Owner ID is required for the chat bot.");
    return;
  }

  // Inject scoped styles
  const style = document.createElement("style");
  style.textContent = `
    .support-ai-root, .support-ai-root * {
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    }

    .support-ai-launcher {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 54px;
      height: 54px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: linear-gradient(135deg, #27272a 0%, #09090b 100%);
      color: #ffffff;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      z-index: 1000;
      box-shadow: 0 12px 28px -6px rgba(9, 9, 11, 0.42), 0 4px 10px -2px rgba(9, 9, 11, 0.22);
      transition: transform 180ms ease-out, box-shadow 180ms ease-out, background 180ms ease-out;
    }

    .support-ai-launcher:hover {
      transform: translateY(-2px) scale(1.04);
      box-shadow: 0 16px 34px -6px rgba(9, 9, 11, 0.5), 0 6px 14px -2px rgba(9, 9, 11, 0.28);
    }

    .support-ai-launcher:active {
      transform: scale(0.95);
    }

    .support-ai-launcher:focus-visible,
    .support-ai-close:focus-visible,
    .support-ai-send:focus-visible {
      outline: 2px solid #18181b;
      outline-offset: 3px;
    }

    .support-ai-close:focus-visible {
      outline-color: #ffffff;
      outline-offset: 2px;
    }

    .support-ai-window {
      position: fixed;
      bottom: 86px;
      right: 20px;
      width: min(360px, calc(100vw - 32px));
      height: min(500px, calc(100vh - 112px));
      border-radius: 20px;
      background-color: #ffffff;
      border: 1px solid rgba(9, 9, 11, 0.08);
      box-shadow: 0 24px 54px -12px rgba(9, 9, 11, 0.28), 0 6px 18px -4px rgba(9, 9, 11, 0.12);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 1000;
      transform-origin: bottom right;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(10px) scale(0.94);
      transition: opacity 180ms ease-out, transform 220ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 220ms;
    }

    .support-ai-window.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0) scale(1);
      transition: opacity 180ms ease-out, transform 220ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0s;
    }

    .support-ai-header {
      background: linear-gradient(135deg, #18181b 0%, #09090b 100%);
      color: #ffffff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .support-ai-header-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .support-ai-avatar {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      flex-shrink: 0;
    }

    .support-ai-title {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: -0.01em;
      line-height: 1.25;
    }

    .support-ai-status {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: #a1a1aa;
      margin-top: 2px;
    }

    .support-ai-dot {
      width: 7px;
      height: 7px;
      border-radius: 9999px;
      background-color: #22c55e;
      box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.25);
    }

    .support-ai-close {
      width: 30px;
      height: 30px;
      border-radius: 9999px;
      border: none;
      background: rgba(255, 255, 255, 0.08);
      color: #e4e4e7;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
    }

    .support-ai-close:hover {
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
    }

    .support-ai-close:active {
      transform: scale(0.92);
    }

    .support-ai-messages {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      background: linear-gradient(180deg, #fafafa 0%, #f4f4f5 100%);
      display: flex;
      flex-direction: column;
      gap: 10px;
      scrollbar-width: thin;
      scrollbar-color: #d4d4d8 transparent;
    }

    .support-ai-messages::-webkit-scrollbar {
      width: 5px;
    }

    .support-ai-messages::-webkit-scrollbar-thumb {
      background: #d4d4d8;
      border-radius: 9999px;
    }

    .support-ai-msg {
      display: flex;
      font-size: 13.5px;
      animation: support-ai-fade-up 180ms ease-out both;
    }

    .support-ai-msg.user {
      justify-content: flex-end;
    }

    .support-ai-msg.bot {
      justify-content: flex-start;
    }

    .support-ai-bubble {
      max-width: 80%;
      padding: 10px 13px;
      border-radius: 16px;
      line-height: 1.45;
      word-wrap: break-word;
      white-space: pre-wrap;
    }

    .support-ai-msg.user .support-ai-bubble {
      background: linear-gradient(135deg, #27272a 0%, #09090b 100%);
      color: #ffffff;
      border-bottom-right-radius: 5px;
      box-shadow: 0 2px 8px rgba(9, 9, 11, 0.16);
    }

    .support-ai-msg.bot .support-ai-bubble {
      background: #ffffff;
      color: #18181b;
      border: 1px solid #e4e4e7;
      border-bottom-left-radius: 5px;
      box-shadow: 0 2px 6px rgba(9, 9, 11, 0.04);
    }

    .support-ai-typing {
      display: flex;
      gap: 4px;
      align-items: center;
      padding: 3px 2px;
    }

    .support-ai-typing span {
      width: 6px;
      height: 6px;
      background: #71717a;
      border-radius: 50%;
      animation: support-ai-bounce 1.2s infinite ease-in-out;
    }

    .support-ai-typing span:nth-child(2) { animation-delay: 0.18s; }
    .support-ai-typing span:nth-child(3) { animation-delay: 0.36s; }

    .support-ai-footer {
      padding: 10px 12px 12px;
      background: #ffffff;
      border-top: 1px solid #e4e4e7;
    }

    .support-ai-composer {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #f4f4f5;
      border: 1px solid #e4e4e7;
      border-radius: 14px;
      padding: 5px 5px 5px 12px;
      transition: background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }

    .support-ai-composer:focus-within {
      background: #ffffff;
      border-color: #18181b;
      box-shadow: 0 0 0 3px rgba(24, 24, 27, 0.08);
    }

    .support-ai-input {
      flex: 1;
      border: none;
      background: transparent;
      color: #18181b;
      font-size: 13.5px;
      line-height: 1.4;
      outline: none;
      min-width: 0;
    }

    .support-ai-input::placeholder {
      color: #71717a;
    }

    .support-ai-send {
      width: 34px;
      height: 34px;
      border: none;
      border-radius: 10px;
      background: #09090b;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 150ms ease, transform 150ms ease, opacity 150ms ease;
    }

    .support-ai-send:hover:not(:disabled) {
      background: #27272a;
    }

    .support-ai-send:active:not(:disabled) {
      transform: scale(0.93);
    }

    .support-ai-send:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    @keyframes support-ai-bounce {
      0%, 80%, 100% {
        transform: scale(0.6);
        opacity: 0.35;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }

    @keyframes support-ai-fade-up {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .support-ai-launcher,
      .support-ai-window,
      .support-ai-window.is-open,
      .support-ai-msg {
        transition-duration: 0.08s;
        animation: none;
        transform: none;
      }
      .support-ai-typing span {
        animation: none;
        opacity: 0.7;
      }
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.className = "support-ai-root";

  const chatIconSvg = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  `;

  const closeIconSvg = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "support-ai-launcher";
  button.setAttribute("aria-label", "Open customer support chat");
  button.setAttribute("aria-expanded", "false");
  button.innerHTML = chatIconSvg;

  const chatWindow = document.createElement("section");
  chatWindow.className = "support-ai-window";
  chatWindow.setAttribute("role", "dialog");
  chatWindow.setAttribute("aria-label", "Customer Support");
  chatWindow.setAttribute("aria-hidden", "true");

  chatWindow.innerHTML = `
    <div class="support-ai-header">
      <div class="support-ai-header-info">
        <div class="support-ai-avatar" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 8V4H8"></path>
            <rect width="16" height="12" x="4" y="8" rx="2"></rect>
            <path d="M2 14h2"></path>
            <path d="M20 14h2"></path>
            <path d="M15 13v2"></path>
            <path d="M9 13v2"></path>
          </svg>
        </div>
        <div>
          <div class="support-ai-title">Customer Support</div>
          <div class="support-ai-status">
            <span class="support-ai-dot" aria-hidden="true"></span>
            <span>Online • AI Assistant</span>
          </div>
        </div>
      </div>
      <button type="button" class="support-ai-close" id="support-ai-close" aria-label="Close chat">
        ${closeIconSvg}
      </button>
    </div>
  `;

  const messagesContainer = document.createElement("div");
  messagesContainer.className = "support-ai-messages";

  const footer = document.createElement("div");
  footer.className = "support-ai-footer";

  const composer = document.createElement("div");
  composer.className = "support-ai-composer";

  const inputField = document.createElement("input");
  inputField.type = "text";
  inputField.className = "support-ai-input";
  inputField.placeholder = "Ask a question...";
  inputField.setAttribute("aria-label", "Message input");

  const sendButton = document.createElement("button");
  sendButton.type = "button";
  sendButton.className = "support-ai-send";
  sendButton.setAttribute("aria-label", "Send message");
  sendButton.disabled = true;
  sendButton.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 2L11 13"></path>
      <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
    </svg>
  `;

  composer.append(inputField, sendButton);
  footer.append(composer);
  chatWindow.append(messagesContainer, footer);
  root.append(chatWindow, button);
  document.body.append(root);

  let isOpen = false;
  let isSending = false;

  function setOpen(nextOpen) {
    isOpen = nextOpen;
    chatWindow.classList.toggle("is-open", isOpen);
    chatWindow.setAttribute("aria-hidden", String(!isOpen));
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute(
      "aria-label",
      isOpen ? "Close customer support chat" : "Open customer support chat"
    );
    button.innerHTML = isOpen ? closeIconSvg : chatIconSvg;

    if (isOpen) {
      setTimeout(() => inputField.focus(), 60);
    }
  }

  button.addEventListener("click", () => {
    setOpen(!isOpen);
  });

  chatWindow
    .querySelector("#support-ai-close")
    .addEventListener("click", () => {
      setOpen(false);
      button.focus();
    });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      setOpen(false);
      button.focus();
    }
  });

  function updateSendState() {
    sendButton.disabled = isSending || !inputField.value.trim();
  }

  inputField.addEventListener("input", updateSendState);
  inputField.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!sendButton.disabled) {
        sendButton.click();
      }
    }
  });

  function addMessage(text, type) {
    const msg = document.createElement("div");
    msg.className = `support-ai-msg ${type}`;

    const bubble = document.createElement("div");
    bubble.className = "support-ai-bubble";
    bubble.textContent = text;

    msg.appendChild(bubble);
    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return msg;
  }

  addMessage("Hi 👋 How can I help you today?", "bot");

  sendButton.addEventListener("click", async () => {
    const message = inputField.value.trim();
    if (!message || isSending) return;

    isSending = true;
    addMessage(message, "user");
    inputField.value = "";
    updateSendState();

    const typingMsg = document.createElement("div");
    typingMsg.className = "support-ai-msg bot";
    typingMsg.innerHTML = `
      <div class="support-ai-bubble">
        <div class="support-ai-typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    messagesContainer.appendChild(typingMsg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
      const response = await fetch(api_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ownerID: ownerId, message }),
      });

      const data = await response.json();
      typingMsg.remove();
      addMessage(data?.reply || data?.message || "⚠️ No response", "bot");
    } catch {
      typingMsg.remove();
      addMessage("⚠️ Server error", "bot");
    } finally {
      isSending = false;
      updateSendState();
    }
  });
})();
