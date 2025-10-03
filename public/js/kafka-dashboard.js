class KafkaDashboard {
  constructor() {
    this.messages = [];
    this.stats = {
      totalSent: 0,
      totalReceived: 0,
      lastMessage: null,
    };
    this.isAutoRefresh = true;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadMessages();
    this.loadStats();

    // Start auto refresh on init if enabled
    if (this.isAutoRefresh) {
      this.startAutoRefresh();
    }
  }

  setupEventListeners() {
    document.getElementById("messageForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    document.getElementById("refreshMessages").addEventListener("click", () => {
      this.loadMessages();
    });

    document.getElementById("clearMessages").addEventListener("click", () => {
      this.clearMessages();
    });

    document
      .getElementById("autoRefreshToggle")
      .addEventListener("change", (e) => {
        this.isAutoRefresh = e.target.checked;
        if (this.isAutoRefresh) {
          this.startAutoRefresh();
        } else {
          this.stopAutoRefresh();
        }
      });

    const messageInput = document.getElementById("messageInput");
    const charCount = document.getElementById("charCount");

    messageInput.addEventListener("input", () => {
      const length = messageInput.value.length;
      charCount.textContent = `${length}/500`;

      if (length > 500) {
        charCount.classList.add("text-danger");
      } else {
        charCount.classList.remove("text-danger");
      }
    });
  }

  async sendMessage() {
    const messageInput = document.getElementById("messageInput");
    const message = messageInput.value.trim();
    const sendBtn = document.getElementById("sendBtn");

    if (!message) {
      this.showAlert("Please enter a message", "warning");
      return;
    }

    if (message.length > 500) {
      this.showAlert("Message must be less than 500 characters", "warning");
      return;
    }

    const originalText = sendBtn.innerHTML;
    sendBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm" role="status"></span> Sending...';
    sendBtn.disabled = true;

    try {
      const response = await fetch("/kafka/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const result = await response.json();

      if (result.success) {
        this.showAlert("Message sent successfully!", "success");
        messageInput.value = "";
        document.getElementById("charCount").textContent = "0/500";

        this.loadStats();
        setTimeout(() => this.loadMessages(), 1000);
      } else {
        throw new Error(result.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      this.showAlert(`Failed to send message: ${error.message}`, "danger");
    } finally {
      sendBtn.innerHTML = originalText;
      sendBtn.disabled = false;
    }
  }

  async loadMessages() {
    try {
      const url = `/kafka/messages?limit=50&_=${Date.now()}`;
      const response = await fetch(url, { cache: 'no-store' });
      const result = await response.json();

      if (result.success) {
        this.messages = result.data.messages;
        this.stats = result.data.stats;
        this.renderMessages();
        this.updateStatsDisplay();
      } else {
        throw new Error("Failed to load messages");
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      this.showAlert("Failed to load messages", "danger");
    }
  }

  async loadStats() {
    try {
      const url = `/kafka/stats?_=${Date.now()}`;
      const response = await fetch(url, { cache: 'no-store' });
      const result = await response.json();

      if (result.success) {
        this.stats = result.data;
        this.updateStatsDisplay();
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }

  renderMessages() {
    const messagesContainer = document.getElementById("messagesContainer");

    if (this.messages.length === 0) {
      messagesContainer.innerHTML = `
                <div class="text-center text-muted py-5">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p>No messages received yet. Send a message to see it here!</p>
                </div>
            `;
      return;
    }

    messagesContainer.innerHTML = this.messages
      .map(
        (message) => `
            <div class="card kafka-message mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <h6 class="card-subtitle mb-2 text-muted">
                            <i class="fas fa-envelope"></i>
                            Message #${message.id}
                        </h6>
                        <small class="timestamp">
                            ${this.formatTimestamp(message.timestamp)}
                        </small>
                    </div>
                    <p class="card-text">${this.escapeHtml(message.message)}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">
                            Partition: ${message.partition} | Offset: ${
          message.offset
        }
                        </small>
                        <button class="btn btn-sm btn-outline-secondary" onclick="kafkaDashboard.copyMessage('${this.escapeHtml(
                          message.message
                        )}')">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                </div>
            </div>
        `
      )
      .join("");

    if (
      this.messages.length > 0 &&
      this.messages[0].timestamp !== this.lastDisplayedTimestamp
    ) {
      messagesContainer.scrollTop = 0;
      this.lastDisplayedTimestamp = this.messages[0].timestamp;
    }
  }

  updateStatsDisplay() {
    document.getElementById("totalSent").textContent =
      this.stats.totalSent.toLocaleString();
    document.getElementById("totalReceived").textContent =
      this.stats.totalReceived.toLocaleString();
    document.getElementById("activeMessages").textContent =
      this.messages.length.toLocaleString();

    if (this.stats.lastMessage) {
      document.getElementById("lastMessageTime").textContent =
        this.formatTimestamp(this.stats.lastMessage);
    } else {
      document.getElementById("lastMessageTime").textContent = "Never";
    }

    const statusElement = document.getElementById("connectionStatus");
    if (this.stats.kafkaBrokers) {
      statusElement.innerHTML =
        '<i class="fas fa-circle text-success"></i> Connected';
      statusElement.className = "text-success";
    } else {
      statusElement.innerHTML =
        '<i class="fas fa-circle text-danger"></i> Disconnected';
      statusElement.className = "text-danger";
    }
  }

  clearMessages() {
    if (
      confirm(
        "Are you sure you want to clear all messages? This action cannot be undone."
      )
    ) {
      this.messages = [];
      this.renderMessages();
      this.showAlert("Messages cleared successfully", "info");
    }
  }

  startAutoRefresh() {
    this.stopAutoRefresh();
    this.autoRefreshInterval = setInterval(() => {
      if (this.isAutoRefresh) {
        this.loadMessages();
        this.loadStats();
      }
    }, 3000);
  }

  stopAutoRefresh() {
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
    }
  }

  copyMessage(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        this.showAlert("Message copied to clipboard!", "success");
      })
      .catch((err) => {
        console.error("Failed to copy message:", err);
        this.showAlert("Failed to copy message", "danger");
      });
  }

  formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) {
      return "Just now";
    } else if (diffMins < 60) {
      return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    } else {
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  showAlert(message, type = "info") {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type} alert-dismissible fade show alert-custom`;
    alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

    const container = document.querySelector(".container");
    container.insertBefore(alertDiv, container.firstChild);

    setTimeout(() => {
      if (alertDiv.parentElement) {
        alertDiv.remove();
      }
    }, 5000);
  }
}

let kafkaDashboard;
document.addEventListener("DOMContentLoaded", () => {
  kafkaDashboard = new KafkaDashboard();
});
