import { crearApp } from './app.ts'

// Punto de entrada de la función serverless en Vercel. A diferencia de index.ts, no abre un puerto
// ni inicia el temporizador: Vercel entrega cada solicitud a la app y el programador externo llama a
// /tareas/procesar cada minuto.
export default crearApp()
