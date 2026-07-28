# Calculadora de recolección

Aplicación web instalable para calcular el coste de recolección, resolver un dato desconocido, trabajar sin cobertura y guardar jornadas en Google Sheets.

## 1. Publicar en GitHub Pages

1. Descomprime `calculadora-recoleccion.zip`.
2. Entra en tu repositorio de GitHub y elimina el antiguo `index.html` si lo hubiera.
3. Sube **todos los archivos que están dentro de la carpeta** `calculadora-recoleccion` (no subas la carpeta ZIP).
4. Pulsa **Commit changes**.
5. En **Settings → Pages**, elige **Deploy from a branch**, rama **main** y carpeta **/(root)**.
6. Pulsa **Save** y espera uno o dos minutos.

## 2. Crear la hoja de Google Sheets

1. Crea una hoja de cálculo nueva en Google Sheets. Puedes llamarla `Jornadas de recolección`.
2. En la hoja, abre **Extensiones → Apps Script**.
3. Borra el texto que aparece y pega todo el contenido del archivo `google-apps-script.gs`.
4. Pulsa **Guardar**.
5. Pulsa **Implementar → Nueva implementación**.
6. En “Seleccionar tipo”, elige **Aplicación web**.
7. Configura:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
8. Pulsa **Implementar**, autoriza el acceso y copia la dirección que termina en `/exec`.

La primera jornada enviada creará automáticamente la pestaña `Jornadas` y sus encabezados.

## 3. Conexión con Google Sheets

La dirección de Google Apps Script ya está incluida en esta versión. Los trabajadores no tienen que configurar nada en sus móviles.

El apartado **Configuración de Google Sheets** permite sustituirla más adelante si se crea una implementación nueva.

## 4. Instalarla como una app

### Android (Chrome)

Abre el enlace, pulsa el menú de tres puntos y elige **Instalar aplicación** o **Añadir a pantalla de inicio**.

### iPhone (Safari)

Abre el enlace en Safari, pulsa **Compartir** y después **Añadir a pantalla de inicio**.

## Cómo funciona

- Si rellenas los seis valores, calcula el coste real por kg.
- Si dejas vacío exactamente un valor, calcula ese dato.
- La finca, el encargado, la especie y la variedad son obligatorios para guardar.
- Las variedades disponibles cambian automáticamente según la especie seleccionada.
- Las personas y las cajas se redondean hacia arriba.
- El margen permitido es `0,005 €/kg`.
- Si no hay cobertura, la jornada queda guardada en el móvil.
- Cuando vuelve la conexión, la app intenta enviar automáticamente las jornadas pendientes.

## Prueba recomendada

Deja `Personas` vacío e introduce:

- Horas: `7`
- Coste/hora: `12`
- Cajas: `432`
- Kg/caja: `18,5`
- Objetivo: `0,12`

La recomendación es **12 personas**. El coste real resultante es aproximadamente **0,1261 €/kg**, por lo que supera el margen de medio céntimo.
