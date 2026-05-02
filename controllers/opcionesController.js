const pool = require('../db');

exports.actualizarOpcion = async (req, res) => {
    try {
        const { id } = req.params;
        const { texto_opcion, es_correcta } = req.body;
        
        if (es_correcta === true) {
            const opcion = await pool.query('SELECT pregunta_id FROM opciones WHERE id = $1', [id]);
            if (opcion.rows.length > 0) {
                const preguntaId = opcion.rows[0].pregunta_id;
                await pool.query('UPDATE opciones SET es_correcta = false WHERE pregunta_id = $1', [preguntaId]);
            }
        }
        
        const update = await pool.query(
            'UPDATE opciones SET texto_opcion = COALESCE($1, texto_opcion), es_correcta = COALESCE($2, es_correcta) WHERE id = $3 RETURNING *',
            [texto_opcion, es_correcta, id]
        );
        
        if (update.rows.length === 0) return res.status(404).json({ error: 'Opción no encontrada' });
        res.json(update.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error actualizando la opción');
    }
};

exports.obtenerOpcionesPorPregunta = async (req, res) => {
  try {
    const { pregunta_id } = req.params;
    const opciones = await pool.query('SELECT * FROM opciones WHERE pregunta_id = $1 ORDER BY id ASC', [pregunta_id]);
    res.json(opciones.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
};
