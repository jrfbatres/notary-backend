const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const opcionesController = require('../controllers/opcionesController');

router.get('/pregunta/:pregunta_id', authMiddleware, opcionesController.obtenerOpcionesPorPregunta);
router.put('/:id', authMiddleware, opcionesController.actualizarOpcion);

module.exports = router;
