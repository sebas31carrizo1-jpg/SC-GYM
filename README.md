# SC-GYM

Aplicación personal de entrenamiento y seguimiento corporal.

## Stack
- React + Vite + TypeScript
- Lucide React
- Persistencia local inicial (localStorage)
- Próxima etapa: Supabase Auth, PostgreSQL y Storage

## Ejecutar
```bash
npm install
npm run dev
```

## Funcionalidades iniciales
- Panel de resumen y objetivo de peso.
- Plan semanal de siete días con rutinas full body, funcionales y recuperación.
- Marcado de ejercicios y entrenamientos.
- Importación de rutinas CSV.
- Registro e historial de mediciones corporales.
- Diseño responsive para móvil y escritorio.

## CSV de rutinas
Encabezados: `dia,circuito,ejercicio,series,repeticiones,descanso_segundos`

Los datos de esta primera versión se guardan en el navegador del dispositivo. No ingreses información sensible hasta configurar autenticación y almacenamiento seguro en la nube.
