const express = require('express');
const router = express.Router();
const kafkaController = require('../controllers/kafkaController');

router.post('/send', (req, res) => kafkaController.send(req, res));
router.get('/messages', (req, res) => kafkaController.messages(req, res));
router.get('/stats', (req, res) => kafkaController.stats(req, res));
router.get('/', (req, res) => kafkaController.dashboard(req, res));

module.exports = router;