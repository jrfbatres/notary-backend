const { Client } = require('pg');

const connectionString = 'postgres://postgres:admin@72.61.9.7:1521/batres?sslmode=disable';

const client = new Client({
  connectionString: connectionString,
});

const alterTableQuery = `
ALTER TABLE preguntas 
ALTER COLUMN codigo TYPE TEXT,
ALTER COLUMN articulo TYPE TEXT,
ALTER COLUMN tema TYPE TEXT;
`;

async function alterDB() {
  try {
    await client.connect();
    console.log('Conectado a la base de datos batres.');
    await client.query(alterTableQuery);
    console.log('Tabla preguntas alterada exitosamente.');
  } catch (err) {
    console.error('Error alterando la base de datos:', err);
  } finally {
    await client.end();
    console.log('Conexión cerrada.');
  }
}

alterDB();
