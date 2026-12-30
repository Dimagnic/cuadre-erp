# Cuadre ERP (Cero+)

Compara lo que salió del ERP con lo que llegó a otro programa y aparta lo que no coincide.

    npm install
    npm run dev
    npm test

Archivos de prueba en `ejemplos/`.

## Cuentas e historial (opcional)

1. Crea un proyecto en Supabase y ejecuta `supabase/esquema.sql` en el editor SQL.
2. En Authentication desactiva el registro público y crea los usuarios a mano.
3. Copia `.env.example` a `.env` y pon la URL y la llave anon (publishable).
4. En Vercel agrega las mismas dos variables.
