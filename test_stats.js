require('dotenv').config();
const pool = require('./db');

async function test() {
    try {
        console.log("Testing DB queries...");
        const resultPreguntas = await pool.query(`
            SELECT COUNT(p.id) as count
            FROM preguntas p
            JOIN examenes e ON p.examen_id = e.id
        `);
        console.log("Total preguntas:", resultPreguntas.rows[0].count);
        
        const resultLeyes = await pool.query(`
            SELECT p.codigo as ley, COUNT(p.id) as cantidad
            FROM preguntas p
            JOIN examenes e ON p.examen_id = e.id
            WHERE p.codigo IS NOT NULL AND p.codigo != ''
            GROUP BY p.codigo
            ORDER BY cantidad DESC
            LIMIT 5
        `);
        console.log("Preguntas por ley:", resultLeyes.rows);
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        pool.end();
    }
}
test();
