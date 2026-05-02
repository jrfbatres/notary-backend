const { Client } = require('pg');

const connectionString = 'postgres://postgres:admin@72.61.9.7:1521/batres?sslmode=disable';

const client = new Client({
  connectionString: connectionString,
});

const alterTableQuery = `
ALTER TABLE preguntas ADD COLUMN IF NOT EXISTS orden INTEGER DEFAULT 0;
ALTER TABLE opciones ADD COLUMN IF NOT EXISTS orden INTEGER DEFAULT 0;
`;

async function alterDB() {
  try {
    await client.connect();
    console.log('Conectado a la base de datos batres.');
    await client.query(alterTableQuery);
    console.log('Columnas orden agregadas exitosamente a preguntas y opciones.');
  } catch (err) {
    console.error('Error alterando la base de datos:', err);
  } finally {
    await client.end();
    console.log('Conexión cerrada.');
  }
}

alterDB();
