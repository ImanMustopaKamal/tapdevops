require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/', require('./src/routes/index'));
app.use('/population', require('./src/routes/population'));
app.use('/kafka', require('./src/routes/kafka'));

const { startConsumer } = require('./kafka/consumer');
if (process.env.ENABLE_KAFKA_CONSUMER === 'true') {
  startConsumer().catch(console.error);
} else {
  console.log('Kafka consumer not started (set ENABLE_KAFKA_CONSUMER=true to enable)');
}

app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).render('error', {
    title: 'Error',
    message: 'Something went wrong!'
  }, (renderErr, html) => {
    if (renderErr) {
      console.error('View render error:', renderErr);
      return res.status(500).send(`<h1>Error</h1><p>Something went wrong!</p>`);
    }
    res.send(html);
  });
});

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist.'
  }, (renderErr, html) => {
    if (renderErr) {
      console.error('View render error (404):', renderErr);
      return res.status(404).send('<h1>404 - Page Not Found</h1>');
    }
    res.send(html);
  });
});

app.listen(PORT, () => {
  console.log(`
    🚀 Integrated Technical Test App running on http://localhost:${PORT}
    📊 Population Chart: http://localhost:${PORT}/population
    🔗 Kafka Dashboard: http://localhost:${PORT}/kafka
    🌿 Branching Strategy: http://localhost:${PORT}/branching
  `);
});