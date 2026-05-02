const pool = require('../db');

exports.obtenerPreguntasPorExamen = async (req, res) => {
  try {
    const { examen_id } = req.params;
    const preguntas = await pool.query('SELECT * FROM preguntas WHERE examen_id = $1 ORDER BY orden ASC, creado_en ASC', [examen_id]);
    res.json(preguntas.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.actualizarPregunta = async (req, res) => {
  try {
    const { id } = req.params;
    const { texto_pregunta, referencia_legal, codigo, articulo, tema } = req.body;
    
    const preguntaActualizada = await pool.query(
      'UPDATE preguntas SET texto_pregunta = $1, referencia_legal = $2, codigo = $3, articulo = $4, tema = $5 WHERE id = $6 RETURNING *',
      [texto_pregunta, referencia_legal, codigo, articulo, tema, id]
    );
    
    if (preguntaActualizada.rows.length === 0) {
      return res.status(404).json({ error: 'Pregunta no encontrada' });
    }
    
    res.json(preguntaActualizada.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.crearPregunta = async (req, res) => {
    try {
        const { examen_id, texto_pregunta, referencia_legal, codigo, articulo, tema } = req.body;
        const nuevaPregunta = await pool.query(
            'INSERT INTO preguntas (examen_id, texto_pregunta, referencia_legal, codigo, articulo, tema) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [examen_id, texto_pregunta, referencia_legal, codigo, articulo, tema]
        );
        res.json(nuevaPregunta.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
};
