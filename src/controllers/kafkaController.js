const kafkaService = require('../services/kafkaService');

class KafkaController {
  async send(req, res) {
    try {
      const { message } = req.body;
      const { record } = await kafkaService.sendMessage(message);
      res.json({ success: true, message: 'Message sent to Kafka successfully', data: record });
    } catch (err) {
      console.error('KafkaController.send error:', err);
      res.status(err.status || 500).json({ success: false, error: err.message });
    }
  }

  messages(req, res) {
    const limit = parseInt(req.query.limit || '50', 10);
    const messages = kafkaService.getMessages(limit);
    res.json({ success: true, data: { messages, total: messages.length } });
  }

  stats(req, res) {
    const stats = kafkaService.getStats();
    res.json({ success: true, data: stats });
  }

  dashboard(req, res) {
    res.render('kafka-dashboard', {
      title: 'Kafka Producer & Consumer - Real-time Dashboard',
      description: 'Send and receive messages through Kafka message queue with real-time updates',
      kafkaConfig: {
        brokers: process.env.KAFKA_BROKERS,
        topic: process.env.KAFKA_TOPIC,
        clientId: process.env.KAFKA_CLIENT_ID
      }
    });
  }
}

module.exports = new KafkaController();
