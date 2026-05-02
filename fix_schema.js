const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DB_CONNECTION_STRING,
});

async function fixSchema() {
  const client = await pool.connect();
  try {
    console.log('--- Iniciando actualización de esquema ---');
    
    // Cambiar columnas de preguntas a TEXT para evitar errores de longitud
    await client.query(`
      ALTER TABLE preguntas 
      ALTER COLUMN referencia_legal TYPE TEXT,
      ALTER COLUMN codigo TYPE TEXT,
      ALTER COLUMN articulo TYPE TEXT,
      ALTER COLUMN tema TYPE TEXT;
    `);
    console.log('✅ Columnas de la tabla "preguntas" actualizadas a TEXT.');

    // Opcional: Cambiar título de examen a TEXT por si acaso
    await client.query(`
      ALTER TABLE examenes 
      ALTER COLUMN titulo TYPE TEXT;
    `);
    console.log('✅ Columna "titulo" de la tabla "examenes" actualizada a TEXT.');

    console.log('--- Proceso finalizado exitosamente ---');
  } catch (err) {
    console.error('❌ Error al actualizar el esquema:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

fixSchema();
