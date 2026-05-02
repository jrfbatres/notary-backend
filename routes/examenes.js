const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const examenesController = require('../controllers/examenesController');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

router.post('/', authMiddleware, examenesController.crearExamen);
router.get('/', authMiddleware, examenesController.obtenerExamenes);
router.get('/mis-examenes', authMiddleware, examenesController.obtenerMisExamenes);
router.get('/stats', authMiddleware, examenesController.obtenerStatsDashboard);
router.get('/:id', authMiddleware, examenesController.obtenerExamenPorId);

router.delete('/:id', authMiddleware, examenesController.eliminarExamen);

router.post('/procesar-escaneo', authMiddleware, upload.single('imagen_examen'), examenesController.procesarEscaneo);

module.exports = router;
