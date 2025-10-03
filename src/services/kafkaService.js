const kafkaProducer = require('../../kafka/producer');
const kafkaRepository = require('../repositories/kafkaRepository');

class KafkaService {
  async sendMessage(message) {
    if (!message || !message.trim()) {
      const err = new Error('Message is required and cannot be empty');
      err.status = 400;
      throw err;
    }

    const trimmed = message.trim();
    const result = await kafkaProducer.sendMessage(trimmed);

    const record = {
      id: Date.now().toString(),
      message: trimmed,
      timestamp: new Date().toISOString()
    };

    kafkaRepository.add(record);

    return { result, record };
  }

  getMessages(limit = 50) {
    return kafkaRepository.list(limit);
  }

  getStats() {
    const stats = kafkaRepository.stats();
    return {
      ...stats,
      kafkaBrokers: process.env.KAFKA_BROKERS,
      topic: process.env.KAFKA_TOPIC
    };
  }

  storeIncomingMessage(messageData) {
    const record = {
      id: Date.now().toString(),
      message: messageData.value,
      partition: messageData.partition,
      offset: messageData.offset,
      timestamp: new Date().toISOString()
    };
    return kafkaRepository.add(record);
  }
}

module.exports = new KafkaService();
