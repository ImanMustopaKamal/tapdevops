class KafkaRepository {
  constructor() {
    this.messages = [];
  }

  add(messageObj) {
    this.messages.unshift(messageObj);
    if (this.messages.length > 100) this.messages = this.messages.slice(0, 100);
    return messageObj;
  }

  list(limit = 50) {
    return this.messages.slice(0, limit);
  }

  stats() {
    return {
      total: this.messages.length,
      lastMessage: this.messages[0] || null
    };
  }
}

module.exports = new KafkaRepository();
