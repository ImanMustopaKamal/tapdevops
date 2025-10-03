const { Kafka } = require('kafkajs');

class KafkaProducer {
  constructor() {
    this.kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'technical-test-producer',
      brokers: [process.env.KAFKA_BROKERS || 'kafka.gauravsalvi.com:9092']
    });
    
    this.producer = this.kafka.producer();
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected) return;
    
    try {
      await this.producer.connect();
      this.isConnected = true;
      console.log('✅ Kafka Producer connected successfully');
    } catch (error) {
      console.error('❌ Kafka Producer connection failed:', error);
      throw error;
    }
  }

  async sendMessage(message) {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const result = await this.producer.send({
        topic: process.env.KAFKA_TOPIC || 'technical-test-topic',
        messages: [
          { 
            value: message,
            timestamp: Date.now().toString()
          }
        ],
      });

      console.log(`📤 Message sent successfully:`, {
        topic: process.env.KAFKA_TOPIC,
        message: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
        timestamp: new Date().toISOString()
      });

      return result;
    } catch (error) {
      console.error('❌ Error sending message to Kafka:', error);
      this.isConnected = false; // Reset connection state
      throw error;
    }
  }

  async disconnect() {
    try {
      await this.producer.disconnect();
      this.isConnected = false;
      console.log('🔌 Kafka Producer disconnected');
    } catch (error) {
      console.error('Error disconnecting producer:', error);
    }
  }
}

// Create singleton instance
const kafkaProducer = new KafkaProducer();

// Note: do not auto-connect on require. Call kafkaProducer.connect() explicitly when ready.
module.exports = kafkaProducer;