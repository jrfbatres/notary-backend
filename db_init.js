const { Client } = require('pg');

const connectionString = 'postgres://postgres:admin@72.61.9.7:1521/batres?sslmode=disable';

const client = new Client({
  connectionString: connectionString,
});

const createTablesQuery = `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'estudiante',
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS examenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT,
  estado_ocr VARCHAR(50) DEFAULT 'pendiente',
  creado_por UUID REFERENCES usuarios(id),
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS preguntas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  examen_id UUID REFERENCES examenes(id) ON DELETE CASCADE,
  texto_pregunta TEXT NOT NULL,
  referencia_legal VARCHAR(255),
  codigo VARCHAR(60),
  articulo VARCHAR(60),
  tema VARCHAR(100),
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS opciones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pregunta_id UUID REFERENCES preguntas(id) ON DELETE CASCADE,
  texto_opcion TEXT NOT NULL,
  es_correcta BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS resultados_examenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  examen_id UUID REFERENCES examenes(id) ON DELETE CASCADE,
  puntaje INTEGER DEFAULT 0,
  estado VARCHAR(50) DEFAULT 'en_curso',
  completado_en TIMESTAMP WITH TIME ZONE
);
`;

async function initDB() {
  try {
    await client.connect();
    console.log('Conectado a la base de datos batres.');
    await client.query(createTablesQuery);
    console.log('Tablas creadas exitosamente.');
  } catch (err) {
    console.error('Error inicializando la base de datos:', err);
  } finally {
    await client.end();
    console.log('Conexión cerrada.');
  }
}

initDB();
