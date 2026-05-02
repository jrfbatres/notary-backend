const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const examenesRoutes = require('./routes/examenes');
const preguntasRoutes = require('./routes/preguntas');
const opcionesRoutes = require('./routes/opciones');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/examenes', examenesRoutes);
app.use('/api/preguntas', preguntasRoutes);
app.use('/api/opciones', opcionesRoutes);

app.get('/', (req, res) => {
  res.send('Backend Gestor de Exámenes Notariales API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
