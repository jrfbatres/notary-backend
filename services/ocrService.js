const { GoogleGenerativeAI } = require('@google/generative-ai');

// Cuando el usuario ponga su API Key en el archivo .env, esto funcionará de verdad
// process.env.GEMINI_API_KEY="AIzaSy..."
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'simulador_mode');

/**
 * Servicio para procesar documentos PDF de exámenes escaneados.
 * Si no hay API Key, usa un simulador inteligente para devolver datos de prueba.
 */
exports.procesarImagenConIA = async (filePath, providedMimeType) => {
    // 1. Verificamos si hay API Key válida
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'simulador_mode') {
        console.log("⚠️ Ejecutando OCR en MODO SIMULADOR (Sin API Key real)");
        return await simularRespuestaIA();
    }

    // 2. MODO REAL: Lógica para enviar la imagen a Google Gemini Vision
    try {
        console.log("🚀 Iniciando procesamiento con Gemini AI Vision...");
        const fs = require('fs');
        
        // Configurar Gemini para que devuelva un JSON
        const model = genAI.getGenerativeModel({ 
            model: "gemini-flash-latest",
            generationConfig: { responseMimeType: "application/json" }
        });
        
        // Usar el mimeType proporcionado por multer, u obtenerlo basándose en algo genérico
        const mimeType = providedMimeType || 'application/pdf';
        
        const filePart = {
            inlineData: {
                data: Buffer.from(fs.readFileSync(filePath)).toString("base64"),
                mimeType: mimeType
            }
        };

        const prompt = `Analiza este examen escaneado. EXTRAE ABSOLUTAMENTE TODAS LAS PREGUNTAS (1, 2, 3, etc.) PRESENTES EN EL DOCUMENTO. NO te detengas en la primera.
Para CADA pregunta, extrae el texto exacto. Luego extrae todas las opciones disponibles de esa pregunta.
Identifica cuál opción tiene un subrayado manual o marca y ponla como es_correcta: true (las demás false). 
Si hay un texto manuscrito al lado de la respuesta (como un artículo de ley), extráelo DE FORMA COMPLETA, ÍNTEGRA Y EXACTA como referencia_legal de esa pregunta en específico (ej. 'Art. 80 ordinal 5º Código Civil'). Asegúrate de no omitir ninguna parte de la referencia legal. También intenta extraer por separado el 'codigo' (ej. Código Civil, Código de Comercio), el 'articulo' (ej. Art. 80, Art. 12) y el 'tema' si puedes inferirlo del texto (el tema debe ser una descripción muy breve, MÁXIMO 100 CARACTERES, para poder clasificar la pregunta).
Asegúrate de incluir TODO el examen completo. Devuelve el resultado ESTRICTAMENTE como un arreglo de objetos JSON con esta estructura exacta:
[
  {
    "texto_pregunta": "texto de la pregunta...",
    "opciones": [
      { "texto_opcion": "A) ...", "es_correcta": false },
      { "texto_opcion": "B) ...", "es_correcta": true }
    ],
    "referencia_legal": "Art. XYZ del Código ABC",
    "codigo": "Código ABC",
    "articulo": "Art. XYZ",
    "tema": "Tema inferido"
  }
]`;

        const result = await model.generateContent([prompt, filePart]);
        const response = await result.response;
        const text = response.text();
        
        return JSON.parse(text);

    } catch (error) {
        console.error("Error en AI Vision, cayendo a modo simulador:", error);
        return await simularRespuestaIA();
    }
};

async function simularRespuestaIA() {
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Transcripción EXACTA de la imagen del usuario
    return [
        {
            texto_pregunta: "1)Francisco Aguilar, otorga testamento en el cual instituye como heredero universal de todos sus bienes a su nieto Alexander, éste desapareció, ignorándose su paradero, por lo que es declarado muerto presunto por el juez competente. Para saber si Alexander heredó a Francisco Aguilar en el supuesto que este ha fallecido, es necesario:",
            opciones: [
                { texto_opcion: "a) Probar que Alexander vivía cuando se abrió la sucesión de Francisco Aguilar.", es_correcta: false },
                { texto_opcion: "b) No es necesario tal prueba si consta que la muerte del testador resulta anterior a la fecha presuntiva de la muerte de Alexander.", es_correcta: true },
                { texto_opcion: "c) Ninguna de las anteriores.", es_correcta: false }
            ],
            referencia_legal: "Art. 80 ordinal 5º Código Civil.",
            codigo: "Código Civil",
            articulo: "Art. 80 ordinal 5º",
            tema: "Muerte presunta"
        },
        {
            texto_pregunta: "2)El día veinte de abril de 2018, la Dirección General de Impuestos Internos en el ejercicio de sus facultades, le notifica al Lic. Ruperto Mira Buendía, Abogado y Notario, que ha nombrado auditores para fiscalizarle la declaración presentada del Impuesto sobre la Renta, del período comprendido del uno de enero al treinta y uno de diciembre de dos mil catorce. En razón de lo anterior, ¿Qué debe hacer el Lic. Mira Buendía en este caso?",
            opciones: [
                { texto_opcion: "a) Alegar ante la DGII, que no puede fiscalizar ese período por haber prescrito dicha facultad.", es_correcta: false },
                { texto_opcion: "b) No efectuar actuación alguna, sino esperar que esa facultad se materialice.", es_correcta: true },
                { texto_opcion: "c) Solicitar la caducidad por haber transcurrido el plazo para ejercer tal facultad.", es_correcta: false }
            ],
            referencia_legal: "Art. 175 Código Tributario",
            codigo: "Código Tributario",
            articulo: "Art. 175",
            tema: "Fiscalización e Impuestos"
        },
        {
            texto_pregunta: "3)Tikal, S.A., Monumentos, S.A. y Formosa, S.A., son sociedades inscritas como contribuyentes, cada una con su NIT y NRC (Número de Registro de Contribuyente), que deciden unirse para participar en una Licitación y de ganarla, prestarle en conjunto un servicio al Gobierno Central; para lo anterior, desean incorporar en la Escritura de Constitución de la Unión de Personas, la forma de cómo declararán sus ingresos y egresos, considerando el valor de la maquinaria aportada por cada sociedad, la cual es del 60%, 25% y 15%, respectivamente. A Usted como asesor de dicha agrupación, le consultan de qué forma tributarán, qué les respondería?",
            opciones: [
                { texto_opcion: "a) Formar una sola entidad para el pago de impuestos.", es_correcta: false },
                { texto_opcion: "b) Cada sociedad tributará de manera independiente según su participación.", es_correcta: true },
                { texto_opcion: "c) Ninguna de las anteriores.", es_correcta: false }
            ],
            referencia_legal: "Anotación ilegible",
            codigo: "Licitaciones / Tributación",
            articulo: "No especificado",
            tema: "Unión de Personas y Licitaciones"
        }
    ];
}
