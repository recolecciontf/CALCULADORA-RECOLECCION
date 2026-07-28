// Calculadora de recolección — versión con encargado, especie y variedad.
const SHEET_NAME = 'Jornadas';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();
    sheet.appendRow([
      new Date(data.timestamp || new Date()),
      data.date || '',
      data.farm || '',
      data.people,
      data.hours,
      data.hourlyRate,
      data.boxes,
      data.kgPerBox,
      data.totalKg,
      data.totalCost,
      data.targetCost,
      data.realCost,
      data.difference,
      data.margin,
      data.status,
      data.solvedField || '',
      data.manager || '',
      data.species || '',
      data.variety || ''
    ]);
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  }
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Registrado el', 'Fecha de jornada', 'Finca', 'Personas',
      'Horas por persona', 'Coste por hora (€)', 'Cajas', 'Kg por caja',
      'Kg totales', 'Coste total (€)', 'Objetivo (€/kg)',
      'Coste real (€/kg)', 'Diferencia (€/kg)', 'Margen (€/kg)',
      'Estado', 'Campo calculado', 'Encargado', 'Especie', 'Variedad'
    ]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 19).setFontWeight('bold').setBackground('#3d3d3f').setFontColor('#ffffff');
    sheet.autoResizeColumns(1, 19);
  }
  sheet.getRange(1, 17, 1, 3)
    .setValues([['Encargado', 'Especie', 'Variedad']])
    .setFontWeight('bold')
    .setBackground('#3d3d3f')
    .setFontColor('#ffffff');
  return sheet;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
