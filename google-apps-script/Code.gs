/**
 * ITICIA — Réception des diagnostics IA BTP
 * Déployer comme application Web : exécuter en tant que propriétaire,
 * accès : tout le monde (y compris les utilisateurs non connectés).
 * Les données sont stockées dans un Google Sheets privé créé par le script.
 */
const CONFIG = {
  SPREADSHEET_PROPERTY: 'ITICIA_DIAGNOSTICS_SPREADSHEET_ID',
  SHEET_NAME: 'Diagnostics reçus',
  MAX_PAYLOAD_CHARS: 100000,
  // Le propriétaire du script reçoit les notifications.
};

function doGet() {
  return ContentService.createTextOutput('ITICIA — service de réception opérationnel.');
}

function doPost(e) {
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw || raw.length > CONFIG.MAX_PAYLOAD_CHARS) {
      return receiptPage({ ok: false, message: 'Données absentes ou trop volumineuses.' });
    }
    const data = JSON.parse(raw);
    if ((e.parameter && e.parameter.website) || data.website) return receiptPage({ ok: false, message: 'Transmission refusée.' }); // honeypot
    if (!data.entreprise || !Array.isArray(data.réponses) || data.réponses.length !== 48) {
      return receiptPage({ ok: false, message: 'Le diagnostic est incomplet ou invalide.' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const ss = getOrCreateSpreadsheet_();
      const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
      const id = 'ITICIA-BTP-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd') + '-' + Utilities.getUuid().slice(0, 8).toUpperCase();
      const received = new Date();
      data.identifiant = id;
      data.recuLe = received.toISOString();
      const safe = JSON.stringify(data);
      sheet.appendRow([received, id, String(data.entreprise).slice(0, 200), String(data.auditeur || '').slice(0, 200), data.réponses.filter(x => x && x.value !== null && x.value !== 'Non concerné').length, safe]);

      const owner = Session.getEffectiveUser().getEmail();
      if (owner && MailApp.getRemainingDailyQuota() > 0) {
        MailApp.sendEmail({
          to: owner,
          subject: 'Nouveau diagnostic ITICIA — ' + id,
          body: 'Un diagnostic IA BTP vient d’être transmis.\n\nIdentifiant : ' + id + '\nEntreprise : ' + data.entreprise + '\nDate : ' + received.toLocaleString('fr-FR') + '\n\nLes réponses sont archivées dans le classeur privé ITICIA.'
        });
      }
      return receiptPage({ ok: true, id: id, date: received.toLocaleString('fr-FR') });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    console.error(err);
    return receiptPage({ ok: false, message: 'Le serveur n’a pas pu enregistrer le diagnostic. Réessayez ou utilisez l’export JSON.' });
  }
}

function getOrCreateSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(CONFIG.SPREADSHEET_PROPERTY);
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('ITICIA — Diagnostics IA BTP reçus');
  const sheet = ss.getActiveSheet();
  sheet.setName(CONFIG.SHEET_NAME);
  sheet.appendRow(['Date de réception', 'Identifiant', 'Entreprise', 'Auditeur', 'Réponses évaluées', 'Données complètes (JSON)']);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
  sheet.setColumnWidth(1, 170);
  sheet.setColumnWidth(2, 230);
  sheet.setColumnWidth(3, 240);
  sheet.setColumnWidth(4, 180);
  sheet.setColumnWidth(5, 130);
  sheet.setColumnWidth(6, 500);
  props.setProperty(CONFIG.SPREADSHEET_PROPERTY, ss.getId());
  return ss;
}

function receiptPage(result) {
  const payload = JSON.stringify(result).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><head><meta charset="utf-8"><title>Transmission ITICIA</title></head><body><script>window.top.postMessage(' + payload + ', "*");</script><p>' + (result.ok ? 'Transmission enregistrée.' : 'Transmission non confirmée.') + '</p></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
