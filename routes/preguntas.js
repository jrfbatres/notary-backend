const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const preguntasController = require('../controllers/preguntasController');

router.post('/', authMiddleware, preguntasController.crearPregunta);
router.get('/examen/:examen_id', authMiddleware, preguntasController.obtenerPreguntasPorExamen);
router.put('/:id', authMiddleware, preguntasController.actualizarPregunta);

module.exports = router;
