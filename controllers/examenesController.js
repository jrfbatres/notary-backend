const pool = require('../db');
const ocrService = require('../services/ocrService');

exports.crearExamen = async (req, res) => {
  try {
    const { titulo, descripcion } = req.body;
    const nuevoExamen = await pool.query(
      'INSERT INTO examenes (titulo, descripcion, creado_por) VALUES ($1, $2, $3) RETURNING *',
      [titulo, descripcion, req.usuario.id]
    );
    res.json(nuevoExamen.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.obtenerExamenes = async (req, res) => {
  try {
    const examenes = await pool.query('SELECT * FROM examenes ORDER BY creado_en DESC');
    res.json(examenes.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.obtenerStatsDashboard = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    
    // Total preguntas
    const resultPreguntas = await pool.query(`
        SELECT COUNT(p.id) as count
        FROM preguntas p
        JOIN examenes e ON p.examen_id = e.id
        WHERE e.creado_por = $1
    `, [usuarioId]);
    const totalPreguntas = parseInt(resultPreguntas.rows[0].count);
    
    // Preguntas por Ley (agrupadas por código)
    const resultLeyes = await pool.query(`
        SELECT p.codigo as ley, COUNT(p.id) as cantidad
        FROM preguntas p
        JOIN examenes e ON p.examen_id = e.id
        WHERE e.creado_por = $1 AND p.codigo IS NOT NULL AND p.codigo != ''
        GROUP BY p.codigo
        ORDER BY cantidad DESC
    `, [usuarioId]);
    const preguntasPorLey = resultLeyes.rows;
    
    res.json({
        totalPreguntas,
        preguntasPorLey
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error obteniendo estadísticas');
  }
};

exports.obtenerExamenPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const examen = await pool.query('SELECT * FROM examenes WHERE id = $1', [id]);
    
    if (examen.rows.length === 0) {
      return res.status(404).json({ error: 'Examen no encontrado' });
    }
    
    res.json(examen.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.obtenerMisExamenes = async (req, res) => {
  try {
    const misExamenes = await pool.query(
      `SELECT e.*, re.puntaje, re.estado, re.completado_en 
       FROM examenes e 
       JOIN resultados_examenes re ON e.id = re.examen_id 
       WHERE re.usuario_id = $1`,
      [req.usuario.id]
    );
    res.json(misExamenes.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.procesarEscaneo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se subió ninguna imagen' });
        }
        
        const { titulo, descripcion } = req.body;
        
        // Validación: comprobar si el examen ya existe
        const examenExistente = await pool.query(
            'SELECT id FROM examenes WHERE titulo = $1 AND creado_por = $2',
            [titulo, req.usuario.id]
        );
        
        if (examenExistente.rows.length > 0) {
            return res.status(409).json({ error: 'Este examen ya ha sido subido anteriormente. Por favor revisa tu lista de exámenes.' });
        }
        
        const nuevoExamen = await pool.query(
            'INSERT INTO examenes (titulo, descripcion, estado_ocr, creado_por) VALUES ($1, $2, $3, $4) RETURNING *',
            [titulo, descripcion, 'procesando', req.usuario.id]
        );
        const examenId = nuevoExamen.rows[0].id;
        
        const resultadoIA = await ocrService.procesarImagenConIA(req.file.path, req.file.mimetype);
        
        let cantidadPreguntas = 0;
        
        let ordenPregunta = 1;
        
        // Asumiendo que resultadoIA ahora es un array de preguntas
        for (const preguntaIA of resultadoIA) {
            const nuevaPregunta = await pool.query(
                'INSERT INTO preguntas (examen_id, texto_pregunta, referencia_legal, codigo, articulo, tema, orden) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
                [examenId, preguntaIA.texto_pregunta, preguntaIA.referencia_legal, preguntaIA.codigo, preguntaIA.articulo, preguntaIA.tema, ordenPregunta]
            );
            const preguntaId = nuevaPregunta.rows[0].id;
            
            if (preguntaIA.opciones && Array.isArray(preguntaIA.opciones)) {
                let ordenOpcion = 1;
                for (const opcion of preguntaIA.opciones) {
                    await pool.query(
                        'INSERT INTO opciones (pregunta_id, texto_opcion, es_correcta, orden) VALUES ($1, $2, $3, $4)',
                        [preguntaId, opcion.texto_opcion, opcion.es_correcta, ordenOpcion]
                    );
                    ordenOpcion++;
                }
            }
            ordenPregunta++;
            cantidadPreguntas++;
        }
        
        await pool.query('UPDATE examenes SET estado_ocr = $1 WHERE id = $2', ['completado', examenId]);
        
        res.json({
            mensaje: 'Escaneo procesado exitosamente',
            examen: nuevoExamen.rows[0],
            preguntas_extraidas: cantidadPreguntas
        });
        
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Error procesando el escaneo', detalle: err.message });
    }
};

exports.eliminarExamen = async (req, res) => {
    try {
        const { id } = req.params;
        
        const examen = await pool.query('SELECT * FROM examenes WHERE id = $1 AND creado_por = $2', [id, req.usuario.id]);
        
        if (examen.rows.length === 0) {
            return res.status(404).json({ error: 'Examen no encontrado o no tienes permiso para eliminarlo' });
        }
        
        await pool.query('DELETE FROM examenes WHERE id = $1', [id]);
        
        res.json({ mensaje: 'Examen eliminado exitosamente' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor al eliminar el examen');
    }
};
