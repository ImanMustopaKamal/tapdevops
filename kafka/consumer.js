const { Kafka } = require('kafkajs');
const kafkaService = require('../src/services/kafkaService');

class KafkaConsumer {
  constructor() {
    this.kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'technical-test-consumer',
      brokers: [process.env.KAFKA_BROKERS || 'kafka.gauravsalvi.com:9092']
    });
    
    this.consumer = this.kafka.consumer({ 
      groupId: process.env.KAFKA_GROUP_ID || 'technical-test-group'
    });
    this.isRunning = false;
  }

  async start() {
    if (this.isRunning) return;
    
    try {
      await this.consumer.connect();
      await this.consumer.subscribe({ 
        topic: process.env.KAFKA_TOPIC || 'technical-test-topic', 
        fromBeginning: false 
      });
      
      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          const messageData = {
            topic,
            partition,
            offset: message.offset,
            value: message.value.toString(),
            timestamp: message.timestamp,
            key: message.key ? message.key.toString() : null
          };

          console.log(`📥 Received message:`, {
            topic: messageData.topic,
            partition: messageData.partition,
            value: messageData.value.substring(0, 100) + (messageData.value.length > 100 ? '...' : ''),
            timestamp: new Date().toISOString()
          });
          
          // Store message for dashboard display via service
          kafkaService.storeIncomingMessage(messageData);
        },
      });
      
      this.isRunning = true;
      console.log('✅ Kafka Consumer started successfully');
    } catch (error) {
      console.error('❌ Kafka Consumer error:', error);
      throw error;
    }
  }

  async stop() {
    try {
      await this.consumer.disconnect();
      this.isRunning = false;
      console.log('🔌 Kafka Consumer stopped');
    } catch (error) {
      console.error('Error stopping consumer:', error);
    }
  }
}

// Create singleton instance
const kafkaConsumer = new KafkaConsumer();

const startConsumer = async () => {
  try {
    await kafkaConsumer.start();
  } catch (error) {
    console.error('Failed to start Kafka consumer:', error);
    // Retry after 5 seconds
    setTimeout(() => {
      console.log('🔄 Retrying Kafka consumer connection...');
      startConsumer();
    }, 5000);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await kafkaConsumer.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await kafkaConsumer.stop();
  process.exit(0);
});

module.exports = {
  startConsumer,
  kafkaConsumer
};