/**
 * Lerumsboxen — Weekly Presentation Generator
 * Stöder format: 'html' | 'slides' | 'both'  (default: 'html')
 * Veckoutlösaren genererar alltid båda formaten.
 */

// Sätt upp tidsstyrd trigger: kör forceUpdateSlides varje fredag 11:00
// Kör denna funktion EN gång manuellt, sedan sköter triggern sig själv
function setupWeeklyTrigger() {
  // Ta bort gamla triggers med samma namn för att undvika dubbletter
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'forceUpdateSlides') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('forceUpdateSlides')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.FRIDAY)
    .atHour(11)
    .create();
  Logger.log('Trigger skapad: forceUpdateSlides körs varje fredag kl. 11.');
}

// ---- Konfiguration -----------------------------------------------------------
var SPREADSHEET_ID   = '1_2IadlRhmbO611DhSvrzX3jgsWjAfR1l7_2mlYyDHfM';
var SHEET_NAME       = '2026';
var TEMPLATE_PRES_ID = '1_aDBLfbjuh0yL6pMhwZ2MS1v1X9k_yVvCvD3ze4Htb0';
var MAIN_FOLDER_ID   = '151OzJOmjgAz7Q4Auo8kfSAEleqLqR_kA';
var SLIDES_SECRET    = '1337';   // reservlösen om ingen pinkod är satt

// Pinkod: lägg den som skriptegenskap SLIDES_PIN (Projektinställningar → Skriptegenskaper), aldrig i koden.
function pinStored_() { return PropertiesService.getScriptProperties().getProperty('SLIDES_PIN') || ''; }
function authHash_(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
function authOk_(s) {
  s = String(s == null ? '' : s);
  if (!s) return false;
  var c = CacheService.getScriptCache();
  if (c.get('auth-lock')) return false;
  var pin = pinStored_() || SLIDES_SECRET;
  if (s === pin) return true;
  // Gamla öppna sidor som upprepar samma felaktiga kod (t.ex. det gamla reservlösenordet) ska inte spärra någon:
  // bara olika felaktiga gissningar räknas.
  if (s === SLIDES_SECRET) return false;
  var bad = [];
  try { bad = JSON.parse(c.get('auth-bad') || '[]'); } catch (e) { bad = []; }
  var h = authHash_(s);
  if (bad.indexOf(h) < 0) bad.push(h);
  if (bad.length >= 20) { c.put('auth-lock', '1', 300); c.remove('auth-bad'); }
  else c.put('auth-bad', JSON.stringify(bad), 600);
  return false;
}
function authErr_() {
  var locked = false;
  try { locked = !!CacheService.getScriptCache().get('auth-lock'); } catch (e) {}
  return {ok: false, error: 'Unauthorized', locked: locked};
}

var LOGO_IMG = '<img src="data:image/png;base64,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" class="logo-img" alt="">';

var SWE_DAYS   = ['Söndag','Måndag','Tisdag','Onsdag','Torsdag','Fredag','Lördag'];
var SWE_MONTHS = ['Januari','Februari','Mars','April','Maj','Juni','Juli',
                  'Augusti','September','Oktober','November','December'];

// Färger
var ORANGE = '#FF9900';
var WHITE  = '#FFFFFF';
var GREY   = '#ADADAD';

var C = {
  mainBg:   '#111111', mainAcc:   '#FF9900',
  hyroxBg:  '#0A1628', hyroxAcc:  '#FFD700',
  olyBg:    '#0F1E3D', olyAcc:    '#3B82F6',
  endurBg:  '#062014', endurAcc:  '#10B981',
  clubBg:   '#1A0A2E', clubAcc:   '#A855F7'
};

// ---- Web App endpoint --------------------------------------------------------

/**
 * GET  ?secret=1337                        → startsida med veckoval
 * GET  ?secret=1337&isoMonday=2026-12-09   → presentation för specifik vecka
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (params.format === 'json') return liveJson_(params);
    if (!authOk_(params.secret)) {
      return HtmlService.createHtmlOutput('<body style="font:16px sans-serif;padding:40px"><b>401 Unauthorized</b></body>');
    }
    if (params.isoMonday) {
      var monday    = new Date(params.isoMonday + 'T00:00:00');
      var isoStr    = Utilities.formatDate(monday, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      var weekLabel = 'V. ' + isoWeekNumber_(monday);
      var days      = getWeekData_(isoStr);
      var html      = buildHtml_(days, weekLabel);
      return HtmlService.createHtmlOutput(html)
        .setTitle(weekLabel + ' — Lerumsboxen')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    } else {
      var baseUrl = ScriptApp.getService().getUrl() + '?secret=' + (pinStored_() || SLIDES_SECRET) + '&isoMonday=';
      return HtmlService.createHtmlOutput(buildIndexHtml_(baseUrl))
        .setTitle('Lerumsboxen — Veckopresentationer')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }
  } catch(err) {
    return HtmlService.createHtmlOutput('<body style="font:16px sans-serif;padding:40px"><b>Fel:</b> ' + err.message + '</body>');
  }
}

function buildIndexHtml_(baseUrl) {
  var tz    = Session.getScriptTimeZone();
  var today = new Date();
  var dow   = today.getDay();
  var thisMonday = new Date(today);
  thisMonday.setDate(today.getDate() + (dow === 0 ? -6 : 1 - dow));
  thisMonday.setHours(0,0,0,0);

  var weeks = [];
  for (var i = -2; i <= 9; i++) {
    var mon = new Date(thisMonday);
    mon.setDate(thisMonday.getDate() + i * 7);
    var sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    var iso = Utilities.formatDate(mon, tz, 'yyyy-MM-dd');
    var wn  = isoWeekNumber_(mon);
    var lbl = 'V.' + wn + '  ' + mon.getDate() + '/' + (mon.getMonth()+1) +
              ' – ' + sun.getDate() + '/' + (sun.getMonth()+1);
    weeks.push({iso:iso, label:lbl, cur: i===0, next: i===1});
  }

  var items = weeks.map(function(w) {
    var tag  = w.next ? ' <span class="tag">Nästa vecka</span>' : w.cur ? ' <span class="tag cur">Denna vecka</span>' : '';
    var cls  = w.next ? ' hi' : w.cur ? ' lo' : '';
    return '<a href="' + baseUrl + w.iso + '" class="row' + cls + '">' + w.label + tag + '</a>';
  }).join('');

  var faviconHref = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect fill='%23111111' width='100' height='100'/%3E%3Ctext y='.9em' x='50' text-anchor='middle' font-size='82' fill='%23cc2200' font-family='Impact,sans-serif'%3ELB%3C/text%3E%3C/svg%3E";
  return '<!doctype html><html lang="sv"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Lerumsboxen — Veckopresentationer</title>' +
    '<link rel="icon" type="image/svg+xml" href="' + faviconHref + '">' +
    '<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&display=swap" rel="stylesheet">' +
    '<style>' +
    '*{box-sizing:border-box;margin:0;padding:0}' +
    'body{background:#111;color:#fff;font-family:"Barlow Condensed",sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 20px;gap:20px}' +
    '.eyebrow{font-size:.85rem;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.3)}' +
    'h1{font-size:clamp(1.4rem,4vw,2.2rem);font-weight:700;letter-spacing:.06em;text-transform:uppercase}' +
    '.list{display:flex;flex-direction:column;gap:6px;width:100%;max-width:420px}' +
    '.row{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border:1px solid rgba(255,255,255,.1);border-radius:4px;text-decoration:none;color:rgba(255,255,255,.75);font-size:1.05rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;background:rgba(255,255,255,.04);transition:background .12s,color .12s}' +
    '.row:hover{background:rgba(255,255,255,.1);color:#fff}' +
    '.row.lo{border-color:#FF9900;background:rgba(255,153,0,.22);color:#fff;font-size:1.1rem}' +
    '.row.hi{border-color:rgba(255,153,0,.45);background:rgba(255,153,0,.07);color:rgba(255,255,255,.9)}' +
    '.tag{font-size:.7rem;letter-spacing:.12em;padding:3px 8px;border-radius:2px;background:rgba(255,153,0,.25);color:#FF9900;white-space:nowrap}' +
    '.tag.cur{background:#FF9900;color:#000;font-weight:700}' +
    '</style></head><body>' +
    '<div class="eyebrow">Lerumsboxen</div>' +
    '<h1>Veckopresentationer</h1>' +
    '<div class="list">' + items + '</div>' +
    '</body></html>';
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (!authOk_(body.secret)) return json_(authErr_());
    if (body.action === 'getWeek') return liveJson_(body);
    if (body.action === 'saveEdits') return json_(saveEdits_(body.isoMonday, body.edits));
    if (body.action === 'tmSync') return json_(tmSync_(body));
    if (body.action === 'tmCmd') return json_(tmCmd_(body));
    if (body.action === 'tmGet') return json_(tmGet_(body));
    if (body.action === 'tmRooms') return json_(tmRooms_());
    if (body.action === 'ping') return json_({ok: true, version: 'fjarrkontroll-1'});
    if (body.action) return json_({ok: false, error: 'Okänd åtgärd: ' + body.action});

    var monday = body.isoMonday
      ? new Date(body.isoMonday + 'T00:00:00')
      : nextMonday_(new Date());

    var isoStr    = Utilities.formatDate(monday, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var weekLabel = 'V. ' + isoWeekNumber_(monday);
    var thursday  = new Date(monday);
    thursday.setDate(monday.getDate() + 3);
    var destFolder = getOrCreateMonthFolder_(thursday);

    var format = body.format || 'html'; // 'html' | 'slides' | 'both'
    var days   = getWeekData_(isoStr);

    var url = '';
    var existed = false;

    if (format === 'slides') {
      var r = generateSlides_(days, weekLabel, destFolder);
      url = r.url; existed = r.existed;
    } else if (format === 'html') {
      var r = generateHtml_(days, weekLabel, destFolder);
      url = r.url; existed = r.existed;
    } else { // 'both'
      var rh = generateHtml_(days, weekLabel, destFolder);
      var rs = generateSlides_(days, weekLabel, destFolder);
      url = rh.url; existed = rh.existed || rs.existed;
    }

    return json_({ok: true, url: url, existed: existed});
  } catch(err) {
    return json_({ok: false, error: err.message});
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- Automation --------------------------------------------------------------

// Regenerera HTML för de senaste 8 veckorna från kalkylbladet och pusha alla till GitHub
// Kör denna EN gång för att fylla på historik och få veckoväljaren att fungera
function regenerateAllWeeks() {
  var today = new Date();
  var nextMon = nextMonday_(today);
  var weeksData = [];

  // Kolla upp till 8 veckor bakåt (inklusive nästa vecka = 0)
  for (var i = 0; i <= 8; i++) {
    var monday = new Date(nextMon);
    monday.setDate(nextMon.getDate() - (i * 7));
    var isoMonday = Utilities.formatDate(monday, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var weekLabel = 'V. ' + isoWeekNumber_(monday);
    try {
      var days = getWeekData_(isoMonday);
      var hasContent = days.some(function(d) {
        return d.warmup.length > 0 || d.strength.length > 0 || d.workout.length > 0 || d.hyrox.length > 0 || d.oly.length > 0 || d.kids.length > 0;
      });
      if (hasContent) {
        weeksData.push({ label: weekLabel, days: days });
        Logger.log('Hittade data: ' + weekLabel + ' (' + isoMonday + ')');
      } else {
        Logger.log('Ingen data: ' + weekLabel);
      }
    } catch(e) {
      Logger.log('Fel för ' + weekLabel + ': ' + e);
    }
  }

  if (!weeksData.length) { Logger.log('Ingen data hittades i kalkylbladet.'); return; }

  var weeksList = weeksData.map(function(w) { return w.label; });
  Logger.log('Genererar ' + weeksData.length + ' veckor: ' + weeksList.join(', '));

  var pat = PropertiesService.getScriptProperties().getProperty('GITHUB_PAT');
  if (!pat) { Logger.log('GITHUB_PAT saknas'); return; }
  var owner = 'Lerumsboxen', repo = 'lerumsboxen-weekly-slides';
  var apiRoot = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/';
  var headers = { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };

  function ghPut(path, content, msg) {
    var url = apiRoot + path;
    var sha = '';
    try {
      var r = UrlFetchApp.fetch(url, { method: 'get', headers: headers, muteHttpExceptions: true });
      if (r.getResponseCode() === 200) sha = JSON.parse(r.getContentText()).sha;
    } catch(e) {}
    var body = { message: msg, content: Utilities.base64Encode(content, Utilities.Charset.UTF_8) };
    if (sha) body.sha = sha;
    var p = UrlFetchApp.fetch(url, { method: 'put', headers: headers, payload: JSON.stringify(body), muteHttpExceptions: true });
    Logger.log(path + ': ' + p.getResponseCode());
    Utilities.sleep(600);
  }

  // Pusha weeks.json
  ghPut('weeks.json', JSON.stringify(weeksList), 'Uppdatera weeks.json');

  // Generera och pusha HTML för varje vecka
  weeksData.forEach(function(w, i) {
    var html = buildHtml_(w.days, w.label, weeksList);
    var slug = w.label.replace(/[^a-z0-9]/gi,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').toLowerCase();
    ghPut(slug + '.html', html, 'Generera ' + w.label);
  });

  Logger.log('Klart! ' + weeksData.length + ' veckor pushade till GitHub.');
}

// Pusha alla befintliga veckors HTML från Drive till GitHub (backfill)
function backfillGitHub() {
  var pat = PropertiesService.getScriptProperties().getProperty('GITHUB_PAT');
  if (!pat) { Logger.log('GITHUB_PAT saknas'); return; }
  var main = DriveApp.getFolderById(MAIN_FOLDER_ID);
  var weeks = [];
  var htmlByWeek = {};

  // Samla alla HTML-filer från månadsundermappar
  var folders = main.getFolders();
  while (folders.hasNext()) {
    var folder = folders.next();
    var files = folder.getFilesByType('text/html');
    while (files.hasNext()) {
      var file = files.next();
      var name = file.getName().replace(/\.html$/i, '');
      if (/^V\.\s*\d+/i.test(name)) {
        htmlByWeek[name] = file.getBlob().getDataAsString();
        weeks.push(name);
      }
    }
  }

  // Sortera veckor fallande (senaste först)
  weeks.sort(function(a, b) {
    var na = parseInt(a.replace(/\D/g,'')), nb = parseInt(b.replace(/\D/g,''));
    return nb - na;
  });

  if (!weeks.length) { Logger.log('Inga veckofiler hittades i Drive.'); return; }
  Logger.log('Hittade ' + weeks.length + ' veckor: ' + weeks.join(', '));

  var owner = 'Lerumsboxen', repo = 'lerumsboxen-weekly-slides';
  var apiRoot = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/';
  var headers = { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };

  function ghPut(path, content, msg) {
    var url = apiRoot + path;
    var sha = '';
    try {
      var r = UrlFetchApp.fetch(url, { method: 'get', headers: headers, muteHttpExceptions: true });
      if (r.getResponseCode() === 200) sha = JSON.parse(r.getContentText()).sha;
    } catch(e) {}
    var body = { message: msg, content: Utilities.base64Encode(content, Utilities.Charset.UTF_8) };
    if (sha) body.sha = sha;
    try {
      var p = UrlFetchApp.fetch(url, { method: 'put', headers: headers, payload: JSON.stringify(body), muteHttpExceptions: true });
      Logger.log(path + ': ' + p.getResponseCode());
      Utilities.sleep(500);
    } catch(e) { Logger.log(path + ' fel: ' + e); }
  }

  // Pusha varje vecka till sin egen fil
  weeks.forEach(function(w) {
    var slug = w.replace(/[^a-z0-9]/gi,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').toLowerCase();
    ghPut(slug + '.html', htmlByWeek[w], 'Backfill ' + w);
  });

  // Pusha weeks.json
  ghPut('weeks.json', JSON.stringify(weeks), 'Backfill weeks.json');

  Logger.log('Backfill klar — ' + weeks.length + ' veckor pushade.');
}

// Tvinga omgenerering av HTML och pusha till GitHub oavsett om filen redan finns
function forceUpdateSlides() {
  var monday    = nextMonday_(new Date());
  var isoMonday = Utilities.formatDate(monday, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var weekLabel = 'V. ' + isoWeekNumber_(monday);
  var thursday  = new Date(monday);
  thursday.setDate(monday.getDate() + 3);
  var destFolder = getOrCreateMonthFolder_(thursday);
  var days = getWeekData_(isoMonday);
  generateHtml_(days, weekLabel, destFolder);
  Logger.log('forceUpdateSlides klar: ' + weekLabel);
}

function installWeeklyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'generateNextWeek') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('generateNextWeek')
    .timeBased().onWeekDay(ScriptApp.WeekDay.THURSDAY).atHour(11).nearMinute(30).create();
  Logger.log('Weekly trigger installed.');
}

// Veckoutlösaren genererar alltid båda formaten.
function generateNextWeek() {
  var monday    = nextMonday_(new Date());
  var isoMonday = Utilities.formatDate(monday, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var weekLabel = 'V. ' + isoWeekNumber_(monday);
  var thursday  = new Date(monday);
  thursday.setDate(monday.getDate() + 3);
  var destFolder = getOrCreateMonthFolder_(thursday);
  var days = getWeekData_(isoMonday);

  if (!destFolder.getFilesByName(weekLabel + '.html').hasNext()) {
    generateHtml_(days, weekLabel, destFolder);
  } else {
    Logger.log('HTML finns redan: ' + weekLabel);
  }
  if (!destFolder.getFilesByName(weekLabel).hasNext()) {
    generateSlides_(days, weekLabel, destFolder);
  } else {
    Logger.log('Slides finns redan: ' + weekLabel);
  }
}

// ============================================================================
// HTML-GENERATOR
// ============================================================================

function generateHtml_(days, weekLabel, destFolder) {
  var weeksList = getWeeksList_(weekLabel);
  var html     = buildHtml_(days, weekLabel, weeksList);
  var fileName = weekLabel + '.html';
  var existed  = false;
  var it = destFolder.getFilesByName(fileName);
  if (it.hasNext()) { existed = true; it.next().setTrashed(true); }
  var file = destFolder.createFile(fileName, html, 'text/html');
  Logger.log('HTML klar: ' + file.getUrl());
  pushToGitHub_(html, weekLabel, weeksList);
  return {url: file.getUrl(), existed: existed};
}

// Hämtar befintlig veckolista från GitHub och lägger till aktuell vecka
function getWeeksList_(weekLabel) {
  var pat = PropertiesService.getScriptProperties().getProperty('GITHUB_PAT');
  if (!pat) return [weekLabel];
  var url = 'https://api.github.com/repos/Lerumsboxen/lerumsboxen-weekly-slides/contents/weeks.json';
  var weeks = [];
  try {
    var r = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json' },
      muteHttpExceptions: true
    });
    if (r.getResponseCode() === 200) {
      var d = JSON.parse(r.getContentText());
      weeks = JSON.parse(Utilities.newBlob(Utilities.base64Decode(d.content.replace(/\s/g,''))).getDataAsString());
    }
  } catch(e) {}
  var idx = weeks.indexOf(weekLabel);
  if (idx > -1) weeks.splice(idx, 1);
  weeks.unshift(weekLabel);
  if (weeks.length > 20) weeks = weeks.slice(0, 20);
  return weeks;
}

function pushToGitHub_(html, weekLabel, weeksList) {
  var pat = PropertiesService.getScriptProperties().getProperty('GITHUB_PAT');
  if (!pat) { Logger.log('GITHUB_PAT saknas i skriptegenskaper — hoppar över GitHub-push'); return; }
  var owner = 'Lerumsboxen';
  var repo  = 'lerumsboxen-weekly-slides';
  var apiRoot = 'https://api.github.com/repos/' + owner + '/' + repo + '/contents/';
  var headers = { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };

  // Slugga veckoetikett till filnamn: "V. 51" → "v-51"
  var slug = weekLabel.replace(/[^a-z0-9]/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  var weekFile = slug + '.html';

  // Hjälpfunktion: hämta SHA och pusha en fil
  function ghPut(path, content, msg) {
    var url = apiRoot + path;
    var sha = '';
    try {
      var r = UrlFetchApp.fetch(url, { method: 'get', headers: headers, muteHttpExceptions: true });
      if (r.getResponseCode() === 200) sha = JSON.parse(r.getContentText()).sha;
    } catch (e) {}
    var body = { message: msg, content: Utilities.base64Encode(content, Utilities.Charset.UTF_8) };
    if (sha) body.sha = sha;
    try {
      var p = UrlFetchApp.fetch(url, { method: 'put', headers: headers, payload: JSON.stringify(body), muteHttpExceptions: true });
      Logger.log('GitHub push ' + path + ': ' + p.getResponseCode() + (p.getResponseCode() < 300 ? ' — OK' : ' — ' + p.getContentText().substring(0, 120)));
    } catch (e) { Logger.log('GitHub PUT fel ' + path + ': ' + e); }
  }

  // index.html är det statiska live-skalet (publishLiveShell) och skrivs inte över här.
  // 1. Pusha veckofil som frusen arkivkopia (t.ex. v-51.html)
  ghPut(weekFile, html, 'Arkivera ' + weekLabel);

  // 2. Pusha weeks.json (lista för referens — HTML har redan listan inbäddad)
  if (weeksList && weeksList.length) {
    ghPut('weeks.json', JSON.stringify(weeksList), 'Uppdatera weeks.json: ' + weekLabel);
  }
}

var FAVICON_HREF_ = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect fill='%23111111' width='100' height='100'/%3E%3Ctext y='.9em' x='50' text-anchor='middle' font-size='82' fill='%23cc2200' font-family='Impact,sans-serif'%3ELB%3C/text%3E%3C/svg%3E";

function buildSlidesArray_(days) {
  var slides = [];
  days.forEach(function(day) {
    if (day.warmup.length > 0 || day.strength.length > 0 || day.workout.length > 0) slides.push(buildMainSlideHtml_(day));
    if (day.hyrox.length > 0)     slides.push(buildSpecSlideHtml_(day, day.hyrox,     'WOD',                   'Hyrox',       C.hyroxBg, C.hyroxAcc));
    if (day.oly.length > 0)       slides.push(buildOlySlideHtml_(day));
    if (day.endurance.length > 0) slides.push(buildSpecSlideHtml_(day, day.endurance, 'Endurance',             'Endurance',   C.endurBg, C.endurAcc));
    if (day.club.length > 0)      slides.push(buildClubSlide_(day));
  });
  if (slides.length === 0) slides.push(emptySlide_());
  return slides;
}

function toolbarHtml_() {
  return '<div id="edit-tb">' +
    '<b>Text</b>' +
    '<button onmousedown="event.preventDefault()" onclick="adjFs(-1)" title="Minska textstorlek (Ctrl+Skift+,)">A−</button>' +
    '<input id="fs-val" type="text" title="Ange storlek (px)" onmousedown="fsInputDown()" onkeydown="fsInputKey(event)" onblur="fsInputBlur()">' +
    '<button onmousedown="event.preventDefault()" onclick="adjFs(1)" title="Öka textstorlek (Ctrl+Skift+.)">A+</button>' +
    '<button id="tb-b" onmousedown="event.preventDefault()" onclick="fmtSel(\'bold\')" title="Fet"><b>B</b></button>' +
    '<button id="tb-i" onmousedown="event.preventDefault()" onclick="fmtSel(\'italic\')" title="Kursiv"><i>I</i></button>' +
    '<button id="tb-u" onmousedown="event.preventDefault()" onclick="fmtSel(\'underline\')" title="Understruken"><u>U</u></button>' +
    '<button id="tb-al-left" onmousedown="event.preventDefault()" onclick="setAlign(\'left\')" title="Vänsterställ"><svg width="16" height="14" viewBox="0 0 16 14"><path d="M1 2h14M1 5.5h9M1 9h14M1 12.5h9" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>' +
    '<button id="tb-al-center" onmousedown="event.preventDefault()" onclick="setAlign(\'center\')" title="Centrera"><svg width="16" height="14" viewBox="0 0 16 14"><path d="M1 2h14M4 5.5h8M1 9h14M4 12.5h8" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>' +
    '<button id="tb-al-right" onmousedown="event.preventDefault()" onclick="setAlign(\'right\')" title="Högerställ"><svg width="16" height="14" viewBox="0 0 16 14"><path d="M1 2h14M6 5.5h9M1 9h14M6 12.5h9" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>' +
    '<div class="tb-sep"></div>' +
    '<b>Box</b>' +
    '<button onmousedown="event.preventDefault()" onclick="adjBox(-1)" title="Minska box">↕−</button>' +
    '<button onmousedown="event.preventDefault()" onclick="adjBox(1)" title="Öka box">↕+</button>' +
    '<div class="tb-sep"></div>' +
    '<b>Kolumn</b>' +
    '<button onclick="adjCol(-5)">←</button>' +
    '<button onclick="adjCol(5)">→</button>' +
    '<div class="tb-sep"></div>' +
    '<button onmousedown="event.preventDefault()" onclick="addBox()" title="Lägg till en fri textruta på sliden">＋ Textruta</button>' +
    '<button id="tb-dup" onmousedown="event.preventDefault()" onclick="dupSel()" title="Duplicera markerad textruta (Ctrl+D)">⧉ Duplicera</button>' +
    '<button id="tb-del" onmousedown="event.preventDefault()" onclick="delSel()" title="Ta bort markerad ruta (Delete)" style="color:#ff7777">🗑 Ta bort</button>' +
    '<div class="tb-sep"></div>' +
    '<button onclick="rstSlide()" style="color:#ff9966">↺ slide</button>' +
    '<button onclick="rstAll()" style="color:#ff7777">↺ allt</button>' +
    '<div class="tb-br"></div>' +
    '<b>Radavstånd</b>' +
    '<button id="tb-lh-m" onmousedown="event.preventDefault()" onclick="adjLh(-0.1)" title="Tätare rader (Alt+↓)">−</button>' +
    '<span id="lh-val" style="min-width:2.4em;text-align:center;font-size:.8rem">–</span>' +
    '<button id="tb-lh-p" onmousedown="event.preventDefault()" onclick="adjLh(0.1)" title="Glesare rader (Alt+↑)">+</button>' +
    '<span title="Genvägar i redigeringsläge:&#10;Ctrl+Skift+.  större text&#10;Ctrl+Skift+,  mindre text&#10;Alt+↑  glesare rader&#10;Alt+↓  tätare rader" style="cursor:help;font-size:.9rem;opacity:.8">⌨</span>' +
    '<div class="tb-sep"></div>' +
    '<b>Textfärg</b>' +
    '<button class="sw tc" onmousedown="event.preventDefault()" onclick="setTextColor(\'\')" title="Standardfärg">×</button>' +
    '<button class="sw tc" style="background:#ffffff" onmousedown="event.preventDefault()" onclick="setTextColor(\'#ffffff\')" title="#ffffff"></button>' +
    '<button class="sw tc" style="background:#FF9900" onmousedown="event.preventDefault()" onclick="setTextColor(\'#FF9900\')" title="#FF9900"></button>' +
    '<button class="sw tc" style="background:#ffc850" onmousedown="event.preventDefault()" onclick="setTextColor(\'#ffc850\')" title="#ffc850"></button>' +
    '<button class="sw tc" style="background:#ff5555" onmousedown="event.preventDefault()" onclick="setTextColor(\'#ff5555\')" title="#ff5555"></button>' +
    '<button class="sw tc" style="background:#4ade80" onmousedown="event.preventDefault()" onclick="setTextColor(\'#4ade80\')" title="#4ade80"></button>' +
    '<button class="sw tc" style="background:#60a5fa" onmousedown="event.preventDefault()" onclick="setTextColor(\'#60a5fa\')" title="#60a5fa"></button>' +
    '<button class="sw tc" style="background:#9ca3af" onmousedown="event.preventDefault()" onclick="setTextColor(\'#9ca3af\')" title="#9ca3af"></button>' +
    '<input type="color" class="sw-in tc" id="tb-tc" value="#ffffff" title="Egen textfärg" onmousedown="colDown()" oninput="setTextColor(this.value,true)">' +
    '<div class="tb-sep"></div>' +
    '<b>Bakgrund</b>' +
    '<button class="sw bgc" onmousedown="event.preventDefault()" onclick="setBg(\'\')" title="Standardbakgrund">×</button>' +
    '<button class="sw bgc" style="background:#000000" onmousedown="event.preventDefault()" onclick="setBg(\'#000000\')" title="#000000"></button>' +
    '<button class="sw bgc" style="background:#7f1d1d" onmousedown="event.preventDefault()" onclick="setBg(\'#7f1d1d\')" title="#7f1d1d"></button>' +
    '<button class="sw bgc" style="background:#14532d" onmousedown="event.preventDefault()" onclick="setBg(\'#14532d\')" title="#14532d"></button>' +
    '<button class="sw bgc" style="background:#1e3a8a" onmousedown="event.preventDefault()" onclick="setBg(\'#1e3a8a\')" title="#1e3a8a"></button>' +
    '<button class="sw bgc" style="background:#FF9900" onmousedown="event.preventDefault()" onclick="setBg(\'#FF9900\')" title="#FF9900"></button>' +
    '<button class="sw bgc" style="background:#ffffff" onmousedown="event.preventDefault()" onclick="setBg(\'#ffffff\')" title="#ffffff"></button>' +
    '<input type="color" class="sw-in bgc" id="tb-bg" value="#262626" title="Egen bakgrundsfärg" oninput="setBg(this.value)">' +
    '</div>';
}

function buildHtml_(days, weekLabel, weeksList, seedEdits) {
  var slides = buildSlidesArray_(days);
  return '<!doctype html><html lang="sv"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc_(weekLabel) + ' — Lerumsboxen</title>' +
    '<link rel="icon" type="image/svg+xml" href="' + FAVICON_HREF_ + '">' +
    '<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&display=swap" rel="stylesheet">' +
    '<style>' + CSS_() + '</style></head><body>' +
    '<div class="stage"><div class="slide-wrap">' + slides.join('') + '</div></div>' +
    '<div class="nav">' +
    '<button id="prev" onclick="go(-1)">&#8592;</button>' +
    '<div class="dots" id="dots"></div>' +
    '<button id="next" onclick="go(1)">&#8594;</button>' +
    '<button class="fs-btn" onclick="toggleFs()" title="Helskärm (F)">&#x26F6;</button>' +
    '<button id="edit-btn" onclick="toggleEdit()">Redigera</button>' +
    '<select id="week-sel" title="Välj vecka" onchange="if(this.value)location.href=this.value" style="display:none"></select>' +
    '</div>' +
    toolbarHtml_() +
    '<script>var WKEY=' + JSON.stringify('lbwt-' + weekLabel) + ';var SEED_ED=' + JSON.stringify(seedEdits || null).replace(/</g, '\\u003c') + ';var WEEKS_LIST=' + JSON.stringify(weeksList||[weekLabel]) + ';' + JS_() + '<\/script></body></html>';
}

// ============================================================================
// LIVE-LÄSNING: en statisk skal-sida (index.html) hämtar veckans pass som JSON
// direkt från kalkylbladet via webbappen. Avslutade veckor ligger kvar som
// frysta arkivfiler (v-NN.html).
// ============================================================================

// Webbappens /exec-URL. Tom = ScriptApp.getService().getUrl()
var LIVE_API_URL = 'https://script.google.com/macros/s/AKfycbxGNXY5Du0EUvnfXIIWz7fhvr_BHqBLsiuK5U5k6F5dLsepBOgTAOiJk-uT1zaSQTar/exec';

function liveJson_(params) {
  function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
  try {
    if (!authOk_(params.secret)) return out(authErr_());
    var iso = params.isoMonday || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return out({ok: false, error: 'isoMonday saknas'});
    var cache = CacheService.getScriptCache();
    var key = 'live-' + iso;
    var base = null;
    var hit = cache.get(key);
    if (hit) base = JSON.parse(hit);
    if (!base) {
    var monday = new Date(iso + 'T00:00:00');
    // Loggan bäddas in en gång i skalet i stället för i varje slide
    var slides = buildSlidesArray_(getWeekData_(iso)).map(function(h) { return h.split(LOGO_IMG).join(''); });
    base = {ok: true, iso: iso, label: 'V. ' + isoWeekNumber_(monday), slides: slides, generated: new Date().toISOString()};
    var json = JSON.stringify(base);
    if (json.length < 90000) { try { cache.put(key, json, 60); } catch (e) {} }
    }
    // Delade redigeringar cachas inte, så de syns direkt på alla skärmar
    try { base.edits = readEdits_(iso); } catch (e) { base.edits = null; }
    return out(base);
  } catch (err) {
    return out({ok: false, error: err.message});
  }
}

function buildRemoteHtml_(apiUrl) {
  return [
    '<!doctype html><html lang="sv"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<meta name="theme-color" content="#0b0b0d">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" type="image/png" href="icon-192.png">',
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="LB Klockor">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<title>Lerumsboxen — Klockor</title>',
    '<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&display=swap" rel="stylesheet">',
    '<style>',
    '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    'body{margin:0;background:#0b0b0d;color:#fff;font-family:"Barlow Condensed",system-ui,sans-serif;padding:env(safe-area-inset-top) max(14px,env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}',
    'header{position:sticky;top:0;z-index:5;background:#0b0b0d;display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #26262c}',
    'h1{margin:0;font-size:22px;letter-spacing:.1em;text-transform:uppercase}',
    '#st{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#9a9aa5;display:flex;align-items:center;gap:8px}',
    '#st i{width:10px;height:10px;border-radius:50%;background:#555;display:inline-block}',
    '#st.on i{background:#4ade80}#st.off i{background:#ff6b5b}',
    '.grp{margin-top:22px}',
    '.gh{font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#9a9aa5;padding:6px 2px;display:flex;justify-content:space-between;cursor:pointer}',
    '.gh b{color:#FF9900;font-weight:600}',
    '.card{background:#16161a;border:1px solid #26262c;border-radius:14px;padding:14px 16px;margin-top:10px}',
    '.card.run{border-color:#4ade80}.card.prep{border-color:#FF9900}',
    '.top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}',
    '.nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:22px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}',
    '.lb{font-size:16px;color:#9a9aa5;letter-spacing:.08em;text-transform:uppercase;text-align:right}',
    '.clk{font-size:76px;font-weight:700;line-height:1;text-align:center;margin:8px 0 0;font-variant-numeric:tabular-nums}',
    '.clk.small{font-size:34px;color:#9a9aa5;padding:16px 0 10px}',
    '.clk.prep{color:#FF9900}.clk.rest{color:#4ade80}.clk.done{color:#ffc850}.clk.pause{opacity:.5}',
    '.sub{text-align:center;font-size:18px;letter-spacing:.14em;color:#c8c8d0;min-height:24px;text-transform:uppercase}',
    '.row{display:flex;gap:10px;margin-top:10px}',
    '.capr{display:none;align-items:center;gap:6px;margin-top:12px;border-top:1px solid #26262c;padding-top:12px}',
    '.capr button{font-size:18px;padding:12px 4px}',
    '.capr .cv{flex:1.6;text-align:center;font-size:22px;font-weight:700;letter-spacing:.06em;font-variant-numeric:tabular-nums}',
    '.capr .cv small{display:block;font-size:13px;font-weight:500;color:#9a9aa5;letter-spacing:.1em}',
    '.capr .cv.ch{color:#ffc850}',
    'button{font:inherit;font-size:22px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border:0;border-radius:12px;padding:16px 10px;color:#fff;background:#2a2a31;flex:1;touch-action:manipulation}',
    'button:active{filter:brightness(1.3)}',
    'button.go{background:#1f9d55}',
    'button.pp{background:#2f6fed}',
    '#back{display:none;font:inherit;font-size:30px;line-height:1;padding:4px 14px 8px 2px;background:none;color:#FF9900;flex:0 0 auto}',
    '.hl{display:flex;align-items:center;gap:6px;min-width:0}',
    '#menu,#rooms,#pin{display:none;padding-top:8px}',
    '.dy{display:block;width:100%;text-align:left;background:#16161a;border:1px solid #26262c;border-radius:14px;padding:16px 18px;margin-top:10px;position:relative}',
    '.dy.today{border-color:#FF9900}',
    '.dy .dn{font-size:28px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.1}',
    '.dy .dp{font-size:16px;font-weight:500;letter-spacing:.08em;color:#9a9aa5;text-transform:uppercase;margin-top:4px}',
    '.dy .bd{position:absolute;right:16px;top:14px;font-size:14px;letter-spacing:.08em;text-align:right;color:#4ade80}',
    '.dy .bd.sc{color:#FF9900}',
    '.mh{font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#9a9aa5;margin-top:8px;display:flex;justify-content:space-between;align-items:center}',
    '#rm{flex:0 0 auto;font-size:15px;padding:8px 12px;background:#26262c;color:#FF9900;border-radius:10px}',
    '.rmb small{display:block;font-size:15px;font-weight:500;letter-spacing:.08em;color:#9a9aa5;margin-top:4px}',
    '.rmb.on small{color:#4ade80}',
    '#pin{text-align:center;padding-top:60px}',
    '#pin input{font:inherit;font-size:34px;text-align:center;letter-spacing:.4em;width:9em;max-width:80%;padding:10px;border-radius:12px;border:1px solid #444;background:#16161a;color:#fff;margin:14px 0}',
    '#pin .pe{color:#ffb347;min-height:24px;font-size:18px;margin-bottom:10px}',
    '#msg{text-align:center;color:#9a9aa5;margin-top:40px;font-size:18px;letter-spacing:.06em}',
    '</style></head><body>',
    '<header><div class="hl"><button id="back" type="button" aria-label="Tillbaka">‹</button><h1 id="ttl">Klockor</h1></div><div id="st"><i></i><span>Ansluter…</span></div></header>',
    '<div id="pin"><h1>Lerumsboxen</h1><div style="color:#9a9aa5;letter-spacing:.1em;margin-top:8px">ANGE PINKOD</div><input id="pi" type="password" inputmode="numeric" autocomplete="off" maxlength="12"><div class="pe" id="pe"></div><button id="pg" type="button" class="go" style="max-width:260px">LÅS UPP</button></div>',
    '<div id="rooms"></div><div id="menu"></div><div id="list"></div><div id="msg">Hämtar klockor…</div>',
    '<script>',
    'var API=__API__;',
    'var SECRET="",room="",pinSaved=false;',
    'try{SECRET=localStorage.getItem("lb-pin")||"";pinSaved=!!SECRET;room=localStorage.getItem("lb-room-r")||"";}catch(e){}',
    'var qr=new URLSearchParams(location.search).get("rum");if(qr){room=qr.slice(0,24);}',
    'function p2(n){return n<10?"0"+n:""+n;}',
    'function fmt(s){s=Math.max(0,Math.ceil(s-1e-9));var m=Math.floor(s/60),x=s%60;return p2(m)+":"+p2(x);}',
    'var mode="menu",data=null,recv=0,cards={},groups={},sig="",busy=false,curDay=null,days=[],roomsList=null;',
    'function $(id){return document.getElementById(id);}',
    'function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}',
    'function post(o){',
    '  o.secret=SECRET;if(room&&!o.room)o.room=room;',
    '  return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)}).then(function(r){return r.json();}).then(function(j){',
    '    if(j&&j.ok===false&&j.error==="Unauthorized"){var e=new Error("auth");e.auth=true;needPin(!!j.locked,!!SECRET);SECRET="";try{localStorage.removeItem("lb-pin");}catch(x){}pinSaved=false;throw e;}',
    '    if(j&&j.ok&&SECRET&&!pinSaved){pinSaved=true;try{localStorage.setItem("lb-pin",SECRET);}catch(x){}}',
    '    return j;',
    '  });',
    '}',
    '/* ---------- pinkod ---------- */',
    'function needPin(locked,wrong){',
    '  mode="pin";view();$("pe").textContent=locked?"För många felaktiga försök – vänta ett par minuter.":(wrong?"Fel pinkod.":"");',
    '  $("pi").value="";setTimeout(function(){$("pi").focus();},50);',
    '}',
    'function pinGo(){var v=$("pi").value.trim();if(!v)return;SECRET=v;pinSaved=false;mode="menu";view();$("msg").style.display="block";$("msg").textContent="Kontrollerar…";poll();}',
    '$("pg").onclick=pinGo;$("pi").addEventListener("keydown",function(e){if(e.key==="Enter")pinGo();});',
    '/* ---------- rum ---------- */',
    'function loadRooms(auto){',
    '  return post({action:"tmRooms"}).then(function(j){',
    '    roomsList=(j&&j.rooms)||[];',
    '    if(auto){',
    '      var act=roomsList.filter(function(r){return r.ago<90000;});',
    '      if(act.length===1){selectRoom(act[0].room);return;}',
    '      if(roomsList.length===1){selectRoom(roomsList[0].room);return;}',
    '    }',
    '    if(!roomsList.length){setSt(false,"Ingen skärm ansluten");$("msg").style.display="block";$("msg").textContent="Öppna presentationen på skärmen så dyker den upp här.";return;}',
    '    mode="rooms";renderRooms();view();',
    '  });',
    '}',
    'function renderRooms(){',
    '  var R=$("rooms");R.innerHTML="";R.appendChild(el("div","mh","Välj rum / skärm"));',
    '  roomsList.forEach(function(r){',
    '    var on=r.ago<90000,b=el("button","dy rmb"+(on?" on":""));',
    '    b.appendChild(el("div","dn",r.room));',
    '    b.appendChild(el("small","",on?"● ansluten":"offline – senast för "+Math.round(r.ago/60000)+" min sedan"));',
    '    b.onclick=function(){selectRoom(r.room);};R.appendChild(b);',
    '  });',
    '}',
    'function selectRoom(r){room=r;try{localStorage.setItem("lb-room-r",r);}catch(e){}sig="";data=null;curDay=null;mode="menu";$("msg").style.display="block";$("msg").textContent="Hämtar klockor…";view();poll();}',
    '/* ---------- dagar ---------- */',
    'function flt(l){return /hyrox/i.test(room)?l.filter(function(t){return /hyrox/i.test(t.sn);}):l;}',
    'function dayOf(sn){return (sn||"").split(" — ")[0];}',
    'function partOf(sn){return (sn||"").split(" — ").slice(1).join(" — ");}',
    'var WD=["Söndag","Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag"];',
    'function todayLbl(){var n=new Date();return WD[n.getDay()]+" "+n.getDate()+"/"+(n.getMonth()+1);}',
    'function build(list){',
    '  var L=$("list");L.innerHTML="";cards={};groups={};',
    '  list.forEach(function(t){',
    '    var g=groups[t.s];',
    '    if(!g){',
    '      g=el("div","grp");g._day=dayOf(t.sn);var h=el("div","gh");h.appendChild(el("span","",t.sn));var b=el("b","","");h.appendChild(b);',
    '      h.title="Visa denna slide på skärmen";h.onclick=function(){send({t:"goto",s:t.s});};',
    '      g.appendChild(h);g._b=b;L.appendChild(g);groups[t.s]=g;',
    '    }',
    '    var c=el("div","card"),top=el("div","top");top.appendChild(el("div","nm",t.nm||t.n));var lb=el("div","lb","");top.appendChild(lb);',
    '    var clk=el("div","clk"),sub=el("div","sub"),row=el("div","row");',
    '    var go=el("button","go","▶ Starta"),pp=el("button","pp","⏸ Paus"),rs=el("button","rs","↺ Nollställ");',
    '    go.onclick=function(){send({t:"start",i:t.i,n:t.n},t.i);};',
    '    pp.onclick=function(){send({t:"toggle",i:t.i,n:t.n},t.i);};',
    '    rs.onclick=function(){send({t:"reset",i:t.i,n:t.n},t.i);};',
    '    row.appendChild(go);row.appendChild(pp);row.appendChild(rs);',
    '    var cr=el("div","capr"),cv=el("div","cv"),bm5=el("button","","−5"),bm1=el("button","","−1"),bp1=el("button","","+1"),bp5=el("button","","+5"),brs=el("button","","↺");brs.title="Tillbaka till tiden i sliden";',
    '    [[bm5,-300],[bm1,-60],[bp1,60],[bp5,300]].forEach(function(p){p[0].onclick=function(){capSet(t,p[1]);};});',
    '    brs.onclick=function(){delete capLocal[t.i];send({t:"cap",i:t.i,n:t.n,v:-1},t.i);};',
    '    cr.appendChild(bm5);cr.appendChild(bm1);cr.appendChild(cv);cr.appendChild(bp1);cr.appendChild(bp5);cr.appendChild(brs);',
    '    c.appendChild(top);c.appendChild(clk);c.appendChild(sub);c.appendChild(cr);c.appendChild(row);g.appendChild(c);',
    '    cards[t.i]={c:c,lb:lb,clk:clk,sub:sub,go:go,pp:pp,rs:rs,cr:cr,cv:cv};',
    '  });',
    '  days=[];list.forEach(function(t){var d=dayOf(t.sn);if(days.indexOf(d)<0)days.push(d);});',
    '  if(curDay&&days.indexOf(curDay)<0)curDay=null;',
    '  buildMenu(list);view();',
    '}',
    'function buildMenu(list){',
    '  var M=$("menu");M.innerHTML="";',
    '  var h=el("div","mh");h.appendChild(el("span","","Välj dag"));',
    '  var rm=el("button","","Rum: "+room+" ⇄");rm.id="rm";rm.onclick=function(){loadRooms(false);};h.appendChild(rm);',
    '  M.appendChild(h);',
    '  days.forEach(function(d){',
    '    var b=el("button","dy"+(d===todayLbl()?" today":"")),parts=[],n=0;',
    '    list.forEach(function(t){if(dayOf(t.sn)===d){n++;var p=partOf(t.sn);if(p&&parts.indexOf(p)<0)parts.push(p);}});',
    '    b.appendChild(el("div","dn",d));b.appendChild(el("div","dp",parts.join(" · ")||(n+" klockor")));',
    '    var bd=el("div","bd","");b.appendChild(bd);b._bd=bd;b._d=d;',
    '    b.onclick=function(){curDay=d;mode="day";location.hash="d";view();window.scrollTo(0,0);};',
    '    M.appendChild(b);',
    '  });',
    '}',
    'function view(){',
    '  var inDay=mode==="day"&&!!curDay&&days.length>0;',
    '  var m=mode==="day"&&!inDay?"menu":mode;',
    '  $("pin").style.display=m==="pin"?"block":"none";',
    '  $("rooms").style.display=m==="rooms"?"block":"none";',
    '  $("menu").style.display=(m==="menu"&&days.length>0)?"block":"none";',
    '  $("list").style.display=inDay?"block":"none";',
    '  $("back").style.display=inDay?"block":"none";',
    '  $("ttl").textContent=inDay?curDay:"Klockor";',
    '  if(m==="pin"||m==="rooms")$("msg").style.display="none";',
    '  for(var s in groups){groups[s].style.display=(inDay&&groups[s]._day===curDay)?"":"none";}',
    '}',
    'function menuBadges(){',
    '  if(!data)return;',
    '  [].forEach.call(document.querySelectorAll(".dy"),function(b){',
    '    if(!b._bd)return;',
    '    var run=0,onscr=false;',
    '    data.list.forEach(function(t){if(dayOf(t.sn)===b._d){if(t.st==="run"||t.st==="pause")run++;if(t.s===data.cur)onscr=true;}});',
    '    b._bd.className="bd"+(run?"":" sc");',
    '    b._bd.innerHTML=(run?"▶ "+run+" igång":"")+(run&&onscr?"<br>":"")+(onscr?"● på skärmen":"");',
    '  });',
    '}',
    '$("back").onclick=function(){if(location.hash==="#d")history.back();else{mode="menu";curDay=null;view();}};',
    'window.addEventListener("hashchange",function(){if(location.hash!=="#d"&&mode==="day"){mode="menu";curDay=null;view();}});',
    'if("serviceWorker" in navigator){try{navigator.serviceWorker.register("sw.js",{scope:"/remote.html"}).catch(function(){});}catch(e){}}',
    '/* ---------- klockor ---------- */',
    'function paint(){',
    '  if(!data)return;var dt=(Date.now()-recv)/1000+(data.age||0);',
    '  data.list.forEach(function(t){',
    '    var k=cards[t.i];if(!k)return;',
    '    var idle=t.st==="idle",run=t.st==="run";',
    '    k.c.className="card"+(run?(t.c==="prep"?" prep":" run"):"");',
    '    k.lb.textContent=idle?"":t.lb;',
    '    var v=t.v;',
    '    if(!idle&&v!=null){if(run)v=t.d==="down"?Math.max(0,t.v-dt):t.v+dt;}',
    '    if(idle){k.clk.className="clk small";k.clk.textContent=t.lb||"—";k.sub.textContent="";}',
    '    else{',
    '      var txt=t.t==="KLAR"?"KLAR":(t.c==="prep"?String(Math.ceil(v-1e-9)):fmt(v));',
    '      k.clk.className="clk"+(t.c?" "+t.c:"")+(t.st==="pause"?" pause":"");k.clk.textContent=txt;k.sub.textContent=t.l||(t.st==="pause"?"PAUSAD":"");',
    '    }',
    '    k.go.style.display=idle?"":"none";',
    '    k.pp.style.display=(t.st==="run"||t.st==="pause")?"":"none";',
    '    k.pp.textContent=t.st==="pause"?"▶ Fortsätt":"⏸ Paus";',
    '    k.rs.style.display=idle?"none":"";',
    '    k.cr.style.display=(idle&&t.ce)?"flex":"none";',
    '    if(idle&&t.ce){var L=capLocal[t.i],cv=(L&&Date.now()<L.u)?L.v:(t.cv||0);k.cv.className="cv"+(cv!==(t.c0||0)?" ch":"");k.cv.innerHTML=(t.cm==="fortime"?"TIME CAP":t.cm==="amrap"?"AMRAP":"TID")+"<small>"+(cv?fmt(cv):"INGEN")+(cv!==(t.c0||0)?" · ändrad":"")+"</small>";}',
    '  });',
    '  for(var s in groups){groups[s]._b.textContent=(+s===data.cur)?"● På skärmen":"";}',
    '  menuBadges();',
    '}',
    'var capLocal={};',
    'function capSet(t,d){var L=capLocal[t.i],cur=(L&&Date.now()<L.u)?L.v:(t.cv||0),n=cur+d;if(n<=0)n=t.cm==="fortime"?0:60;n=Math.min(7200,n);capLocal[t.i]={v:n,u:Date.now()+5000};send({t:"cap",i:t.i,n:t.n,v:n},t.i);paint();}',
    'function send(c,i){',
    '  if(i!=null&&cards[i]){cards[i].c.style.opacity=".6";setTimeout(function(){cards[i].c.style.opacity="";},1800);}',
    '  if(navigator.vibrate)navigator.vibrate(15);',
    '  post({action:"tmCmd",c:c}).then(function(){setTimeout(poll,900);setTimeout(poll,2200);}).catch(function(){});',
    '}',
    'function setSt(on,t){var s=$("st");s.className=on?"on":"off";s.lastChild.textContent=t;}',
    'function poll(){',
    '  if(busy||mode==="pin"||mode==="rooms")return;',
    '  if(!room){busy=true;loadRooms(true).then(function(){busy=false;}).catch(function(e){busy=false;if(!e.auth)setSt(false,"Ingen kontakt");});return;}',
    '  busy=true;',
    '  post({action:"tmGet"}).then(function(j){',
    '    busy=false;',
    '    if(!j||!j.ok||!j.state){setSt(false,"Rum "+room+": ingen skärm");$("msg").style.display="block";$("msg").textContent="Ingen skärm ansluten i rummet "+room+". Byt rum eller öppna presentationen på skärmen.";if(!days.length){var R=$("menu");R.style.display="block";R.innerHTML="";var rm=el("button","","Byt rum ⇄");rm.id="rm";rm.onclick=function(){loadRooms(false);};R.appendChild(rm);}return;}',
    '    var age=(j.now-j.t)/1000;',
    '    if(age>30){setSt(false,"Skärmen offline");}else setSt(true,room);',
    '    var st=j.state;var fl=flt(st.list);data={list:fl,cur:st.cur,age:Math.max(0,age)};recv=Date.now();',
    '    var ns=room+"|"+fl.map(function(t){return t.i+t.sn+t.n;}).join("|");',
    '    if(ns!==sig){sig=ns;build(fl);}',
    '    if(!fl.length){$("msg").style.display="block";$("msg").textContent="Inga Hyroxpass hittades i veckan.";}else $("msg").style.display="none";',
    '    paint();',
    '  }).catch(function(e){busy=false;if(!e.auth)setSt(false,"Ingen kontakt");});',
    '}',
    'view();',
    'setInterval(paint,200);setInterval(poll,1500);if(!SECRET)needPin(false,false);else poll();',
    '</script></body></html>',
  ].join('\n').split('__API__').join(JSON.stringify(apiUrl));
}

function buildLiveShellHtml_(apiUrl, test) {
  return '<!doctype html><html lang="sv"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Lerumsboxen — Veckopresentation</title>' +
    '<link rel="icon" type="image/svg+xml" href="' + FAVICON_HREF_ + '">' +
    '<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&display=swap" rel="stylesheet">' +
    '<style>' + CSS_() +
    '#lv-note{font-size:.8rem;letter-spacing:.06em;color:rgba(255,255,255,.45);white-space:nowrap}' +
    '#lv-warn{position:fixed;left:10px;bottom:6px;z-index:10001;font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#ffb347;pointer-events:none}' +
    'body:not(.lv-ok) .nav{display:none}' +
    '#lv-test{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:10002;background:#FF9900;color:#000;font-weight:700;letter-spacing:.12em;font-size:.8rem;padding:2px 12px;border-radius:4px;pointer-events:none}' +
    '#lv-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;font-size:2vw;color:rgba(255,255,255,.7);text-align:center}' +
    '</style></head><body>' +
    '<div class="stage"><div class="slide-wrap"><div id="lv-msg">Hämtar veckans pass…</div></div></div>' +
    '<div id="lv-warn"></div>' + (test ? '<div id="lv-test">TESTSIDA – helskärm vid start, styrs ej av appen</div>' : '') +
    '<div class="nav">' +
    '<button id="prev" onclick="go(-1)">&#8592;</button>' +
    '<div class="dots" id="dots"></div>' +
    '<button id="next" onclick="go(1)">&#8594;</button>' +
    '<button class="fs-btn" onclick="toggleFs()" title="Helskärm (F)">&#x26F6;</button>' +
    '<button onclick="lvRefresh()" title="Hämta på nytt från kalkylbladet">&#8635;</button>' +
    '<button id="edit-btn" onclick="toggleEdit()">Redigera</button>' +
    '<select id="week-sel" title="Välj vecka" onchange="if(this.value)location.href=this.value" style="display:none"></select>' +
    '<button id="lv-room" onclick="lvRoom()" title="Rumsnamn för fjärrkontrollen (olika skärmar/lokaler)">Rum</button>' +
    '<button onclick="lvLock()" title="Lås – glöm pinkoden på den här enheten">&#128274;</button>' +
    '<span id="lv-note"></span>' +
    '</div>' +
    toolbarHtml_() +
    '<script>' + LIVE_JS_(apiUrl, test) + '<\/script></body></html>';
}

function LIVE_JS_(apiUrl, test) {
  return [
    'window.LV_TEST=' + (test ? 'true' : 'false') + ';window.TM_FULL=true;',
    'var API=' + JSON.stringify(apiUrl) + ',SECRET=(function(){try{return localStorage.getItem("lb-pin")||"";}catch(e){return "";}})(),LOGO=' + JSON.stringify(LOGO_IMG) + ',DECK_JS=' + JSON.stringify(JS_()).replace(/<\//g, '<\\/') + ';',
    'function lvLock(){try{localStorage.removeItem("lb-pin");}catch(e){}location.reload();}',
    'function lvRoom(){var c="";try{c=localStorage.getItem("lb-room")||"";}catch(e){}var n=prompt("Rumsnamn för den här skärmen (t.ex. Gruppass eller Hyrox):",c||"Standard");if(n===null)return;n=n.trim().slice(0,24);if(!n)return;try{localStorage.setItem("lb-room",n);}catch(e){}var u=new URL(location.href);u.searchParams.delete("rum");location.href=u.toString();}',
    'function lvRefresh(){try{sessionStorage.setItem("lbwt-resume",String(window.cur));}catch(e){}location.reload();}',
    '(function(){',
    'function p2(n){return n<10?"0"+n:""+n;}',
    'function isoOf(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());}',
    'function mondayOf(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var w=x.getDay();x.setDate(x.getDate()+(w===0?-6:1-w));return x;}',
    'function isoWeek(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);var y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7);}',
    'var qs=new URLSearchParams(location.search),thisMon=mondayOf(new Date());',
    'var weekIso=/^\\d{4}-\\d{2}-\\d{2}$/.test(qs.get("w")||"")?qs.get("w"):isoOf(thisMon);',
    'var CK="lbwt-live-"+weekIso;',
    'function note(t,warn){var n=document.getElementById("lv-note"),w=document.getElementById("lv-warn");if(n){n.textContent=t;n.style.color=warn?"#ffb347":"";}if(w)w.textContent=warn?t:"";}',
    'function hhmm(t){var d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes());}',
    'function readCache(){try{return JSON.parse(localStorage.getItem(CK)||"null");}catch(e){return null;}}',
    'function writeCache(d){try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),data:d}));}catch(e){}}',
    'function isEmptyWeek(d){return d.slides.length===1&&d.slides[0].indexOf(\'data-label="Inga pass"\')>-1;}',
    'var syncT=null;',
    'window.lbSync=function(ed,now){',
    '  if(window.LV_TEST)return Promise.resolve();',
    '  clearTimeout(syncT);',
    '  function send(){',
    '    return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({secret:SECRET,action:"saveEdits",isoMonday:weekIso,edits:ed})})',
    '      .then(function(r){return r.json();})',
    '      .then(function(j){if(j&&j.ok)note("Sparat "+hhmm(Date.now()),false);else throw new Error("x");})',
    '      .catch(function(){note("Kunde inte spara centralt – sparat lokalt",true);});',
    '  }',
    '  if(now)return send();',
    '  syncT=setTimeout(send,1200);return Promise.resolve();',
    '};',
    'function fetchWeek(){',
    '  var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort();},10000);',
    '  return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({secret:SECRET,action:"getWeek",isoMonday:weekIso}),signal:ctl?ctl.signal:undefined})',
    '    .then(function(r){clearTimeout(tm);return r.json();})',
    '    .then(function(d){if(d&&d.error==="Unauthorized")throw lvAuthErr(d);if(!d||!d.ok||!d.slides)throw new Error(d&&d.error||"Fel");return d;});',
    '}',
    'function todayIdx(){',
    '  var n=new Date(),pre=["Söndag","Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag"][n.getDay()]+" "+n.getDate()+"/"+(n.getMonth()+1);',
    '  for(var i=0;i<slides.length;i++){if((slides[i].getAttribute("data-label")||"").indexOf(pre)===0)return i;}',
    '  return 0;',
    '}',
    'var ROOM=(function(){var r=qs.get("rum");try{if(r){localStorage.setItem("lb-room",r);}else{r=localStorage.getItem("lb-room")||"";}}catch(e){}return (r||"Standard").slice(0,24);})();',
    '(function(){var b=document.getElementById("lv-room");if(b)b.textContent="Rum: "+ROOM;})();',
    'var rmSeq=0,rmSig="",rmLast=0,rmBusy=false,rmOn=false;',
    'function tmName(u,sl){var h=u.querySelector(".box-hd,.sec"),b=sl.querySelector(".badge");var t=(h&&h.textContent.trim())||(b&&b.textContent.trim())||"";if(!t){var sp=u.querySelector(".spec-hd");t=sp?sp.textContent.trim():"Del";}return t.slice(0,40);}',
    'function rmSnap(){',
    '  return tmUnits().map(function(u,i){',
    '    var s=u._tm||{},v=s.v,sl=u.closest(".slide"),p=u._tp||{};',
    '    var st=!s.started?"idle":s.done?"done":s.run?"run":"pause";',
    '    var o={i:i,s:[].indexOf.call(slides,sl),sn:sl.getAttribute("data-label")||"",n:boxLabel(u)||"Del",nm:tmName(u,sl),lb:p.label||"",st:st};',
    '    if(v&&st!=="idle"){var dt=st==="run"?(performance.now()-v.a)/1000:0;o.v=+(v.d==="down"?Math.max(0,v.v-dt):v.v+dt).toFixed(2);o.d=v.d;o.t=v.t;o.l=v.l;o.c=v.c;}',
    '    if(st==="idle"&&p.ce){o.ce=1;o.cv=p.cv||0;o.c0=p.cv0||0;o.cm=p.mode;}',
    '    return o;',
    '  });',
    '}',
    'function rmExec(c){',
    '  var u=tmUnits()[c.i];',
    '  if(c.t==="goto"){if(!isNaN(+c.s)&&+c.s>=0&&+c.s<slides.length)set(+c.s);return;}',
    '  if(!u||(c.n&&c.n!==(boxLabel(u)||"Del")))return;',
    '  var s=u._tm;',
    '  if(c.t==="start"){if(!(s&&s.started))tmStart(u);}',
    '  else if(c.t==="toggle"){if(s&&s.started&&!s.done)tmToggle(u);}',
    '  else if(c.t==="reset"){tmReset(u);}',
    '  else if(c.t==="cap"){if(s&&s.started)return;var cv=parseInt(c.v,10);if(isNaN(cv))return;tmPut(u,"tc",tmUi(u),cv<0?null:Math.min(7200,cv));tmRefresh();}',
    '}',
    'function rmSync(force){',
    '  if(rmBusy||!window.tmUnits)return;rmBusy=true;',
    '  var snap=rmSnap(),sig=snap.map(function(x){return x.i+x.st+x.lb+(x.l||"")+(x.c||"")+(x.cv||"");}).join("|"),any=snap.some(function(x){return x.st==="run";});',
    '  var body={secret:SECRET,action:"tmSync",room:ROOM,iso:weekIso,since:rmSeq};',
    '  if(force||sig!==rmSig||any||Date.now()-rmLast>10000){body.state={cur:window.cur,list:snap};rmSig=sig;rmLast=Date.now();}',
    '  fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)})',
    '    .then(function(r){return r.json();})',
    '    .then(function(j){',
    '      rmBusy=false;if(!j||!j.ok)return;',
    '      rmSeq=j.now;',
    '      if(j.cmds&&j.cmds.length){j.cmds.forEach(function(c){try{rmExec(c);}catch(e){}});setTimeout(function(){rmSync(true);},60);}',
    '    }).catch(function(){rmBusy=false;});',
    '}',
    'function rmStart(){if(rmOn||window.LV_TEST)return;rmOn=true;setInterval(rmSync,1500);setTimeout(function(){rmSync(true);},800);}',
    'function mount(data){',
    '  var wrap=document.querySelector(".slide-wrap");',
    '  wrap.innerHTML=data.slides.join("");',
    '  wrap.querySelectorAll(".logo").forEach(function(l){l.innerHTML=LOGO;});',
    '  window.WKEY="lbwt-"+data.label;window.WEEKS_LIST=[];',
    '  if(data.edits&&typeof data.edits==="object"){try{localStorage.setItem(window.WKEY,JSON.stringify(data.edits));}catch(e){}}',
    '  document.title=data.label+" — Lerumsboxen";',
    '  var s=document.createElement("script");s.text=DECK_JS;document.body.appendChild(s);',
    '  var resume=null;try{resume=sessionStorage.getItem("lbwt-resume");sessionStorage.removeItem("lbwt-resume");}catch(e){}',
    '  var idx=(resume!==null&&!isNaN(+resume))?+resume:todayIdx();',
    '  if(idx>0&&idx<slides.length)set(idx);',
    '  rmStart();',
    '}',
    'function fillWeeks(){',
    '  var sel=document.getElementById("week-sel");if(!sel)return;var used={};',
    '  for(var i=0;i<=3;i++){',
    '    var m=new Date(thisMon.getFullYear(),thisMon.getMonth(),thisMon.getDate()+i*7),e=new Date(m.getFullYear(),m.getMonth(),m.getDate()+6);',
    '    used["V. "+isoWeek(m)]=1;',
    '    var o=document.createElement("option");o.value="?w="+isoOf(m);',
    '    o.textContent="V."+isoWeek(m)+"  "+m.getDate()+"/"+(m.getMonth()+1)+" – "+e.getDate()+"/"+(e.getMonth()+1)+(i===0?"  (denna vecka)":i===1?"  (nästa)":"");',
    '    if(isoOf(m)===weekIso)o.selected=true;sel.appendChild(o);',
    '  }',
    '  sel.style.display="";',
    '  fetch("weeks.json").then(function(r){return r.json();}).then(function(ws){',
    '    ws.forEach(function(w){if(used[w])return;var o=document.createElement("option");',
    '      o.value=w.replace(/[^a-z0-9]/gi,"-").replace(/-+/g,"-").replace(/^-|-$/g,"").toLowerCase()+".html";',
    '      o.textContent=w+" (arkiv)";sel.appendChild(o);});',
    '  }).catch(function(){});',
    '}',
    'function lvAuthErr(d){var e=new Error("auth");e.auth=true;e.locked=!!(d&&d.locked);return e;}',
    'function showPin(msg){',
    '  var m=document.getElementById("lv-msg");',
    '  m.innerHTML=\'<div style="font-size:1.4rem;font-weight:700;letter-spacing:.14em">LERUMSBOXEN</div>\'+',
    '    \'<div style="font-size:1rem;color:rgba(255,255,255,.6);letter-spacing:.08em">ANGE PINKOD</div>\'+',
    '    \'<input id="lv-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" style="font:inherit;font-size:1.6rem;text-align:center;letter-spacing:.4em;width:9em;padding:.3em;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.5);color:#fff">\'+',
    '    \'<button id="lv-go" style="font:inherit;font-size:1.1rem;padding:.5em 1.6em;border-radius:8px;border:0;background:#c1272d;color:#fff;cursor:pointer;letter-spacing:.08em">LÅS UPP</button>\'+',
    '    \'<div id="lv-pe" style="color:#ffb347;font-size:1rem;min-height:1.4em"></div>\';',
    '  document.getElementById("lv-pe").textContent=msg||"";',
    '  var inp=document.getElementById("lv-pin");',
    '  function go(){var v=inp.value.trim();if(!v)return;SECRET=v;m.innerHTML="Kontrollerar…";boot();}',
    '  document.getElementById("lv-go").onclick=go;',
    '  inp.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Enter")go();});',
    '  setTimeout(function(){inp.focus();},50);',
    '}',
    'function boot(){',
    '  var cached=readCache();',
    '  fetchWeek().then(function(d){',
    '    document.body.classList.add("lv-ok");',
    '    try{localStorage.setItem("lb-pin",SECRET);}catch(e){}',
    '    if(isEmptyWeek(d)&&cached&&!isEmptyWeek(cached.data)){mount(cached.data);note("Tomt i kalkylbladet – visar kopia från "+hhmm(cached.t),true);fillWeeks();return;}',
    '    writeCache(d);',
    '    var localEd=null;try{localEd=JSON.parse(localStorage.getItem("lbwt-"+d.label)||"null");}catch(e){}',
    '    var migrate=(d.edits===null||d.edits===undefined)&&localEd&&Object.keys(localEd).length;',
    '    mount(d);note("Uppdaterad "+hhmm(Date.now()),false);fillWeeks();',
    '    if(migrate)window.lbSync(localEd);',
    '  }).catch(function(err){',
    '    if(err&&err.auth){',
    '      var had=!!SECRET;SECRET="";try{localStorage.removeItem("lb-pin");}catch(e){}',
    '      showPin(err.locked?"För många felaktiga försök – vänta ett par minuter.":(had?"Fel pinkod.":""));return;',
    '    }',
    '    if(cached&&SECRET){document.body.classList.add("lv-ok");mount(cached.data);note("Offline – kopia från "+hhmm(cached.t),true);fillWeeks();}',
    '    else document.getElementById("lv-msg").innerHTML=\'Kunde inte hämta veckans pass.<br><button onclick="location.reload()">Försök igen</button>\';',
    '  });',
    '}',
    'if(!SECRET)showPin("");else boot();',
    '})();'
  ].join('\n');
}

// ----------------------------------------------------------------------------
// FJÄRRSTYRNING AV KLOCKOR (remote.html på mobilen <-> skärmen)
// Skärmen skickar klockornas status och hämtar kommandon; mobilen skickar kommandon.
// Allt går via script-cachen (kortlivad), ingenting sparas i kalkylbladet.
// ----------------------------------------------------------------------------
function cleanRoom_(r) {
  r = String(r == null ? '' : r).replace(/[^A-Za-z0-9ÅÄÖåäö _\-]/g, '').replace(/^\s+|\s+$/g, '').slice(0, 24);
  return r || 'Standard';
}

function tmSync_(b) {
  var room = cleanRoom_(b.room);
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var c = CacheService.getScriptCache(), now = Date.now();
    if (b.state) {
      var st = JSON.stringify({iso: b.iso || '', t: now, state: b.state});
      if (st.length < 95000) c.put('tm-state:' + room, st, 21600);
      var rs = {};
      try { rs = JSON.parse(c.get('tm-rooms') || '{}'); } catch (e) { rs = {}; }
      rs[room] = now;
      c.put('tm-rooms', JSON.stringify(rs), 21600);
    }
    var since = +b.since || 0, out = [];
    if (since > 0) {
      var list = JSON.parse(c.get('tm-cmds:' + room) || '[]');
      list.forEach(function(x) { if (x.q > since) out.push(x.c); });
    }
    return {ok: true, cmds: out, now: now};
  } finally { lock.releaseLock(); }
}

function tmCmd_(b) {
  var room = cleanRoom_(b.room);
  var raw = b.c || {};
  var t = String(raw.t || '');
  if (['start', 'toggle', 'reset', 'goto', 'cap'].indexOf(t) < 0) return {ok: false, error: 'Ogiltigt kommando'};
  var cmd = {t: t, i: parseInt(raw.i, 10), s: parseInt(raw.s, 10), n: String(raw.n || '').slice(0, 80), v: parseInt(raw.v, 10) || 0};
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var c = CacheService.getScriptCache(), now = Date.now();
    var list = JSON.parse(c.get('tm-cmds:' + room) || '[]').filter(function(x) { return x.q > now - 30000; });
    list.push({q: now, c: cmd});
    c.put('tm-cmds:' + room, JSON.stringify(list.slice(-30)), 120);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

function tmGet_(b) {
  var room = cleanRoom_(b && b.room);
  var raw = CacheService.getScriptCache().get('tm-state:' + room);
  if (!raw) return {ok: true, room: room, state: null, now: Date.now()};
  var o = JSON.parse(raw);
  return {ok: true, room: room, state: o.state, t: o.t, iso: o.iso, now: Date.now()};
}

function tmRooms_() {
  var rs = {};
  try { rs = JSON.parse(CacheService.getScriptCache().get('tm-rooms') || '{}'); } catch (e) {}
  var now = Date.now();
  return {ok: true, now: now, rooms: Object.keys(rs).map(function(k) { return {room: k, ago: now - rs[k]}; }).sort(function(x, y) { return x.ago - y.ago; })};
}

var EDITS_SHEET = 'Slide-edits';

function editsSheet_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(EDITS_SHEET);
  if (!sh) {
    sh = ss.insertSheet(EDITS_SHEET);
    sh.getRange('A:A').setNumberFormat('@');
    sh.getRange(1, 1, 1, 3).setValues([['Vecka (måndag)', 'Redigeringar (JSON)', 'Uppdaterad']]);
  }
  return sh;
}

function readEdits_(iso) {
  var v = editsSheet_().getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]) === iso) {
      try { var o = JSON.parse(v[i][1] || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
    }
  }
  return null;
}

function saveEdits_(iso, edits) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return {ok: false, error: 'Ogiltigt datum'};
  if (!edits || typeof edits !== 'object') return {ok: false, error: 'Ogiltiga redigeringar'};
  var json = JSON.stringify(edits);
  if (json.length > 49000) return {ok: false, error: 'För stor (' + json.length + ' tecken)'};
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = editsSheet_();
    var v = sh.getDataRange().getValues();
    var row = 0;
    for (var i = 1; i < v.length; i++) { if (String(v[i][0]) === iso) { row = i + 1; break; } }
    if (!row) { row = v.length + 1; sh.getRange(row, 1).setNumberFormat('@'); }
    sh.getRange(row, 1, 1, 3).setValues([[iso, json, new Date()]]);
  } finally { lock.releaseLock(); }
  return {ok: true};
}

// ============================================================================
// FRYSNING: söndag kväll sparas veckan som den blev (inkl. delade redigeringar)
// som fast arkivfil v-NN.html på GitHub. Kör setupFreezeTrigger() en gång.
// ============================================================================
function freezeFinishedWeek(isoOverride) {
  var tz = Session.getScriptTimeZone();
  var iso = (typeof isoOverride === 'string') ? isoOverride : null;
  if (!iso) {
    var d = new Date(), wd = d.getDay();
    var mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (wd === 0 ? -6 : 1 - wd));
    iso = Utilities.formatDate(mon, tz, 'yyyy-MM-dd');
  }
  var monday = new Date(iso + 'T00:00:00');
  var label = 'V. ' + isoWeekNumber_(monday);
  var edits = null;
  try { edits = readEdits_(iso); } catch (e) {}
  var weeksList = getWeeksList_(label);
  var html = buildHtml_(getWeekData_(iso), label, weeksList, edits);
  pushToGitHub_(html, label, weeksList);
  Logger.log('Frös: ' + label + ' (' + iso + ')' + (edits ? ' med delade redigeringar' : ''));
}

function setupFreezeTrigger() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'freezeFinishedWeek') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('freezeFinishedWeek').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(21).create();
  Logger.log('Frystrigger skapad: söndagar kl. 21.');
}

function pushSingleFile_(path, content, msg) {
  var pat = PropertiesService.getScriptProperties().getProperty('GITHUB_PAT');
  if (!pat) throw new Error('GITHUB_PAT saknas i skriptegenskaper');
  var url = 'https://api.github.com/repos/Lerumsboxen/lerumsboxen-weekly-slides/contents/' + path;
  var headers = { Authorization: 'Bearer ' + pat, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
  var sha = '';
  try {
    var r = UrlFetchApp.fetch(url, { method: 'get', headers: headers, muteHttpExceptions: true });
    if (r.getResponseCode() === 200) sha = JSON.parse(r.getContentText()).sha;
  } catch (e) {}
  var body = { message: msg, content: Utilities.base64Encode(content, Utilities.Charset.UTF_8) };
  if (sha) body.sha = sha;
  var p = UrlFetchApp.fetch(url, { method: 'put', headers: headers, payload: JSON.stringify(body), muteHttpExceptions: true });
  Logger.log(path + ': ' + p.getResponseCode());
  if (p.getResponseCode() >= 300) throw new Error('GitHub svarade ' + p.getResponseCode() + ': ' + p.getContentText().substring(0, 150));
}

// ============================================================================
// MENY I KALKYLBLADET ("Html-Slides"). Kör setupSheetMenu() en gång.
// ============================================================================
function onSheetOpen() {
  SpreadsheetApp.getUi().createMenu('Html-Slides')
    .addItem('Publicera live-skalet', 'menuPublishLiveShell')
    .addItem('Frys denna veckas arkiv nu', 'menuFreezeWeek')
    .addSeparator()
    .addItem('Öppna presentationen', 'menuOpenSlides')
    .addToUi();
}

function setupSheetMenu() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'onSheetOpen') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onSheetOpen').forSpreadsheet(SPREADSHEET_ID).onOpen().create();
  Logger.log('Meny-trigger skapad. Ladda om kalkylbladet så syns menyn Html-Slides.');
}

function menuPublishLiveShell() {
  var ui = SpreadsheetApp.getUi();
  try {
    publishLiveShell();
    ui.alert('Klart', 'Live-skalet är publicerat. Det kan ta cirka en minut innan GitHub Pages har uppdaterat sidan. Ladda sedan om presentationen med Ctrl+F5.', ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Det gick inte att publicera', String(e.message || e), ui.ButtonSet.OK);
  }
}

function menuFreezeWeek() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.alert('Frys denna veckas arkiv', 'Sparar veckan som den ser ut nu som en fast arkivfil (inklusive delade redigeringar). Det görs annars automatiskt söndag kväll. Fortsätta?', ui.ButtonSet.YES_NO);
  if (r !== ui.Button.YES) return;
  try {
    freezeFinishedWeek();
    ui.alert('Klart', 'Veckan är sparad som arkiv.', ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Det gick inte att frysa veckan', String(e.message || e), ui.ButtonSet.OK);
  }
}

function menuOpenSlides() {
  var html = HtmlService.createHtmlOutput('<p style="font-family:sans-serif"><a href="https://slides.lerumsboxen.com" target="_blank">Öppna slides.lerumsboxen.com</a></p>').setWidth(300).setHeight(70);
  SpreadsheetApp.getUi().showModalDialog(html, 'Presentationen');
}

// Kör efter ändringar i CSS/JS för presentationen: bygger om och pushar live-skalet (index.html)
function publishLiveShell() {
  var api = LIVE_API_URL || ScriptApp.getService().getUrl();
  if (!/\/exec$/.test(api)) throw new Error('Webbapp-URL:en slutar inte på /exec (' + api.replace(/\/s\/[^\/]+\//, '/s/…/') + '). Det är testlänken som bara fungerar för dig. Klistra in distributionens /exec-URL i LIVE_API_URL överst i skriptet.');
  pushSingleFile_('index.html', buildLiveShellHtml_(api), 'Uppdatera live-skal');
  pushSingleFile_('remote.html', buildRemoteHtml_(api), 'Uppdatera fjärrkontroll');
  pushSingleFile_('test.html', buildLiveShellHtml_(api, true), 'Uppdatera testsida (helskärmsklocka)');
}

function buildMainSlideHtml_(day) {
  var dayStr  = dayLabel_(day.date);
  var hasWarm = day.warmup && day.warmup.length > 0;
  var hasStr  = day.strength.length > 0;
  var hasWod  = day.workout.length > 0;

  var parts = [];
  if (hasWarm) parts.push('Warm-Up');
  if (hasStr)  parts.push('Strength');
  if (hasWod)  parts.push('WOD');
  var label = dayStr + (parts.length > 0 ? ' — ' + parts.join(' & ') : '');
  var inner = '<div class="day">' + esc_(dayStr) + '</div>';

  var colCount = (hasWarm ? 1 : 0) + (hasStr ? 1 : 0) + (hasWod ? 1 : 0);
  if (hasWarm && hasStr && hasWod) {
    // Google Slides-layout: Warm-Up uppe vänster, Strength nere vänster, WOD hela höger
    inner += '<div class="main3">' +
      '<div class="left-col">' +
        boxHtml_('Warm-Up', C.mainAcc, day.warmup) +
        '<div class="drag-sep" title="Dra för att justera storlek"></div>' +
        boxHtml_('Strength', C.mainAcc, day.strength) +
      '</div>' +
      boxHtml_('WOD', C.mainAcc, day.workout, true) +
    '</div>';
  } else if (colCount >= 2) {
    inner += '<div class="cols">';
    if (hasWarm) inner += boxHtml_('Warm-Up', C.mainAcc, day.warmup);
    if (hasStr)  inner += boxHtml_('Strength', C.mainAcc, day.strength);
    if (hasWod)  inner += boxHtml_('WOD', C.mainAcc, day.workout, true);
    inner += '</div>';
  } else if (colCount === 1) {
    var lines = hasWarm ? day.warmup : (hasStr ? day.strength : day.workout);
    var title = hasWarm ? 'Warm-Up' : (hasStr ? 'Strength' : 'WOD');
    var isWod = !hasWarm && !hasStr;
    if (isWod) {
      var split = splitLines_(lines);
      var hHtml = split.header.length > 0 ? '<div class="sec ed" style="color:' + C.mainAcc + '">' + esc_(split.header[0].text) + '</div>' : '';
      var bHtml = split.body.length > 0 ? '<div class="txt ed">' + linesToHtml_(split.body) + '</div>' : '';
      inner += '<div class="full">' + hHtml + bHtml + '</div>';
    } else {
      inner += '<div class="full"><div class="sec ed" style="color:' + C.mainAcc + '">' + title + '</div><div class="txt ed">' + linesToHtml_(lines) + '</div></div>';
    }
  }
  inner += '<div class="logo">' + LOGO_IMG + '</div>';
  return slideHtml_(C.mainBg, C.mainAcc, label, inner);
}

function buildSpecSlideHtml_(day, lines, secLabel, badgeText, bg, acc) {
  return specSlideHtml_(day, lines, badgeText, bg, acc);
}

function specSlideHtml_(day, lines, badgeText, bg, acc) {
  var dayStr = dayLabel_(day.date);
  var label  = dayStr + ' — ' + badgeText;
  var split  = splitLines_(lines);
  var hHtml  = split.header.map(function(l){
    return '<div class="spec-hd ed" style="color:' + acc + '">' + esc_(l.text) + '</div>';
  }).join('');
  var bHtml  = split.body.length > 0 ? '<div class="spec-body ed">' + linesToHtml_(split.body) + '</div>' : '';
  var inner  = '<div class="day">' + esc_(dayStr) + '</div>' +
    '<div class="full-c">' + hHtml + bHtml + '</div>' +
    '<div class="badge" style="color:' + acc + '">' + esc_(badgeText) + '</div>' +
    '<div class="logo">' + LOGO_IMG + '</div>';
  return '<div class="slide" data-label="' + esc_(label) + '" style="background:' + bg + '">' +
    '<div class="slide-body">' + inner + '</div></div>';
}

function buildOlySlideHtml_(day) {
  var dayStr = dayLabel_(day.date);
  var label  = dayStr + ' — OLY';

  // Dela vid sektionsgränsen närmast 60 % av raderna (ger ~A-C vänster, D-E höger)
  var lines = day.oly;
  var boldPositions = [];
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].bold) boldPositions.push(i);
  }
  var splitIdx = -1;
  if (boldPositions.length >= 2) {
    var target = Math.round(lines.length * 0.6);
    var best = Infinity;
    for (var b = 1; b < boldPositions.length; b++) {
      var dist = Math.abs(boldPositions[b] - target);
      if (dist < best) { best = dist; splitIdx = boldPositions[b]; }
    }
  }

  var bodyHtml;
  if (splitIdx > 0) {
    var left  = lines.slice(0, splitIdx);
    var right = lines.slice(splitIdx);
    bodyHtml = '<div class="oly-cols">' +
      '<div class="oly-col ed spec-body">' + linesToHtml_(left)  + '</div>' +
      '<div class="oly-sep" style="background:' + C.olyAcc + '"></div>' +
      '<div class="oly-col ed spec-body">' + linesToHtml_(right) + '</div>' +
      '</div>';
  } else {
    bodyHtml = '<div class="spec-body ed">' + linesToHtml_(lines) + '</div>';
  }

  var inner = '<div class="day">' + esc_(dayStr) + '</div>' +
    '<div class="full-c">' + bodyHtml + '</div>' +
    '<div class="badge" style="color:' + C.olyAcc + '">OLY</div>' +
    '<div class="logo">' + LOGO_IMG + '</div>';
  return '<div class="slide" data-label="' + esc_(label) + '" style="background:' + C.olyBg + '">' +
    '<div class="slide-body">' + inner + '</div></div>';
}

function slideHtml_(bg, acc, label, inner) {
  return '<div class="slide" data-label="' + esc_(label) + '" style="background:' + bg + '">' +
    '<div class="slide-body">' + inner + '</div></div>';
}

function boxHtml_(title, acc, lines, doSplit) {
  var inner = '<div class="sec ed" style="color:' + acc + '">' + title + '</div>';
  if (doSplit) {
    var split = splitLines_(lines);
    var content = '';
    if (split.header.length > 0) content += '<div class="box-hd ed">' + esc_(split.header[0].text) + '</div>';
    if (split.body.length > 0)   content += '<div class="txt ed">' + linesToHtml_(split.body) + '</div>';
    if (content) inner += '<div class="box-content">' + content + '</div>';
  } else {
    inner += '<div class="txt ed">' + linesToHtml_(lines) + '</div>';
  }
  return '<div class="box">' + inner + '</div>';
}

function emptySlide_() {
  return slideHtml_(C.mainBg, C.mainAcc, 'Inga pass', '<div class="day">Inga pass denna veckan</div>');
}

function buildClubSlide_(day) {
  var lines  = day.club;
  var dayStr = dayLabel_(day.date);
  var label  = dayStr + ' — Club Series Simulation';
  var split  = splitLines_(lines);
  var hHtml  = split.header.length > 0
    ? '<div class="spec-hd ed" style="color:' + C.clubAcc + '">' + esc_(split.header[0].text) + '</div>'
    : '';

  var sections = [], cur = [];
  split.body.forEach(function(l) {
    if (l.bold && cur.length > 0) { sections.push(cur); cur = []; }
    cur.push(l);
  });
  if (cur.length > 0) sections.push(cur);

  var bodyHtml;
  if (sections.length <= 1) {
    var bodyLines = split.body;
    bodyHtml = bodyLines.length > 0
      ? '<div class="spec-body ed">' + linesToHtml_(bodyLines) + '</div>'
      : '';
  } else {
    var totalLines = sections.reduce(function(s, sec) { return s + sec.length; }, 0);
    var halfLines  = Math.ceil(totalLines / 2);
    var counted = 0, mid = 1;
    for (var si = 0; si < sections.length - 1; si++) {
      counted += sections[si].length;
      if (counted >= halfLines) { mid = si + 1; break; }
      mid = si + 1;
    }
    var leftLines = [], rightLines = [];
    sections.slice(0, mid).forEach(function(s) { leftLines  = leftLines.concat(s); });
    sections.slice(mid).forEach(function(s)     { rightLines = rightLines.concat(s); });
    bodyHtml = '<div class="club-cols">' +
      '<div class="club-body ed">' + linesToHtml_(leftLines)  + '</div>' +
      '<div class="club-body ed">' + linesToHtml_(rightLines) + '</div>' +
      '</div>';
  }

  var inner = '<div class="day">' + esc_(dayStr) + '</div>' +
    '<div class="full-c">' + hHtml + bodyHtml + '</div>' +
    '<div class="badge" style="color:' + C.clubAcc + '">Club Series Simulation</div>' +
    '<div class="logo">' + LOGO_IMG + '</div>';
  return '<div class="slide" data-label="' + esc_(label) + '" style="background:' + C.clubBg + '">' +
    '<div class="slide-body">' + inner + '</div></div>';
}

function splitLines_(lines) {
  if (lines.length > 0) {
    return {header: [lines[0]], body: lines.slice(1)};
  }
  return {header: [], body: lines};
}

function linesToHtml_(lines) {
  return lines.map(function(l) {
    var t = esc_(l.text);
    if (/^Re-Do\b/i.test(l.text)) return '<i>' + t + '</i>';
    if (l.bold && l.italic) return '<b><i>' + t + '</i></b>';
    if (l.bold)   return '<b>' + t + '</b>';
    if (l.italic) return '<i>' + t + '</i>';
    return t;
  }).join('<br>');
}

function esc_(s) {
  return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function CSS_() {
  return [
    '*{box-sizing:border-box;margin:0;padding:0}',
    'html,body{height:100%;background:#161616;color:#fff;font-family:"Barlow Condensed",Impact,Arial Narrow,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;user-select:none}',
    '.stage{width:min(98vw,calc(96vh * 16/9))}',
    '.slide-wrap{width:100%;aspect-ratio:16/9;position:relative;border-radius:4px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.7)}',
    '.slide{position:absolute;inset:0;display:none;flex-direction:column}',
    '.slide.active{display:flex}',
    '.slide-body{flex:1;padding:3% 2.5% 3%;display:flex;flex-direction:column;gap:2.5%;position:relative;overflow:hidden}',
    '.day{font-size:1.7vw;font-weight:400;color:rgba(255,255,255,.8);text-transform:uppercase;letter-spacing:.12em}',
    '.sec{font-size:3vw;font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1.05}',
    '.box .sec{font-size:2.4vw}',
    '.txt{font-size:calc(2.3vw*var(--fit,1));font-weight:400;color:rgba(255,255,255,.92);line-height:1.5}',
    '.txt b{font-weight:700;color:#fff}',
    '.full>.txt,.full-c>.spec-body{column-gap:3em;width:100%}',
    '.box-hd{font-size:calc(2.6vw*var(--fit,1));font-weight:700;color:#fff;line-height:1.2;text-transform:uppercase;letter-spacing:.03em}',
    '.box-content{display:flex;flex-direction:column;min-height:0;overflow:hidden}',
    '.spec-hd{font-size:clamp(1.8rem,5.5vw,5.5rem);font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1.1;white-space:pre-wrap;flex-shrink:0}' +
    '.spec-body{font-size:calc(clamp(1.25rem,3.5vw,3.5rem)*var(--fit,1));font-weight:400;color:rgba(255,255,255,.92);line-height:1.5}' +
    '.spec-body b{font-weight:700;color:#fff}' +
    '.spec-body i{font-style:italic}' +
    '.txt i{font-style:italic}' +
    '.cols{display:grid;grid-template-columns:1fr 1fr;gap:3%;flex:1;min-height:0}',
    '.club-cols{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr;gap:5%;width:100%;flex:1;min-height:0;overflow:hidden}',
    '.club-body{font-size:calc(clamp(1rem,2.6vw,2.6rem)*var(--fit,1));font-weight:400;color:rgba(255,255,255,.92);line-height:1.45;overflow:hidden;min-height:0}',
    '.club-body b{font-weight:700;color:#fff}',
    '.club-body i{font-style:italic}',
    '.main3{display:grid;grid-template-columns:1fr 1fr;gap:1.5%;flex:1;min-height:0}',
    '.left-col{display:flex;flex-direction:column;gap:2%;min-height:0;overflow:hidden}',
    '.box{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);border-radius:3px;padding:3% 3%;display:flex;flex-direction:column;gap:4%;overflow:hidden}',
    '.full{flex:1;display:flex;flex-direction:column;gap:4%;min-height:0;overflow:hidden}',
    '.full-c{flex:1;display:flex;flex-direction:column;gap:4%;min-height:0;overflow:hidden;align-items:center;text-align:center}',
    '.oly-cols{display:flex;flex-direction:row;width:100%;flex:1;min-height:0;gap:0;align-items:stretch}',
    '.oly-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 3%}',
    '.oly-sep{width:2px;opacity:.35;align-self:stretch;flex-shrink:0}',
    '.badge{position:absolute;top:10%;right:4%;font-size:clamp(.7rem,1.5vw,1.6rem);font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:1% 1.8%;border:1.5px solid currentColor;border-radius:2px;line-height:1}',
    '.logo{position:absolute;bottom:3%;right:2.5%}',
    '.logo-img{display:block;height:clamp(28px,5%,52px);width:auto;mix-blend-mode:lighten;opacity:.7}',
    '.nav{display:flex;align-items:center;gap:10px}',
    '.nav button{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);color:rgba(255,255,255,.75);padding:7px 16px;border-radius:4px;cursor:pointer;font-family:inherit;font-size:.95rem;font-weight:700;transition:background .12s}',
    '.nav button:hover{background:rgba(255,255,255,.14);color:#fff}',
    '.nav button:disabled{opacity:.25;cursor:default}',
    '#week-sel{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);color:rgba(255,255,255,.85);padding:7px 10px;border-radius:4px;cursor:pointer;font-family:inherit;font-size:.9rem;font-weight:600}',
    '#week-sel option{background:#222;color:#fff}',
    '.fs-btn{padding:7px 12px!important}',
    '.dots{display:flex;gap:7px;align-items:center}',
    '.hide-cursor,.hide-cursor *{cursor:none!important}',
    '.dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.18);cursor:pointer;transition:background .15s,transform .15s}',
    '.dot.active{background:rgba(255,255,255,.8);transform:scale(1.3)}',
    '.lbl{font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.3);min-height:1em}',
    /* CSS-helskärm: fungerar även i Google Drive och iframes */
    'body.fs-mode{padding:0;gap:0;background:#000}',
    'body.fs-mode .stage{position:fixed;inset:0;width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;z-index:9999}',
    'body.fs-mode .slide-wrap{width:min(100vw,calc(100vh * 16/9));height:min(100vh,calc(100vw * 9/16));aspect-ratio:unset;border-radius:0;box-shadow:none}',
    'body.fs-mode .nav{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:10000;background:rgba(0,0,0,.55);padding:6px 14px;border-radius:30px;backdrop-filter:blur(6px)}',
    'body.fs-mode .lbl{position:fixed;bottom:60px;left:50%;transform:translateX(-50%);z-index:10000;white-space:nowrap}',
    /* Edit mode */
    '#edit-btn{color:#ffc864!important}',
    '#edit-tb{position:fixed;bottom:60px;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:7px;background:rgba(8,8,14,.95);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:9px 16px;z-index:400;font-family:inherit;white-space:nowrap;pointer-events:all}',
    '#edit-tb b{font-size:.68rem;text-transform:uppercase;letter-spacing:.09em;color:rgba(255,255,255,.4);margin:0 2px 0 8px}',
    '#edit-tb b:first-child{margin-left:0}',
    '#edit-tb button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;padding:5px 11px;border-radius:4px;cursor:pointer;font-family:inherit;font-size:.85rem}',
    '#edit-tb button:hover:not(:disabled){background:rgba(255,255,255,.22)}',
    '#edit-tb button:disabled{opacity:.22;cursor:default}',
    '#fs-val{font-size:.78rem;width:4em;text-align:center;color:rgba(255,255,255,.85);background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:3px;padding:2px 4px;font-family:inherit;outline:none}',
    '#edit-tb{flex-wrap:wrap;justify-content:center;width:1160px;max-width:96vw}',
    '.tb-br{flex-basis:100%;height:0}',
    '#edit-tb button.sw{width:18px;height:18px;min-width:0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.45);font-size:.7rem;line-height:1;color:#fff}',
    '#edit-tb input.sw-in{width:22px;height:20px;padding:0;border:1px solid rgba(255,255,255,.3);background:none;border-radius:4px;cursor:pointer}',
    '#edit-tb input.sw-in:disabled{opacity:.22}',
    '#gd-ov{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:9900}',
    '.gd{position:absolute;pointer-events:none}',
    '.gd-a.gv{border-left:2px dashed #ff4fd8;width:0}',
    '.gd-a.gh{border-top:2px dashed #ff4fd8;height:0}',
    '.gd-s{background:#22d3ee;width:2px;height:2px}',
    '.tm-bh{position:fixed;width:28px;height:28px;border-radius:50%;background:#ffc850;border:3px solid #000;z-index:9600;cursor:nwse-resize;display:none;touch-action:none;box-shadow:0 0 0 2px rgba(255,200,80,.6)}',
    '.tm-full .tm-bsel{outline:2px dashed rgba(255,200,80,.85);outline-offset:3px}',
    '.tm-full .tm-ts.blk{border-color:#ffc850;box-shadow:0 0 0 1px #ffc850}',
    '.tm-full .tm-ts .tm-tz-v{min-width:6.5em}',
    '.cg{display:none;position:absolute;pointer-events:none;z-index:8}',
    '.cg-v{left:50%;top:0;bottom:0;border-left:1px dashed #ff4fd8}',
    '.cg-h{top:50%;left:0;right:0;border-top:1px dashed #ff4fd8}',
    '.tb-sep{width:1px;height:20px;background:rgba(255,255,255,.18);margin:0 2px;flex-shrink:0}',
    '.left-col>.box{flex:1 1 0;min-height:0}',
    '.drag-sep{display:none;flex:0 0 10px;border-radius:4px;cursor:ns-resize;background:rgba(255,200,80,.32);transition:background .15s;user-select:none}',
    '.drag-sep:hover,.drag-sep.dragging{background:rgba(255,200,80,.55)!important}',
    '.edit-mode .drag-sep{display:block;touch-action:none}',
    '.main3,.cols{position:relative}',
    '.box,.full,.full-c{position:relative}',
    '.col-sep{display:none;position:absolute;top:0;bottom:0;width:16px;cursor:ew-resize;z-index:5;touch-action:none;user-select:none}',
    '.col-sep::after{content:"";position:absolute;left:5px;top:0;bottom:0;width:8px;border-radius:4px;background:rgba(255,200,80,.32);transition:background .15s}',
    '.col-sep:hover::after,.col-sep.dragging::after{background:rgba(255,200,80,.55)}',
    '.edit-mode .col-sep{display:block}',
    '.grip{display:none;position:absolute;right:6px;bottom:6px;width:26px;height:26px;cursor:nwse-resize;z-index:6;touch-action:none;user-select:none;border-radius:4px;background:linear-gradient(135deg,transparent 52%,rgba(255,200,80,.7) 52%,rgba(255,200,80,.7) 60%,transparent 60%,transparent 72%,rgba(255,200,80,.7) 72%,rgba(255,200,80,.7) 80%,transparent 80%);opacity:.75}',
    '.grip:hover,.grip.dragging{opacity:1;background-color:rgba(255,200,80,.18)}',
    '.edit-mode .grip{display:block}',
    '.xbox:has(>.tmr){z-index:9}',
    '.xbox{position:absolute;z-index:7;box-sizing:border-box;background:#262626;border:1px solid rgba(255,255,255,.18);border-radius:3px;padding:1.2% 1.5%;display:flex;flex-direction:column}',
    '.xtxt{flex:1;min-height:0;overflow:hidden;font-size:2vw;line-height:1.4;color:rgba(255,255,255,.92);outline:none}',
    '.edit-mode .xbox{cursor:move}',
    '.edit-mode .xbox:hover{outline:1px dashed rgba(255,200,80,.7)}',
    '.edit-mode .xbox.xsel{outline:2px solid #ffc850}',
    '.edit-mode .xbox:not(.editing) .xtxt{pointer-events:none}',
    '.edit-mode .xbox.editing{cursor:text}',
    '.edit-mode .xbox.editing .xtxt{outline:none;user-select:text;-webkit-user-select:text}',
    '.xh{display:none;position:absolute;width:12px;height:12px;box-sizing:border-box;background:#fff;border:2px solid #ffc850;border-radius:2px;z-index:9;touch-action:none}',
    '.edit-mode .xbox.xsel .xh{display:block}',
    '.xh-nw{left:-7px;top:-7px;cursor:nwse-resize}.xh-n{left:calc(50% - 6px);top:-7px;cursor:ns-resize}.xh-ne{right:-7px;top:-7px;cursor:nesw-resize}',
    '.xh-e{right:-7px;top:calc(50% - 6px);cursor:ew-resize}.xh-se{right:-7px;bottom:-7px;cursor:nwse-resize}.xh-s{left:calc(50% - 6px);bottom:-7px;cursor:ns-resize}',
    '.xh-sw{left:-7px;bottom:-7px;cursor:nesw-resize}.xh-w{left:-7px;top:calc(50% - 6px);cursor:ew-resize}',
    '.hid{display:none!important}',
    '.bh{display:none;position:absolute;width:14px;height:14px;box-sizing:border-box;background:#fff;border:2px solid #ffc850;border-radius:2px;z-index:9;touch-action:none}',
    '.edit-mode .esel>.bh{display:block}',
    '#txov{display:none;position:absolute;box-sizing:border-box;border:1px dashed #ffc850;pointer-events:none;z-index:8}',
    '.th{position:absolute;width:18px;height:18px;border-radius:50%;box-sizing:border-box;background:#ffc850;border:3px solid #1a1a1a;pointer-events:auto;touch-action:none}',
    '.th-e{right:-9px;top:calc(50% - 9px);cursor:ew-resize}.th-s{bottom:-9px;left:calc(50% - 9px);cursor:ns-resize}.th-se{right:-9px;bottom:-9px;cursor:nwse-resize}',
    '.bh-s{left:calc(50% - 7px);bottom:3px;cursor:ns-resize}.bh-n{left:calc(50% - 7px);top:3px;cursor:ns-resize}',
    '.bh-e{right:3px;top:calc(50% - 7px);cursor:ew-resize}.bh-w{left:3px;top:calc(50% - 7px);cursor:ew-resize}',
    '.left-col.one .bh-s,.left-col.one .bh-n,.onecol .bh-e,.onecol .bh-w{display:none!important}',
    '.onecol{grid-template-columns:1fr!important}',
    '.onecol>.col-sep{display:none!important}',
    '.left-col.one>.drag-sep{display:none!important}',
    '.left-col.one>.box{flex:1 1 0!important}',
    'body.fs-mode #edit-tb{z-index:10001;bottom:76px}',
    '.edit-mode [contenteditable="true"]{cursor:text}',
    '.edit-mode [contenteditable="true"]:hover{outline:1px dashed rgba(255,255,255,.25);outline-offset:3px;border-radius:2px}',
    '.edit-mode [contenteditable="true"]:focus{outline:2px solid rgba(255,200,80,.85)!important;outline-offset:3px;border-radius:2px}',
    '.edit-mode .box{cursor:pointer}',
    '.edit-mode .esel{box-shadow:inset 0 0 0 2px rgba(255,200,80,.8);border-radius:4px}',
    '.tmr{position:absolute;top:2.5%;right:2.5%;z-index:8;touch-action:none;cursor:grab;transform-origin:top right}',
    '.full-c>.tmr{top:15%}',
    '.tmr.moving{cursor:grabbing;opacity:.9}',
    '.tmr button{font:inherit;cursor:pointer;color:#fff;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:6px}',
    '.tmr button:hover{background:rgba(255,255,255,.18)}',
    '.tm-go{display:flex;align-items:center;gap:.5em;font-size:1.2vw;padding:.35em .8em;text-transform:uppercase;letter-spacing:.06em}',
    '.tm-ic{color:#4ade80}',
    '.tmr:not(.idle) .tm-go,.tmr:not(.idle) .tm-big,.tm-full .tmr .tm-big{display:none}',
    '.tmr.idle{display:flex;flex-direction:column;align-items:flex-end;gap:.3vw}',
    '.tm-top{display:flex;gap:.3vw}',
    '.tm-cap{display:none;align-items:center;gap:.2vw;background:rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.25);border-radius:6px;padding:.2vw}',
    '.tm-capb{display:none;font-size:1vw;padding:.35em .55em}',
    '.tmr.idle[data-ce="1"] .tm-capb{display:block}',
    '.tmr:not(.idle) .tm-capb,.tmr:not(.idle) .tm-top{display:none}',
    '.tmr.idle[data-ce="1"].capopen .tm-cap{display:flex}',
    '.tm-cap button{font-size:.8vw;padding:.2em .4em;line-height:1.2}',
    '.tm-cap .tm-cv{flex:1;text-align:center;font-size:.9vw;font-weight:700;letter-spacing:.05em;font-variant-numeric:tabular-nums;white-space:nowrap;padding:0 .3vw;color:#fff}',
    '.tm-cap .tm-cv.ch{color:#ffc850}',
    '.tm-big{font-size:1.2vw;padding:.35em .6em}',
    '.tmr.idle .tm-panel{display:none}',
    '.tm-panel{background:rgba(0,0,0,.72);border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:.4vw 1.2vw .6vw;text-align:center;min-width:11vw}',
    '.tm-clk{font-size:4.2vw;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:.02em;color:#ff2a2a}',
    '.tm-sub{font-size:1.1vw;letter-spacing:.12em;color:rgba(255,255,255,.75);min-height:1.3em}',
    '.tm-btns{display:flex;gap:.5vw;justify-content:center;margin-top:.3vw}',
    '.tm-btns button{font-size:1.1vw;padding:.15em .7em}',
    '.tmr.prep .tm-clk{color:#FF9900}',
    '.tmr.rest .tm-clk{color:#4ade80}',
    '.tmr.done .tm-clk{color:#ffc850}',
    '.tmr.paused .tm-clk{opacity:.55}',
    '.edit-mode .tmr{display:none}',
    '.tm-x,.tm-ts{display:none}',
    '.tm-full .tm-ts{display:flex;position:fixed;bottom:2.5vh;left:calc(2vw + 5vw);z-index:9500;gap:1px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:6px;overflow:hidden}',
    '.tm-full .tm-ts button{font:inherit;font-size:1.4vw;color:#fff;background:transparent;border:0;padding:.15em .7em;cursor:pointer}',
    '.tm-full .tm-ts button:hover{background:rgba(255,255,255,.15)}',
    '.tm-full .tm-ts .tm-tz-v{font-size:1.1vw;opacity:.75;min-width:4.2em;border-left:1px solid rgba(255,255,255,.2);border-right:1px solid rgba(255,255,255,.2)}',
    'body.tm-fullon .nav{z-index:9300}',
    '.tm-full{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;z-index:9400;width:auto!important;height:auto!important;margin:0!important;border-radius:0!important;border:0!important;flex:none!important;padding:17vh 1.2vw!important;background:var(--tmbg,#0b0b0d)!important;overflow:hidden;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-items:center!important;text-align:center!important;gap:1.5vh!important}',
    '.tm-full::before,.tm-full::after{content:"";flex:1 1 0;min-height:0}',
    '.tm-full.tm-full>.sec,.tm-full.tm-full>.tm-xhd{font-size:calc(3.6vw*var(--tsz,1))!important;line-height:1.1!important;position:absolute!important;top:4vh;left:0;right:0;margin:0 auto!important;width:max-content!important;max-width:96%!important}',
    '.tm-full.tm-c2 .txt,.tm-full.tm-c2 .xtxt,.tm-full.tm-c2 .spec-body,.tm-full.tm-c2 .club-body{column-count:2!important;column-gap:5vw!important;width:94%!important}',
    '.tm-full.tm-c3 .txt,.tm-full.tm-c3 .xtxt,.tm-full.tm-c3 .spec-body,.tm-full.tm-c3 .club-body{column-count:3!important;column-gap:4vw!important;width:96%!important}',
    '.tm-full .tm-xbs{display:flex;gap:5vw;justify-content:center;align-items:flex-start;flex:none;max-width:100%}',
    '.tm-full .tm-xbs .xtxt{width:max-content!important;margin:0!important}',
    '.tm-full .sec,.tm-full .box-hd,.tm-full .txt,.tm-full .xtxt,.tm-full .tm-xhd,.tm-full .spec-hd,.tm-full .spec-body,.tm-full .club-body{cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.tm-full .tm-xhd{font-size:calc(3.4vw*var(--fit,1)*var(--tsz,1));font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1.1;text-align:center;white-space:nowrap;flex:none}',
    '.tm-full .txt,.tm-full .xtxt,.tm-full .spec-body,.tm-full .club-body,.tm-full .box-content{flex:none!important;overflow:visible!important;height:auto!important;min-height:0!important;max-height:none!important;column-count:1!important;columns:auto!important;width:max-content!important;max-width:none!important;margin:0 auto!important;text-align:center!important}',
    '.tm-full .sec,.tm-full .spec-hd{font-size:calc(3.4vw*var(--fit,1)*var(--tsz,1))!important;line-height:1.1!important}',
    '.tm-full .box-hd{font-size:calc(3.4vw*var(--fit,1)*var(--tsz,1))!important;line-height:1.15!important}',
    '.tm-full .txt,.tm-full .txt *,.tm-full .xtxt,.tm-full .xtxt *,.tm-full .spec-body,.tm-full .spec-body *,.tm-full .club-body,.tm-full .club-body *{font-size:calc(2.8vw*var(--fit,1)*var(--tsz,1))!important;line-height:1.18!important}',
    '.tm-full>*:not(.tmr):not(.tm-x):not(.tm-ts){text-align:center;max-width:100%}',
    '.tm-full .txt,.tm-full .txt *,.tm-full .xtxt,.tm-full .xtxt *,.tm-full .box-hd,.tm-full .sec,.tm-full .spec-hd,.tm-full .spec-body,.tm-full .club-body{white-space:nowrap!important}',
    '.tm-full .tmr{position:fixed!important;left:auto!important;transform:scale(calc(1.35*var(--tz,1)))!important;transform-origin:top right!important;z-index:9500}',
    '.tm-full .tm-x{display:block;position:fixed;bottom:2.5vh;left:2vw;z-index:9500;font:inherit;font-size:1.6vw;color:#fff;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:.1em .6em;cursor:pointer}'
  ].join('');
}

function JS_() {
  return [
    // --- Slide navigation ---
    'var cur=0,slides=document.querySelectorAll(".slide"),dotsEl=document.getElementById("dots");',
    'slides.forEach(function(_,i){var d=document.createElement("div");d.className="dot"+(i===0?" active":"");d.onclick=function(){set(i);};dotsEl.appendChild(d);});',
    'function set(n){[].forEach.call(document.querySelectorAll(".tm-full"),function(o){tmFull(o,false);});if(editMode){saveSlide();selEl=null;selBox=null;document.querySelectorAll(".esel").forEach(function(b){b.classList.remove("esel");});}slides[cur].classList.remove("active");dotsEl.children[cur].classList.remove("active");cur=n;slides[cur].classList.add("active");dotsEl.children[cur].classList.add("active");document.getElementById("prev").disabled=cur===0;document.getElementById("next").disabled=cur===slides.length-1;fitSlide(slides[cur]);if(editMode)updateTb();}',
    // --- Auto-fit: krymper texten per box tills allt ryms (pass delas aldrig på flera slides) ---
    'var FIT_CHK=".box-content,.club-body,.club-cols,.oly-cols,.oly-col,.left-col";',
    'function ovf(u){var tr=[].slice.call(u.querySelectorAll(".tmr")),ds=tr.map(function(t){var d=t.style.display;t.style.display="none";return d;});var els=[u].concat([].slice.call(u.querySelectorAll(FIT_CHK)));var r=els.some(function(e){return e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1;});tr.forEach(function(t,i){t.style.display=ds[i];});return r;}',
    'function fitUnit(u){var f=1,n=0;u.style.setProperty("--fit",1);while(ovf(u)&&f>0.35&&n++<40){f=+(f-0.03).toFixed(2);u.style.setProperty("--fit",f);}return f;}',
    // Hela passet på en slide: långa pass får 2–3 kolumner om det ger tydligt större text
    'function fitSlide(sl){sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){if(u.classList.contains("hid")||u.classList.contains("tm-full")||u.querySelector("[style*=font-size],.txt[style*=height],.spec-body[style*=height]"))return;var tx=u.querySelector(":scope>.txt,:scope>.spec-body");if(!tx){fitUnit(u);return;}var best=1,bf=-1;[1,2,3].forEach(function(c){tx.style.columnCount=c;var f=fitUnit(u);if(f>bf+0.1){bf=f;best=c;}});tx.style.columnCount=best;fitUnit(u);});}',
    'window.addEventListener("resize",function(){fitSlide(slides[cur]);});',
    'if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){fitSlide(slides[cur]);});',
    'function go(d){if(d<0&&cur>0)set(cur-1);if(d>0&&cur<slides.length-1)set(cur+1);}',
    'function toggleFs(){setTimeout(function(){fitSlide(slides[cur]);if(window.posSeps)posSeps();},200);document.body.classList.toggle("fs-mode");try{if(document.body.classList.contains("fs-mode")){(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen||function(){}).call(document.documentElement);}else{(document.exitFullscreen||document.webkitExitFullscreen||function(){}).call(document);}}catch(e){}}',
    'document.addEventListener("keydown",function(e){',
    '  if(e.key==="Escape"&&window.TM_FULL){var fu=document.querySelector(".tm-full");if(fu){tmFull(fu,false);return;}}',
    '  if(editMode&&document.activeElement&&document.activeElement.tagName!=="INPUT"){',
    '    if((e.ctrlKey||e.metaKey)&&e.shiftKey&&!e.altKey&&(e.code==="Period"||e.code==="Comma")){e.preventDefault();adjFs(e.code==="Period"?1:-1);return;}',
    '    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&(e.key==="ArrowUp"||e.key==="ArrowDown")){e.preventDefault();adjLh(e.key==="ArrowUp"?0.1:-0.1);return;}',
    '  }',
    '  if(editMode){',
    '    var ae=document.activeElement,inEd=ae&&(ae.isContentEditable||ae.tagName==="INPUT");',
    '    if(inEd){if(e.key==="Escape"){ae.blur();}return;}',
    '    if(e.key==="Delete"||e.key==="Backspace"){if(selX||selBox){e.preventDefault();delSel();}return;}',
    '    if((e.ctrlKey||e.metaKey)&&(e.key==="d"||e.key==="D")){e.preventDefault();dupSel();return;}',
    '    if(e.key==="Escape"){deselectAll();return;}',
    '    if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1);',
    '    return;',
    '  }',
    '  if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1);if(e.key==="f"||e.key==="F")toggleFs();resetHide();',
    '});',
    // --- Auto-hide nav ---
    'var hideTimer;',
    'var navEl=document.querySelector(".nav"),lblEl=document.getElementById("lbl");',
    'function showNav(){navEl.style.opacity="1";if(lblEl)lblEl.style.opacity="1";document.body.classList.remove("hide-cursor");}',
    'function hideNav(){if(editMode)return;navEl.style.opacity="0";if(lblEl)lblEl.style.opacity="0";document.body.classList.add("hide-cursor");}',
    'function resetHide(){showNav();clearTimeout(hideTimer);hideTimer=setTimeout(hideNav,2500);}',
    'navEl.style.transition="opacity .4s";if(lblEl)lblEl.style.transition="opacity .4s";',
    'document.addEventListener("mousemove",resetHide);',
    'document.addEventListener("click",resetHide);',
    // --- Edit mode ---
    'var editMode=false,selEl=null,selBox=null,lastSelEl=null;',
    'var EDSEL_BASE=".txt,.sec,.box-hd,.spec-body,.spec-hd,.club-body";',
    'var EDSEL=EDSEL_BASE+",.xtxt";',
    'function edEls(sl){return [].filter.call(sl.querySelectorAll(EDSEL),function(el){return !el.classList.contains("xtxt");});}',
    'var ED={};try{ED=JSON.parse(localStorage.getItem(WKEY)||"{}");}catch(e){}',
    'if(window.SEED_ED)ED=JSON.parse(JSON.stringify(window.SEED_ED));',
    // Apply all saved edits on load
    'function applyEdits(){',
    '  Object.keys(ED).forEach(function(k){',
    '    var e=ED[k];',
    '    for(var i=0;i<slides.length;i++){',
    '      if(slides[i].getAttribute("data-label")===k){',
    '        applySlideEdits(slides[i],e);break;',
    '      }',
    '    }',
    '  });',
    '}',
    'function applySlideEdits(sl,e){',
    '  if(!e)return;',
    '  if(e.xb){sl.querySelectorAll(".xbox").forEach(function(b){b.remove();});e.xb.forEach(function(d){mkBox(sl,d);});}',
    '  if(e.hid){sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){if(e.hid.indexOf(boxLabel(u))>-1)u.classList.add("hid");});relayout(sl);}',
    '  if(e.bgs){sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){var c=e.bgs[boxLabel(u)];if(c)u.style.background=c;});}',
    '  if(e.tp||e.ts){sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){var l=boxLabel(u),p=e.tp&&e.tp[l],z=e.ts&&e.ts[l];if(p)u.setAttribute("data-tpos",p[0]+","+p[1]);if(z)u.setAttribute("data-tscale",String(z));tmPos(u);});}',
    '  if(e.colPct!=null){var m=sl.querySelector(".main3,.cols");if(m)m.style.gridTemplateColumns=e.colPct+"% "+(100-e.colPct)+"%";}',
    '  if(e.wug!=null){',
    '    var lc=sl.querySelector(".left-col");',
    '    if(lc){var bs=lc.querySelectorAll(".box");if(bs[0])bs[0].style.flex=e.wug+" 1 0";if(bs[1])bs[1].style.flex=(2-e.wug)+" 1 0";}',
    '  }',
    '  if(e.els){',
    '    var eds=edEls(sl);',
    // Egen text används bara om källtexten är densamma som när ändringen gjordes (annars vinner kalkylbladet)
    '    Object.keys(e.els).forEach(function(i){if(eds[i]){var x=e.els[i];var same=x.o==null||x.o===eds[i].getAttribute("data-orig");if(x.h!=null&&same)eds[i].innerHTML=x.h;if(x.f)eds[i].style.fontSize=x.f;if(x.a)eds[i].style.textAlign=x.a;if(x.l)eds[i].style.lineHeight=x.l;if(x.c)eds[i].style.color=x.c;if(x.w)eds[i].style.width=x.w;if(x.ht){eds[i].style.height=x.ht;eds[i].style.flex="0 0 auto";eds[i].style.columnFill="auto";if(x.cc)eds[i].style.columnCount=x.cc;}}});',
    '  }',
    '}',
    // Save current slide
    'function saveSlide(){',
    '  var sl=slides[cur];',
    '  var k=sl.getAttribute("data-label")||String(cur);',
    '  var e={};',
    '  var m=sl.querySelector(".main3,.cols");',
    '  if(m&&m.style.gridTemplateColumns){var pct=parseFloat(m.style.gridTemplateColumns);if(!isNaN(pct))e.colPct=Math.round(pct);}',
    '  var lc=sl.querySelector(".left-col");',
    '  if(lc){var bs=lc.querySelectorAll(".box");if(bs[0]&&bs[0].style.flex){e.wug=+(parseFloat(bs[0].style.flex)||1).toFixed(2);}}',
    '  var eds=edEls(sl),elsMap={};',
    '  eds.forEach(function(el,i){var orig=el.getAttribute("data-orig");if(el.innerHTML!==orig||el.style.fontSize||el.style.textAlign||el.style.width||el.style.height||el.style.color||el.style.lineHeight){elsMap[i]={h:el.innerHTML,f:el.style.fontSize||"",a:el.style.textAlign||"",c:el.style.color||"",o:orig};if(el.style.lineHeight)elsMap[i].l=el.style.lineHeight;if(el.style.width)elsMap[i].w=el.style.width;if(el.style.height){elsMap[i].ht=el.style.height;elsMap[i].cc=el.style.columnCount||"";}}});',
    '  if(Object.keys(elsMap).length)e.els=elsMap;',
    '  var xb=[];sl.querySelectorAll(".xbox").forEach(function(b){var t=b.querySelector(".xtxt"),W=window.innerWidth||1,fs=t.style.fontSize,fw=null;if(fs){var px=parseFloat(fs);fw=fs.indexOf("vw")>-1?px:+(px/W*100).toFixed(3);}xb.push({x:+parseFloat(b.style.left).toFixed(2),y:+parseFloat(b.style.top).toFixed(2),w:+parseFloat(b.style.width).toFixed(2),h:+parseFloat(b.style.height).toFixed(2),t:t.innerHTML,fw:fw,col:t.style.color||"",bg:b.style.background||"",al:t.style.textAlign||"",lh:t.style.lineHeight||""});});',
    '  if(xb.length)e.xb=xb;',
    '  var bgs={},nbg=0;sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){if(u.style.background){bgs[boxLabel(u)]=u.style.background;nbg++;}});if(nbg)e.bgs=bgs;',
    '  var tp={},ntp=0;sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){var a=u.getAttribute("data-tpos");if(a){tp[boxLabel(u)]=a.split(",").map(parseFloat);ntp++;}});if(ntp)e.tp=tp;',
    '  var ts={},nts=0;sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){var a=parseFloat(u.getAttribute("data-tscale"));if(a){ts[boxLabel(u)]=a;nts++;}});if(nts)e.ts=ts;',
    '  var hid=[];sl.querySelectorAll(".box,.full,.full-c").forEach(function(u){if(u.classList.contains("hid"))hid.push(boxLabel(u));});',
    '  if(hid.length)e.hid=hid;',
    '  var o0=ED[k];if(o0){if(o0.tz)e.tz=o0.tz;if(o0.fp)e.fp=o0.fp;if(o0.bz)e.bz=o0.bz;if(o0.tc)e.tc=o0.tc;}',
    '  if(Object.keys(e).length)ED[k]=e;else delete ED[k];',
    '  try{localStorage.setItem(WKEY,JSON.stringify(ED));}catch(err){}',
    '  if(window.lbSync)window.lbSync(ED);',
    '}',
    // selectionchange → spårar vilket element som är aktivt utan att bero på klickhändelsekedjan
    'document.addEventListener("selectionchange",function(){',
    '  if(!editMode)return;',
    '  var s=window.getSelection();',
    '  var node=s&&s.anchorNode?s.anchorNode:null;',
    '  var el=node?(node.nodeType===1?node:node.parentElement):null;',
    '  while(el&&!el.matches(EDSEL))el=el.parentElement;',
    '  if(!el){selEl=null;updateTb();return;}',
    '  selEl=el||null;',
    '  var b=el?el.closest(".box,.full,.full-c"):null;',
    '  document.querySelectorAll(".esel").forEach(function(x){x.classList.remove("esel");});',
    '  selBox=b||null;',
    '  if(b)b.classList.add("esel");',
    '  var xbx=el?el.closest(".xbox"):null;if(xbx&&xbx!==selX)selectX(xbx,true);',
    '  updateTb();',
    '});',
    // Toggle edit mode
    'function toggleEdit(){',
    '  editMode=!editMode;',
    '  document.body.classList.toggle("edit-mode",editMode);',
    '  document.getElementById("edit-btn").textContent=editMode?"Klar":"Redigera";',
    '  document.getElementById("edit-tb").style.display=editMode?"flex":"none";',
    '  setTimeout(posSeps,0);',
    '  document.querySelectorAll(EDSEL_BASE).forEach(function(el){el.contentEditable=editMode?"true":"false";});',
    '  document.querySelectorAll(".xtxt").forEach(function(el){el.contentEditable="false";});',
    '  if(!editMode)deselectX();',
    '  if(!editMode){if(document.activeElement)document.activeElement.blur();saveSlide();selEl=null;selBox=null;document.querySelectorAll(".esel").forEach(function(b){b.classList.remove("esel");});showNav();}',
    '  updateTb();',
    '  if(window.tmRefresh)tmRefresh();',
    '}',
    // Font size
    'var lastRange=null;',
    'function vwOf(px){return +(px/window.innerWidth*100).toFixed(3)+"vw";}',
    'function curRange(){var s=window.getSelection();return s&&s.rangeCount?s.getRangeAt(0):null;}',
    'function elOfNode(n){return n&&n.nodeType===1?n:(n?n.parentElement:null);}',
    'function stripSizes(node){[].forEach.call(node.querySelectorAll("[style]"),function(n){n.style.removeProperty("font-size");if(!n.getAttribute("style"))n.removeAttribute("style");});}',
    'function unwrapPlain(node){[].slice.call(node.querySelectorAll("span:not([style]):not([class])")).forEach(function(s){while(s.firstChild)s.parentNode.insertBefore(s.firstChild,s);s.remove();});}',
    'function soleSpan(r){var ca=r.commonAncestorContainer;if(ca.nodeType===1&&ca.tagName==="SPAN"&&ca.style.fontSize&&r.startOffset===0&&r.endOffset===ca.childNodes.length)return ca;if(r.startContainer===r.endContainer&&r.endOffset-r.startOffset===1){var c=r.startContainer.childNodes[r.startOffset];if(c&&c.nodeName==="SPAN"&&c.style.fontSize)return c;}return null;}',
    'function lineEnds(root,r){',
    '  var n=r.startContainer,off=r.startOffset;',
    '  if(n===root){n=root.childNodes[off]||root.lastChild;if(!n)return null;}',
    '  while(n&&n.parentNode!==root)n=n.parentNode;',
    '  if(!n)return null;',
    '  if(n.nodeType===1&&n.classList.contains("al")){',
    '    var f=n.firstChild,l=n.lastChild;if(l&&l.nodeName==="BR")l=l.previousSibling;',
    '    if(!f||!l||f.nodeName==="BR")return null;',
    '    return {parent:n,a:f,b:l};',
    '  }',
    '  if(n.nodeName==="BR"&&n.previousSibling&&n.previousSibling.nodeName!=="BR")n=n.previousSibling;',
    '  if(n.nodeName==="BR")return null;',
    '  var a=n,b=n;',
    '  while(a.previousSibling&&a.previousSibling.nodeName!=="BR")a=a.previousSibling;',
    '  while(b.nextSibling&&b.nextSibling.nodeName!=="BR")b=b.nextSibling;',
    '  return {parent:root,a:a,b:b};',
    '}',
    'function sizeInRoot(root,range,v){',
    '  var sel=window.getSelection();',
    '  if(range.collapsed){',
    '    var e=lineEnds(root,range);if(!e)return;',
    '    if(e.a===e.b&&e.a.nodeName==="SPAN"&&e.a.style.fontSize){e.a.style.fontSize=v;return;}',
    '    var cn=range.startContainer,co=range.startOffset;',
    '    var sp=document.createElement("span");sp.style.fontSize=v;',
    '    e.parent.insertBefore(sp,e.a);',
    '    var cur=e.a;',
    '    while(cur){var nx=cur.nextSibling;sp.appendChild(cur);if(cur===e.b)break;cur=nx;}',
    '    stripSizes(sp);unwrapPlain(sp);',
    '    try{if(cn===root||!root.contains(cn))sel.collapse(sp,sp.childNodes.length);else sel.collapse(cn,co);}catch(x){}',
    '    return;',
    '  }',
    '  var s2=soleSpan(range);if(s2){s2.style.fontSize=v;return;}',
    '  var frag=range.extractContents();stripSizes(frag);',
    '  var sp2=document.createElement("span");sp2.style.fontSize=v;sp2.appendChild(frag);',
    '  range.insertNode(sp2);unwrapPlain(sp2);',
    '  sel.removeAllRanges();var nr=document.createRange();nr.selectNodeContents(sp2);sel.addRange(nr);',
    '}',
    'function curPx(root,range){',
    '  var n=range.startContainer;',
    '  if(n===root&&root.childNodes[range.startOffset])n=root.childNodes[range.startOffset];',
    '  var el=elOfNode(n);if(el&&el.nodeName==="BR")el=root;',
    '  return el?parseFloat(window.getComputedStyle(el).fontSize):NaN;',
    '}',
    'function getFs(){',
    '  var r=curRange();',
    '  if(selEl&&r&&selEl.contains(r.startContainer))return curPx(selEl,r);',
    '  if(selX)return parseFloat(window.getComputedStyle(selX.querySelector(".xtxt")).fontSize);',
    '  if(selBox){var e=selBox.querySelector(EDSEL);if(e)return parseFloat(window.getComputedStyle(e).fontSize);}',
    '  return NaN;',
    '}',
    'function setFsOn(px,root,range){',
    '  var v=vwOf(px);',
    '  if(root&&range&&root.contains(range.startContainer)){sizeInRoot(root,range,v);saveSlide();return;}',
    '  var els=null;',
    '  if(selX)els=[selX.querySelector(".xtxt")];',
    '  else if(selBox)els=[].slice.call(selBox.querySelectorAll(EDSEL));',
    '  if(!els||!els.length)return;',
    '  var base=parseFloat(window.getComputedStyle(els[0]).fontSize)||px,ratio=px/base;',
    '  var sizes=els.map(function(el){return parseFloat(window.getComputedStyle(el).fontSize);});',
    '  els.forEach(function(el,i){stripSizes(el);el.style.fontSize=vwOf(sizes[i]*ratio);});',
    '  saveSlide();',
    '}',
    'function adjFs(d){',
    '  var r=curRange(),cur=getFs();if(isNaN(cur))return;',
    '  var root=(selEl&&r&&selEl.contains(r.startContainer))?selEl:null;',
    '  setFsOn(Math.max(6,Math.round(cur)+d*2),root,root?r:null);updateTb();',
    '}',
    'function fsInputDown(){lastSelEl=selEl;var r=curRange();lastRange=r?r.cloneRange():null;}',
    'function applyFsValue(){',
    '  var v=parseInt(document.getElementById("fs-val").value);if(!(v>0&&v<500))return;',
    '  if(v===Math.round(getFs()||0))return;',
    '  var s=window.getSelection();',
    '  if(lastSelEl&&lastRange){s.removeAllRanges();s.addRange(lastRange);setFsOn(v,lastSelEl,lastRange);}',
    '  else setFsOn(v,null,null);',
    '}',
    'function fsInputKey(e){if(e.key!=="Enter")return;e.preventDefault();applyFsValue();document.getElementById("fs-val").blur();updateTb();}',
    'function fsInputBlur(){applyFsValue();updateTb();}',
    'function linesOf(root){',
    '  var g=[],cur=[];',
    '  [].slice.call(root.childNodes).forEach(function(n){',
    '    if(n.nodeType===1&&n.classList.contains("al")){if(cur.length){g.push({nodes:cur});cur=[];}g.push({block:n});return;}',
    '    cur.push(n);if(n.nodeName==="BR"){g.push({nodes:cur});cur=[];}',
    '  });',
    '  if(cur.length)g.push({nodes:cur});',
    '  return g;',
    '}',
    'function groupHit(g,root,range){',
    '  var ns=g.block?[g.block]:g.nodes;',
    '  if(range.collapsed){',
    '    var ref=range.startContainer===root?(root.childNodes[range.startOffset]||root.lastChild):range.startContainer;',
    '    return ns.some(function(n){return n===ref||n.contains(ref);});',
    '  }',
    '  return ns.some(function(n){return range.intersectsNode(n);});',
    '}',
    'function alignRoot(root,range,al){',
    '  var sel=window.getSelection(),sc=range.startContainer,so=range.startOffset,ec=range.endContainer,eo=range.endOffset;',
    '  var hits=linesOf(root).filter(function(g){return groupHit(g,root,range);});',
    '  hits.forEach(function(g){',
    '    if(g.block){g.block.style.textAlign=al;return;}',
    '    var d=document.createElement("div");d.className="al";d.style.textAlign=al;',
    '    root.insertBefore(d,g.nodes[0]);g.nodes.forEach(function(n){d.appendChild(n);});',
    '  });',
    '  try{',
    '    if(root.contains(sc)&&root.contains(ec)&&sc!==root&&ec!==root){var nr=document.createRange();nr.setStart(sc,so);nr.setEnd(ec,eo);sel.removeAllRanges();sel.addRange(nr);}',
    '  }catch(x){}',
    '}',
    'function lhTargets(){var r=curRange();if(selEl&&r&&selEl.contains(r.startContainer))return [selEl];if(selEl)return [selEl];if(selX)return [selX.querySelector(".xtxt")];if(selBox)return [].slice.call(selBox.querySelectorAll(EDSEL));return [];}',
    'function lhOf(t){var cs=getComputedStyle(t),f=parseFloat(cs.fontSize),l=parseFloat(cs.lineHeight);if(!f||isNaN(l))return NaN;return l/f;}',
    'function getLh(){var ts=lhTargets();var t=ts.filter(function(x){return x.matches(".txt,.spec-body,.xtxt");})[0]||ts[0];return t?lhOf(t):NaN;}',
    'function adjLh(d){var ts=lhTargets();if(!ts.length)return;ts.forEach(function(t){var c=lhOf(t);if(isNaN(c))c=1.4;var v=Math.round((c+d)*10)/10;v=Math.max(0.8,Math.min(2.6,v));t.style.lineHeight=String(v);});fitSlide(slides[cur]);if(window.posTx)posTx();saveSlide();updateTb();}',
    'function getAlign(){',
    '  var r=curRange(),el=null;',
    '  if(selEl&&r&&selEl.contains(r.startContainer)){var n=r.startContainer;if(n===selEl&&selEl.childNodes[r.startOffset])n=selEl.childNodes[r.startOffset];el=elOfNode(n);}',
    '  else if(selX)el=selX.querySelector(".xtxt");',
    '  else if(selBox)el=selBox.querySelector(EDSEL);',
    '  if(!el)return "";',
    '  var a=window.getComputedStyle(el).textAlign;',
    '  return a==="center"?"center":(a==="right"||a==="end")?"right":"left";',
    '}',
    'function setAlign(al){',
    '  var r=curRange();',
    '  if(selEl&&r&&selEl.contains(r.startContainer)){alignRoot(selEl,r,al);saveSlide();updateTb();return;}',
    '  var els=selX?[selX.querySelector(".xtxt")]:(selBox?[].slice.call(selBox.querySelectorAll(EDSEL)):null);',
    '  if(!els)return;',
    '  els.forEach(function(el){el.style.textAlign=al;[].forEach.call(el.querySelectorAll(".al"),function(b){b.style.textAlign=al;});});',
    '  saveSlide();updateTb();',
    '}',
    'function stripProp(node,prop){[].forEach.call(node.querySelectorAll("[style]"),function(n){n.style.removeProperty(prop);if(!n.getAttribute("style"))n.removeAttribute("style");});}',
    'function mkColSpan(c){var sp=document.createElement("span");if(c)sp.style.color=c;return sp;}',
    'function colorInRoot(root,range,c){',
    '  var sel=window.getSelection();',
    '  if(range.collapsed){',
    '    var e=lineEnds(root,range);if(!e)return;',
    '    var cn=range.startContainer,co=range.startOffset;',
    '    var sp=mkColSpan(c);e.parent.insertBefore(sp,e.a);',
    '    var cur=e.a;',
    '    while(cur){var nx=cur.nextSibling;sp.appendChild(cur);if(cur===e.b)break;cur=nx;}',
    '    stripProp(sp,"color");unwrapPlain(sp);',
    '    try{if(cn===root||!root.contains(cn))sel.collapse(sp,sp.childNodes.length);else sel.collapse(cn,co);}catch(x){}',
    '    return;',
    '  }',
    '  var frag=range.extractContents();stripProp(frag,"color");',
    '  var sp2=mkColSpan(c);sp2.appendChild(frag);',
    '  range.insertNode(sp2);unwrapPlain(sp2);',
    '  sel.removeAllRanges();var nr=document.createRange();nr.selectNodeContents(sp2);sel.addRange(nr);',
    '}',
    'function colDown(){lastSelEl=selEl;var r=curRange();lastRange=r?r.cloneRange():null;}',
    'function setTextColor(c,custom){',
    '  var r=curRange(),root=null;',
    '  if(custom&&lastSelEl&&lastRange){root=lastSelEl;r=lastRange;var s=window.getSelection();s.removeAllRanges();s.addRange(lastRange);}',
    '  else if(selEl&&r&&selEl.contains(r.startContainer))root=selEl;',
    '  if(root){colorInRoot(root,r,c);saveSlide();updateTb();return;}',
    '  var els=selX?[selX.querySelector(".xtxt")]:(selBox?[].slice.call(selBox.querySelectorAll(EDSEL)):null);',
    '  if(!els)return;',
    '  els.forEach(function(el){stripProp(el,"color");unwrapPlain(el);if(c)el.style.color=c;else el.style.removeProperty("color");if(!el.getAttribute("style"))el.removeAttribute("style");});',
    '  saveSlide();updateTb();',
    '}',
    'function setBg(c){',
    '  var u=selX||selBox;if(!u)return;',
    '  if(c)u.style.background=c;else u.style.removeProperty("background");',
    '  if(!u.getAttribute("style"))u.removeAttribute("style");',
    '  saveSlide();updateTb();',
    '}',
    'var GD_T=7;',
    'function gdOv(){var o=document.getElementById("gd-ov");if(!o){o=document.createElement("div");o.id="gd-ov";document.body.appendChild(o);}return o;}',
    'function gdClear(){var o=document.getElementById("gd-ov");if(o)o.innerHTML="";}',
    'function gdLine(v,pos,a,b,cls){if(b-a<1)b=a+1;var d=document.createElement("div");d.className="gd "+cls+(cls==="gd-a"?(v?" gv":" gh"):"");if(v){d.style.left=pos+"px";d.style.top=a+"px";d.style.height=(b-a)+"px";}else{d.style.top=pos+"px";d.style.left=a+"px";d.style.width=(b-a)+"px";}gdOv().appendChild(d);}',
    'function gdAxis(m,O,c0,c1){',
    '  var w=m.hi-m.lo,cs=[],cc=(c0+c1)/2;',
    '  function add(d,t,o,kind,segs){if(Math.abs(d)<=GD_T)cs.push({d:d,t:t,o:o,k:kind,s:segs||[]});}',
    '  var mp=[m.lo,(m.lo+m.hi)/2,m.hi];',
    '  mp.forEach(function(p){add(cc-p,cc,null,"a");O.forEach(function(o){[o.lo,(o.lo+o.hi)/2,o.hi].forEach(function(t){add(t-p,t,o,"a");});});});',
    '  var S=O.slice().sort(function(a,b){return a.lo-b.lo;});',
    '  for(var i=0;i<S.length-1;i++){var P=S[i],Q=S[i+1],g=Q.lo-P.hi;if(g<3)continue;',
    '    var nl=Q.hi+g;add(nl-m.lo,0,null,"s",[[P.hi,Q.lo],[Q.hi,nl]]);',
    '    var nh=P.lo-g;add(nh-m.hi,0,null,"s",[[P.hi,Q.lo],[nh,P.lo]]);',
    '    if(m.lo>=P.hi-1&&m.hi<=Q.lo+1){var e=(Q.lo-P.hi-w)/2,l2=P.hi+e;if(e>=2)add(l2-m.lo,0,null,"s",[[P.hi,l2],[l2+w,Q.lo]]);}',
    '  }',
    '  var best=null;cs.forEach(function(c){if(!best||Math.abs(c.d)<Math.abs(best.d)-0.01||(Math.abs(Math.abs(c.d)-Math.abs(best.d))<=0.01&&c.k==="a"&&best.k!=="a"))best=c;});',
    '  if(!best)return {d:0,c:[]};',
    '  return {d:best.d,c:cs.filter(function(c){return Math.abs(c.d-best.d)<1.2;})};',
    '}',
    'function gdSnap(m,O,C){',
    '  gdClear();',
    '  var X=gdAxis({lo:m.left,hi:m.right},O.map(function(o){return {lo:o.left,hi:o.right,r:o};}),C.left,C.right),',
    '      Y=gdAxis({lo:m.top,hi:m.bottom},O.map(function(o){return {lo:o.top,hi:o.bottom,r:o};}),C.top,C.bottom);',
    '  var r={left:m.left+X.d,right:m.right+X.d,top:m.top+Y.d,bottom:m.bottom+Y.d},mx=(r.left+r.right)/2,my=(r.top+r.bottom)/2;',
    '  X.c.forEach(function(c){if(c.k==="a"){var o=c.o&&c.o.r;gdLine(true,c.t,Math.min(r.top,o?o.top:C.top),Math.max(r.bottom,o?o.bottom:C.bottom),"gd-a");}else c.s.forEach(function(s){gdLine(false,my,s[0],s[1],"gd-s");});});',
    '  Y.c.forEach(function(c){if(c.k==="a"){var o=c.o&&c.o.r;gdLine(false,c.t,Math.min(r.left,o?o.left:C.left),Math.max(r.right,o?o.right:C.right),"gd-a");}else c.s.forEach(function(s){gdLine(true,mx,s[0],s[1],"gd-s");});});',
    '  return {dx:X.d,dy:Y.d};',
    '}',
    'function gdRects(u,el){var out=[];[].forEach.call(u.querySelectorAll(TM_DSEL+",.tmr"),function(o){if(o===el||o.contains(el)||el.contains(o))return;var r=o.getBoundingClientRect();if(r.width>2&&r.height>2)out.push(r);});return out;}',
    'function gdSlideRects(sl,b){var out=[];[].forEach.call(sl.querySelectorAll(".xbox,.box:not(.hid),.full:not(.hid),.full-c:not(.hid)"),function(o){if(o===b)return;var r=o.getBoundingClientRect();if(r.width>2&&r.height>2)out.push(r);});return out;}',
    'function cguides(sl,v,h){',
    '  var g=sl._cg;',
    '  if(!g){g=sl._cg={v:document.createElement("div"),h:document.createElement("div")};g.v.className="cg cg-v";g.h.className="cg cg-h";sl.appendChild(g.v);sl.appendChild(g.h);}',
    '  g.v.style.display=v?"block":"none";g.h.style.display=h?"block":"none";',
    '}',
    'function cstate(sl,b,snap){',
    '  var w=parseFloat(b.style.width),hh=parseFloat(b.style.height),x=parseFloat(b.style.left),y=parseFloat(b.style.top);',
    '  if(snap){',
    '    if(Math.abs(x+w/2-50)<0.9){x=50-w/2;b.style.left=x.toFixed(2)+"%";}',
    '    if(Math.abs(y+hh/2-50)<0.9){y=50-hh/2;b.style.top=y.toFixed(2)+"%";}',
    '  }',
    '  cguides(sl,Math.abs(x+w/2-50)<0.12,Math.abs(y+hh/2-50)<0.12);',
    '}',
    'function fmtSel(cmd){document.execCommand(cmd);updateTb();}',
    // Box height (flex-grow in left-col) — no selection needed, adjusts warmup/strength ratio
    'function adjBox(d){',
    '  var lc=slides[cur].querySelector(".left-col");',
    '  if(!lc)return;',
    '  var bs=lc.querySelectorAll(".box");if(bs.length<2)return;',
    '  var g=parseFloat(bs[0].style.flex)||1;',
    '  g=Math.max(0.3,Math.min(1.7,+(g+d*0.25).toFixed(2)));',
    '  bs[0].style.flex=g+" 1 0";',
    '  bs[1].style.flex=(2-g)+" 1 0";',
    '  fitSlide(slides[cur]);saveSlide();',
    '}',
    // Column split
    'function adjCol(d){var m=slides[cur].querySelector(".main3,.cols");if(!m)return;var pct=m.style.gridTemplateColumns?parseFloat(m.style.gridTemplateColumns):50;pct=Math.max(25,Math.min(75,pct+d));m.style.gridTemplateColumns=pct+"% "+(100-pct)+"%";posSeps();fitSlide(slides[cur]);saveSlide();}',
    // Fri textruta + borttagning (Google Slides-lik markering)
    'var selX=null;',
    'function selectX(b,keepSel){',
    '  if(selX&&selX!==b)selX.classList.remove("xsel");',
    '  selX=b;b.classList.add("xsel");',
    '  if(!keepSel){var ss=window.getSelection();ss.removeAllRanges();selEl=null;}',
    '  selBox=null;document.querySelectorAll(".esel").forEach(function(x){x.classList.remove("esel");});',
    '  updateTb();',
    '}',
    'function deselectX(){if(selX){selX.classList.remove("xsel");selX.classList.remove("editing");selX=null;}}',
    'function deselectAll(){deselectX();selBox=null;document.querySelectorAll(".esel").forEach(function(x){x.classList.remove("esel");});updateTb();}',
    'function selectBox(u){deselectX();var ss=window.getSelection();ss.removeAllRanges();selEl=null;document.querySelectorAll(".esel").forEach(function(x){x.classList.remove("esel");});selBox=u;u.classList.add("esel");updateTb();}',
    'function startEditX(b){',
    '  var t=b.querySelector(".xtxt");b.classList.add("editing");t.contentEditable="true";t.focus();',
    '  var r=document.createRange();r.selectNodeContents(t);var s=window.getSelection();s.removeAllRanges();s.addRange(r);',
    '}',
    'var HDIRS=["nw","n","ne","e","se","s","sw","w"];',
    'function mkBox(sl,d){',
    '  var b=document.createElement("div");b.className="xbox";',
    '  b.style.left=d.x+"%";b.style.top=d.y+"%";b.style.width=d.w+"%";b.style.height=d.h+"%";',
    '  var t=document.createElement("div");t.className="xtxt ed";t.contentEditable="false";t.innerHTML=d.t||"Ny text";',
    '  if(d.fw)t.style.fontSize=d.fw+"vw";',
    '  if(d.al)t.style.textAlign=d.al;',
    '  if(d.lh)t.style.lineHeight=d.lh;',
    '  if(d.col)t.style.color=d.col;if(d.bg)b.style.background=d.bg;',
    '  b.appendChild(t);',
    '  t.addEventListener("blur",function(){b.classList.remove("editing");t.contentEditable="false";if(editMode)saveSlide();});',
    '  function geom(ev){return {W:sl.offsetWidth||1,H:sl.offsetHeight||1,x0:ev.clientX,y0:ev.clientY,bx:parseFloat(b.style.left),by:parseFloat(b.style.top),bw:parseFloat(b.style.width),bh:parseFloat(b.style.height)};}',
    '  HDIRS.forEach(function(dir){',
    '    var h=document.createElement("div");h.className="xh xh-"+dir;b.appendChild(h);',
    '    h.addEventListener("pointerdown",function(ev){',
    '      if(!editMode)return;selectX(b);',
    '      var g=geom(ev),MINW=6,MINH=5;',
    '      dragStart(ev,h,function(e){',
    '        var dx=(e.clientX-g.x0)/g.W*100,dy=(e.clientY-g.y0)/g.H*100,x=g.bx,y=g.by,w=g.bw,hh=g.bh;',
    '        if(dir.indexOf("e")>-1)w=g.bw+dx;',
    '        if(dir.indexOf("s")>-1)hh=g.bh+dy;',
    '        if(dir.indexOf("w")>-1){w=g.bw-dx;x=g.bx+dx;}',
    '        if(dir.indexOf("n")>-1){hh=g.bh-dy;y=g.by+dy;}',
    '        if(w<MINW){if(dir.indexOf("w")>-1)x=g.bx+g.bw-MINW;w=MINW;}',
    '        if(hh<MINH){if(dir.indexOf("n")>-1)y=g.by+g.bh-MINH;hh=MINH;}',
    '        if(x<0){w+=x;x=0;}if(y<0){hh+=y;y=0;}',
    '        if(x+w>100)w=100-x;if(y+hh>100)hh=100-y;',
    '        b.style.left=x.toFixed(2)+"%";b.style.top=y.toFixed(2)+"%";b.style.width=w.toFixed(2)+"%";b.style.height=hh.toFixed(2)+"%";',
    '        cstate(sl,b,false);',
    '      },function(){cguides(sl,false,false);saveSlide();});',
    '    });',
    '  });',
    '  b.addEventListener("pointerdown",function(ev){',
    '    if(!editMode||ev.target.classList.contains("xh"))return;',
    '    if(b.classList.contains("editing"))return;',
    '    selectX(b);',
    '    var g=geom(ev);',
    '    dragStart(ev,b,function(e){',
    '      b.style.left=Math.max(0,Math.min(100-g.bw,g.bx+(e.clientX-g.x0)/g.W*100)).toFixed(2)+"%";',
    '      b.style.top=Math.max(0,Math.min(100-g.bh,g.by+(e.clientY-g.y0)/g.H*100)).toFixed(2)+"%";',
    '      if(!e.altKey){var gr=b.getBoundingClientRect(),gs=sl.getBoundingClientRect(),gq=gdSnap(gr,gdSlideRects(sl,b),gs);var nx=parseFloat(b.style.left)+gq.dx/gs.width*100,ny=parseFloat(b.style.top)+gq.dy/gs.height*100;b.style.left=Math.max(0,Math.min(100-g.bw,nx)).toFixed(2)+"%";b.style.top=Math.max(0,Math.min(100-g.bh,ny)).toFixed(2)+"%";}else gdClear();',
    '    },function(){gdClear();cguides(sl,false,false);saveSlide();});',
    '  });',
    '  b.addEventListener("dblclick",function(){if(editMode)startEditX(b);});',
    '  sl.appendChild(b);return b;',
    '}',
    'function addBox(){',
    '  if(!editMode)return;',
    '  var b=mkBox(slides[cur],{x:30,y:30,w:34,h:26,t:"Ny text"});',
    '  selectX(b);startEditX(b);saveSlide();',
    '}',
    'function boxLabel(u){var h=u.querySelector(".box-hd,.sec");return h?h.textContent.trim():"";}',
    'function relayout(sl){',
    '  sl.querySelectorAll(".left-col").forEach(function(lc){var vis=[].filter.call(lc.querySelectorAll(".box"),function(b){return !b.classList.contains("hid");});lc.classList.toggle("hid",vis.length===0);lc.classList.toggle("one",vis.length===1);});',
    '  sl.querySelectorAll(".main3,.cols").forEach(function(m){var kids=[].filter.call(m.children,function(c){return !c.classList.contains("col-sep")&&!c.classList.contains("hid");});m.classList.toggle("onecol",kids.length<2);});',
    '}',
    'function delSel(){',
    '  if(!editMode)return;',
    '  var sl=slides[cur];',
    '  if(selX){selX.remove();selX=null;}',
    '  else if(selBox){selBox.classList.add("hid");selBox.classList.remove("esel");selBox=null;relayout(sl);fitSlide(sl);posSeps();}',
    '  else return;',
    '  saveSlide();updateTb();',
    '}',
    'function dupSel(){',
    '  if(!editMode||!selX)return;',
    '  var t=selX.querySelector(".xtxt"),fs=t.style.fontSize;',
    '  var b=mkBox(slides[cur],{x:Math.min(90,parseFloat(selX.style.left)+3),y:Math.min(90,parseFloat(selX.style.top)+3),w:parseFloat(selX.style.width),h:parseFloat(selX.style.height),lh:t.style.lineHeight,al:t.style.textAlign,t:t.innerHTML,fw:fs&&fs.indexOf("vw")>-1?parseFloat(fs):null});',
    '  selectX(b);saveSlide();',
    '}',
    'document.addEventListener("pointerdown",function(ev){',
    '  if(!editMode)return;',
    '  var t=ev.target;if(!t||!t.closest)return;',
    '  if(t.closest(".xbox")||t.closest("#edit-tb")||t.closest(".nav")||t.closest("#txov"))return;',
    '  var u=t.closest(".box,.full,.full-c");',
    '  if(u&&!t.closest(EDSEL)&&!t.closest(".grip")&&!t.closest(".drag-sep")){selectBox(u);return;}',
    '  if(u)return;',
    '  deselectAll();',
    '},true);',
    // Reset
    'function rstSlide(){var k=slides[cur].getAttribute("data-label")||String(cur);delete ED[k];try{localStorage.setItem(WKEY,JSON.stringify(ED));}catch(e){}(window.lbSync?window.lbSync(ED,true):Promise.resolve()).then(function(){location.reload();});}',
    'function rstAll(){ED={};try{localStorage.removeItem(WKEY);}catch(e){}(window.lbSync?window.lbSync(ED,true):Promise.resolve()).then(function(){location.reload();});}',
    // Update toolbar state
    'function updateTb(){',
    '  var fsv=document.getElementById("fs-val");',
    '  var gf=getFs();if(document.activeElement!==fsv)fsv.value=isNaN(gf)?"":Math.round(gf);',
    '  var hasBox=!!slides[cur].querySelector(".left-col");',
    '  var hasCol=!!slides[cur].querySelector(".main3,.cols");',
    '  var tb=document.getElementById("edit-tb");',
    '  var canFs=!!(selEl||selX||selBox);',
    '  tb.querySelector(\'[onclick="adjFs(-1)"]\').disabled=!canFs;',
    '  tb.querySelector(\'[onclick="adjFs(1)"]\').disabled=!canFs;',
    '  var alv=getAlign();["left","center","right"].forEach(function(k){var bt=document.getElementById("tb-al-"+k);if(bt){bt.disabled=!canFs;bt.style.background=(canFs&&alv===k)?"rgba(255,200,80,.35)":"";}});',
    '  var lhv=document.getElementById("lh-val"),lhm=document.getElementById("tb-lh-m"),lhp=document.getElementById("tb-lh-p"),canLh=lhTargets().length>0;if(lhm)lhm.disabled=!canLh;if(lhp)lhp.disabled=!canLh;if(lhv){var gl=canLh?getLh():NaN;lhv.textContent=isNaN(gl)?"–":gl.toFixed(1);}',
    '  var bd=document.getElementById("tb-del"),bp=document.getElementById("tb-dup");if(bd)bd.disabled=!(selX||selBox);if(bp)bp.disabled=!selX;',
    '  var tbB=document.getElementById("tb-b"),tbI=document.getElementById("tb-i"),tbU=document.getElementById("tb-u");',
    '  if(tbB)tbB.disabled=!selEl;if(tbI)tbI.disabled=!selEl;if(tbU)tbU.disabled=!selEl;',
    '  if(selEl){if(tbB)tbB.style.background=document.queryCommandState("bold")?"rgba(255,200,80,.35)":"";if(tbI)tbI.style.background=document.queryCommandState("italic")?"rgba(255,200,80,.35)":"";if(tbU)tbU.style.background=document.queryCommandState("underline")?"rgba(255,200,80,.35)":"";}',
    '  tb.querySelector(\'[onclick="adjBox(-1)"]\').disabled=!hasBox;',
    '  tb.querySelector(\'[onclick="adjBox(1)"]\').disabled=!hasBox;',
    '  tb.querySelector(\'[onclick="adjCol(-5)"]\').disabled=!hasCol;',
    '  tb.querySelector(\'[onclick="adjCol(5)"]\').disabled=!hasCol;',
    '  var canCol=!!(selEl||selX||selBox);document.querySelectorAll("#edit-tb .tc").forEach(function(b){b.disabled=!canCol;});document.querySelectorAll("#edit-tb .bgc").forEach(function(b){b.disabled=!(selX||selBox);});',
    '  posTx();',
    '}',
    // Store original content for change detection
    'document.querySelectorAll(EDSEL).forEach(function(el){el.setAttribute("data-orig",el.innerHTML);});',
    // Week selector — WEEKS_LIST är inbäddad direkt i HTML:en, ingen fetch behövs
    '(function(){',
    '  var sel=document.getElementById("week-sel");',
    '  if(!sel||!window.WEEKS_LIST||!WEEKS_LIST.length)return;',
    '  var slug=location.pathname.replace(/\\/$/,"").split("/").pop().replace(/\\.html$/,"");',
    '  WEEKS_LIST.forEach(function(w){',
    '    var opt=document.createElement("option");',
    '    var s=w.replace(/[^a-z0-9]/gi,"-").replace(/-+/g,"-").replace(/^-|-$/g,"").toLowerCase();',
    '    opt.value=s+".html";',
    '    opt.textContent=w;',
    '    if(s===slug||slug===""||slug==="index")opt.selected=true;',
    '    sel.appendChild(opt);',
    '  });',
    '  if(sel.options.length)sel.style.display="";',
    '})();',
    // --- Dra-och-släpp: radavdelare, kolumnavdelare och textstorlek (pekare = mus + touch) ---
    'function dragStart(ev,el,move,done){',
    '  ev.preventDefault();ev.stopPropagation();el.classList.add("dragging");var id=ev.pointerId;',
    '  try{el.setPointerCapture(id);}catch(e){}',
    '  function mv(e){move(e);}',
    '  function up(){el.classList.remove("dragging");el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);try{el.releasePointerCapture(id);}catch(e){}if(done)done();}',
    '  el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);',
    '}',
    'function posSeps(){document.querySelectorAll(".col-sep").forEach(function(s){var m=s.parentNode,a=m.children[0],b=m.children[1];if(!a||!b||!a.offsetWidth)return;s.style.left=((a.offsetLeft+a.offsetWidth+b.offsetLeft)/2-8)+"px";});}',
    'var txOv=null,txT=null;',
    'function txTarget(){',
    '  var t=null;',
    '  if(selEl&&selEl.matches(".txt,.spec-body"))t=selEl;',
    '  else if(selBox&&!selX)t=selBox.querySelector(".txt,.spec-body");',
    '  return t;',
    '}',
    'function pickCols(t){for(var c=1;c<=4;c++){t.style.columnCount=c;if(t.scrollWidth<=t.clientWidth+1&&t.scrollHeight<=t.clientHeight+1)break;}}',
    'function posTx(){',
    '  var t=editMode?txTarget():null;',
    '  if(!t||t.closest(".hid")||!t.offsetWidth){if(txOv)txOv.style.display="none";txT=null;return;}',
    '  var sl=slides[cur];',
    '  if(!txOv){',
    '    txOv=document.createElement("div");txOv.id="txov";',
    '    ["e","s","se"].forEach(function(d){var h=document.createElement("div");h.className="th th-"+d;h.title="Dra för att ändra textblockets storlek";txOv.appendChild(h);h.addEventListener("pointerdown",function(ev){if(editMode)resizeTx(ev,h,d);});});',
    '  }',
    '  if(txOv.parentNode!==sl)sl.appendChild(txOv);',
    '  var r=t.getBoundingClientRect(),sr=sl.getBoundingClientRect();',
    '  txT=t;txOv.style.display="block";',
    '  txOv.style.left=(r.left-sr.left)+"px";txOv.style.top=(r.top-sr.top)+"px";txOv.style.width=r.width+"px";txOv.style.height=r.height+"px";',
    '}',
    'function resizeTx(ev,h,dir){',
    '  var t=txT;if(!t)return;',
    '  var r0=t.getBoundingClientRect(),x0=ev.clientX,y0=ev.clientY,W=window.innerWidth||1;',
    '  var bx=t.closest(".box,.full,.full-c"),br=bx?bx.getBoundingClientRect():r0;',
    '  dragStart(ev,h,function(e){',
    '    if(dir.indexOf("e")>-1){var w=Math.max(80,Math.min(br.right-r0.left,r0.width+e.clientX-x0));t.style.width=(w/W*100).toFixed(2)+"vw";}',
    '    if(dir.indexOf("s")>-1){var hh=Math.max(40,Math.min(br.bottom-r0.top,r0.height+e.clientY-y0));t.style.height=(hh/W*100).toFixed(2)+"vw";t.style.flex="0 0 auto";t.style.columnFill="auto";}',
    '    if(t.style.height)pickCols(t);',
    '    posTx();',
    '  },function(){saveSlide();});',
    '}',
    'var _ps=posSeps;posSeps=function(){_ps();posTx();};',
    'var _set=set;set=function(n){_set(n);posSeps();};',
    'window.addEventListener("resize",posSeps);',
    // Rad: delar höjd mellan Warm-Up och Strength
    'document.querySelectorAll(".drag-sep").forEach(function(sep){',
    '  sep.addEventListener("pointerdown",function(ev){',
    '    if(!editMode)return;',
    '    var lc=sep.closest(".left-col");var bs=lc?lc.querySelectorAll(".box"):[];',
    '    if(bs.length<2)return;',
    '    var startY=ev.clientY,startG=parseFloat(bs[0].style.flex)||1,lcH=lc.offsetHeight;',
    '    dragStart(ev,sep,function(e){',
    '      var g=+(Math.max(0.25,Math.min(1.75,startG+(e.clientY-startY)/lcH*2)).toFixed(2));',
    '      bs[0].style.flex=g+" 1 0";bs[1].style.flex=(2-g)+" 1 0";',
    '    },function(){fitSlide(slides[cur]);saveSlide();});',
    '  });',
    '});',
    // Kolumn: delar bredd mellan vänster och höger
    'document.querySelectorAll(".main3,.cols").forEach(function(m){',
    '  var s=document.createElement("div");s.className="col-sep";s.title="Dra för att ändra bredd";m.appendChild(s);',
    '  s.addEventListener("pointerdown",function(ev){',
    '    if(!editMode)return;',
    '    dragStart(ev,s,function(e){',
    '      var r=m.getBoundingClientRect();var pct=Math.round(Math.max(25,Math.min(75,(e.clientX-r.left)/r.width*100)));',
    '      m.style.gridTemplateColumns=pct+"% "+(100-pct)+"%";posSeps();',
    '    },function(){fitSlide(slides[cur]);posSeps();saveSlide();});',
    '  });',
    '});',
    // Hörngrepp: dra för att ändra textstorleken i en hel ruta
    'document.querySelectorAll(".box,.full,.full-c").forEach(function(u){',
    '  var g=document.createElement("div");g.className="grip";g.title="Dra för att ändra textstorlek";u.appendChild(g);',
    '  g.addEventListener("pointerdown",function(ev){',
    '    if(!editMode)return;',
    '    var els=[].slice.call(u.querySelectorAll(EDSEL));',
    '    var base=els.map(function(el){return parseFloat(window.getComputedStyle(el).fontSize);});',
    '    var x0=ev.clientX,y0=ev.clientY,W=slides[cur].offsetWidth||1000;',
    '    dragStart(ev,g,function(e){',
    '      var f=Math.max(0.4,Math.min(3,1+((e.clientX-x0)+(e.clientY-y0))/(W*0.45)));',
    '      els.forEach(function(el,i){el.style.fontSize=(base[i]*f).toFixed(1)+"px";});',
    '    },function(){saveSlide();});',
    '  });',
    '});',
    // Kanthandtag på markerad ruta (Google Slides-lika)
    'function resizeUnit(ev,h,u,dir){',
    '  var m=u.closest(".main3,.cols"),lc=u.closest(".left-col");',
    '  var bs=lc?[].filter.call(lc.querySelectorAll(".box"),function(b){return !b.classList.contains("hid");}):[];',
    '  var doCol=/[ew]/.test(dir)&&!!m,doRow=/[ns]/.test(dir)&&bs.length>=2;',
    '  var y0=ev.clientY,g0=bs[0]?(parseFloat(bs[0].style.flex)||1):1,lcH=lc?lc.offsetHeight||1:1;',
    '  dragStart(ev,h,function(e){',
    '    if(doCol){var r=m.getBoundingClientRect();var pct=Math.round(Math.max(25,Math.min(75,(e.clientX-r.left)/r.width*100)));m.style.gridTemplateColumns=pct+"% "+(100-pct)+"%";posSeps();}',
    '    if(doRow){var g=+(Math.max(0.25,Math.min(1.75,g0+(e.clientY-y0)/lcH*2)).toFixed(2));bs[0].style.flex=g+" 1 0";bs[1].style.flex=(2-g)+" 1 0";}',
    '  },function(){fitSlide(slides[cur]);posSeps();saveSlide();});',
    '}',
    'document.querySelectorAll(".box,.full,.full-c").forEach(function(u){',
    '  var p=u.parentNode,dirs=[];',
    '  if(p.classList.contains("left-col")){var bx=p.querySelectorAll(".box");if(bx.length>=2){dirs=(u===bx[0])?["s","e"]:["n","e"];}}',
    '  else if(p.classList.contains("main3")){dirs=["w"];}',
    '  else if(p.classList.contains("cols")){var kids=[].filter.call(p.children,function(c){return c.classList.contains("box");});dirs=(u===kids[0])?["e"]:["w"];}',
    '  dirs.forEach(function(d){',
    '    var h=document.createElement("div");h.className="bh bh-"+d;h.title="Dra för att ändra storlek";u.appendChild(h);',
    '    h.addEventListener("pointerdown",function(ev){if(!editMode)return;resizeUnit(ev,h,u,d);});',
    '  });',
    '});',
    // Init
    'applyEdits();',
    '// ===== Timer per del =====',
    'var TM_PREP=10;',
    'function tmSecs(n,u){return +n*(/^m/i.test(u)?60:1);}',
    'function tmFmt(s){s=Math.max(0,Math.ceil(s-1e-9));var m=Math.floor(s/60),x=s%60;return (m<10?"0":"")+m+":"+(x<10?"0":"")+x;}',
    'function tmRounds(t,from){var r=t.slice(from||0).match(/(?:\\bx|×)\\s*(\\d+)/i);return r?+r[1]:0;}',
    'function tmCap(t){',
    '  var m=t.match(/(?:time\\s*cap|\\bcap\\b|\\bTC\\b)\\s*[:\\-–—]?\\s*(\\d+)(?::(\\d{2}))?\\s*(min\\w*|m\\b|\'|sec\\w*|s\\b)?/i);',
    '  if(!m)m=t.match(/(\\d+)()\\s*(min\\w*|m\\b|\')\\s*(?:time\\s*)?cap\\b/i);',
    '  if(!m)return 0;',
    '  var a=+m[1],b=m[2]?+m[2]:0,u=(m[3]||"min").toLowerCase();',
    '  if(m[2])return a*60+b;',
    '  return /^s/.test(u)?a:a*60;',
    '}',
    'function parseTimer(raw){',
    '  var t=(raw||"").replace(/\\u00a0/g," "),m,st=[],i;',
    '  var U="(sec(?:ond)?s?|s|min(?:ute)?s?|m)";',
    '  // Intervall: "30 sec on / 15 sec off x5"',
    '  m=t.match(new RegExp("(\\\\d+)\\\\s*"+U+"\\\\b\\\\s*(?:on|work)\\\\b\\\\s*[\\\\/,&+-]?\\\\s*(\\\\d+)\\\\s*"+U+"\\\\b\\\\s*(?:off|of|rest)\\\\b","i"));',
    '  if(m){',
    '    var w=tmSecs(m[1],m[2]),r=tmSecs(m[3],m[4]),after=t.slice(m.index+m[0].length);',
    '    var R=tmRounds(after,0);if(!R){var rr=t.match(/(\\d+)\\s*(?:rounds?|sets?|varv|omgångar)/i);R=rr?+rr[1]:(tmRounds(t,0)||1);}',
    '    for(i=1;i<=R;i++){st.push({n:"ARBETE",k:i,K:R,d:w,dir:"down",w:1});if(r>0&&i<R)st.push({n:"VILA",k:i,K:R,d:r,dir:"down"});}',
    '    return {stages:st,mode:"interval",label:m[1]+(/^m/i.test(m[2])?"m":"s")+" / "+m[3]+(/^m/i.test(m[4])?"m":"s")+" ×"+R};',
    '  }',
    '  // EMOM / E2M / E90S / Every 2 minutes',
    '  m=t.match(/\\bEMOM\\b/i);var per=0,ml=null;',
    '  if(m){per=60;ml=m;}',
    '  if(!per){m=t.match(/\\bE(\\d+)\\s*(M|S)\\b/i);if(m){per=tmSecs(m[1],m[2]);ml=m;}}',
    '  if(!per){m=t.match(new RegExp("\\\\bevery\\\\s+(\\\\d+)\\\\s*"+U+"\\\\b","i"));if(m){per=tmSecs(m[1],m[2]);ml=m;}}',
    '  if(per){',
    '    var K=tmRounds(t,ml.index+ml[0].length)||tmRounds(t,0);',
    '    if(!K){var mm=t.match(/(\\d+)\\s*min(?:ute)?s?\\b/i);K=mm?Math.max(1,Math.round(+mm[1]*60/per)):10;}',
    '    K=Math.min(K,200);',
    '    for(i=1;i<=K;i++)st.push({n:"RUNDA",k:i,K:K,d:per,dir:"down",w:1});',
    '    return {stages:st,mode:"every",label:(per===60?"EMOM":per%60===0?"E"+per/60+"M":"E"+per+"S")+" ×"+K+" · "+tmFmt(per*K)};',
    '  }',
    '  // AMRAP',
    '  m=t.match(/(\\d+)\\s*(?:min(?:ute)?s?|\')\\s*AMRAP/i)||t.match(/AMRAP\\s*(?:in|:|-)?\\s*(\\d+)\\s*min/i)||t.match(/AMRAP\\s*(\\d+)\\b/i);',
    '  if(m){var d=+m[1]*60;st.push({n:"AMRAP",d:d,dir:"down"});return {stages:st,mode:"amrap",label:"AMRAP "+tmFmt(d)};}',
    '  // For time',
    '  if(/\\bfor\\s+time\\b/i.test(t)){',
    '    var c=tmCap(t),cap=c||Infinity;',
    '    st.push({n:"FOR TIME",d:cap,dir:"up"});',
    '    return {stages:st,mode:"fortime",label:"FOR TIME"+(c?" · cap "+tmFmt(cap):"")};',
    '  }',
    '  // "In 20 minutes"',
    '  var re=/\\b(?:in|within|inom)\\s+(\\d+)(?::(\\d{2}))?\\s*(?:min(?:ute)?s?|minuter|\')?(?!\\d)/gi,tot=0,q;',
    '  while((m=re.exec(t))){if(!m[2]&&!/min|\'/i.test(m[0]))continue;q=m[2]?+m[1]*60+ +m[2]:+m[1]*60;st.push({n:"",d:q,dir:"down"});tot+=q;}',
    '  if(st.length){',
    '    if(st.length>1)st.forEach(function(s,j){s.n="DEL";s.k=j+1;s.K=st.length;});',
    '    return {stages:st,mode:"down",label:tmFmt(tot)+(st.length>1?" ("+st.length+" delar)":"")};',
    '  }',
    '  var c2=tmCap(t);st.push({n:"STOPPUR",d:c2||Infinity,dir:"up"});',
    '  return {stages:st,mode:"stopwatch",label:"STOPPUR"+(c2?" · cap "+tmFmt(c2):"")};',
    '}',
    'var tmAC=null,tmMix=null;',
    'function tmBeep(f,ms){try{if(!tmAC){tmAC=new (window.AudioContext||window.webkitAudioContext)();tmMix=tmAC.createDynamicsCompressor();tmMix.threshold.value=-8;tmMix.knee.value=4;tmMix.ratio.value=12;var mg=tmAC.createGain();mg.gain.value=0.31;tmMix.connect(mg);mg.connect(tmAC.destination);}if(tmAC.state==="suspended")tmAC.resume();if(ms<5)return;var t=tmAC.currentTime,d=ms/1000,g=tmAC.createGain();g.connect(tmMix);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.95,t+0.008);g.gain.setValueAtTime(0.95,t+Math.max(0.01,d-0.06));g.gain.exponentialRampToValueAtTime(0.001,t+d);[[ "square",f,0.55],["sawtooth",f*2,0.25],["sine",f/2,0.35]].forEach(function(p){var o=tmAC.createOscillator(),pg=tmAC.createGain();o.type=p[0];o.frequency.value=p[1];pg.gain.value=p[2];o.connect(pg);pg.connect(g);o.start(t);o.stop(t+d+0.03);});}catch(e){}}',
    'function tmSnd(k){if(k==="start")tmBeep(1568,260);else if(k==="count")tmBeep(1760,260);else if(k==="go")tmBeep(2349,1000);else if(k==="stage")tmBeep(2093,500);else if(k==="end")tmBeep(1760,1800);}',
    'function tmText(u){',
    '  var c=u.cloneNode(true);try{var oe=u.querySelectorAll("*"),ce=c.querySelectorAll("*");for(var q=0;q<oe.length&&q<ce.length;q++){var dp=getComputedStyle(oe[q]).display;if(dp&&dp!=="inline"&&dp!=="none"&&dp!=="contents"&&dp.indexOf("inline")<0&&dp.indexOf("table-cell")<0)ce[q].appendChild(document.createTextNode("\\n"));}}catch(e){}[].forEach.call(c.querySelectorAll(".tmr,.tm-x,.tm-ts,.tm-xhd,.tm-xbs,.bh,.th"),function(n){n.remove();});',
    '  [].forEach.call(c.querySelectorAll("br"),function(b){b.replaceWith(document.createTextNode("\\n"));});',
    '  [].forEach.call(c.querySelectorAll("div,p,h1,h2,h3,li"),function(b){b.appendChild(document.createTextNode("\\n"));});',
    '  return c.textContent;',
    '}',
    'function tmPick(sl){var xs=[].slice.call(sl.querySelectorAll(".xbox")),best=null,bl=-1;for(var k=0;k<xs.length;k++){var t=tmText(xs[k]);if(parseTimer(t).mode!=="stopwatch")return xs[k];if(t.length>bl){bl=t.length;best=xs[k];}}return best;}',
    'function tmUnits(){var out=[];[].forEach.call(document.querySelectorAll(".slide"),function(sl){var base=[].slice.call(sl.querySelectorAll(".box,.full,.full-c")).filter(function(u){return !u.classList.contains("hid");});if(base.length){base.forEach(function(u){out.push(u);});}else{var x=tmPick(sl);if(x)out.push(x);}});return out;}',
    'function tmFpos(u){var w=u.querySelector(".tmr");if(!w)return;var p=null;try{p=localStorage.getItem("lb-fpos");}catch(e){}var a=p?p.split(","):["1.5","2"];w.style.right=a[0]+"%";w.style.top=a[1]+"%";}',
    'function tmPos(u){var w=u.querySelector(".tmr"),a=u.getAttribute("data-tpos");if(!w)return;if(a){var p=a.split(",");w.style.right=p[0]+"%";w.style.top=p[1]+"%";}else{w.style.right="";w.style.top="";}var sc=parseFloat(u.getAttribute("data-tscale"));w.style.transform=(sc&&sc!==1)?"scale("+sc+")":"";u.style.setProperty("--tz",String(sc||1));if(u.classList.contains("tm-full"))tmFpos(u);}',
    'function tmScale(u,d){var c=parseFloat(u.getAttribute("data-tscale"))||1,n=Math.max(0.5,Math.min(3,Math.round((c+d)*100)/100));if(n===1)u.removeAttribute("data-tscale");else u.setAttribute("data-tscale",String(n));tmPos(u);if(u.classList.contains("tm-full"))tmFull(u,true);saveSlide();}',
    'function tmDrag(u,w){',
    '  var d=null;',
    '  w.addEventListener("pointerdown",function(e){if(e.button>0)return;w._mv=false;var ur=u.getBoundingClientRect(),wr=w.getBoundingClientRect();d={x:e.clientX,y:e.clientY,r:(ur.right-wr.right)/ur.width*100,t:(wr.top-ur.top)/ur.height*100,id:e.pointerId,on:false};});',
    '  w.addEventListener("pointermove",function(e){',
    '    if(!d)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;',
    '    if(!d.on){if(dx*dx+dy*dy<36)return;d.on=true;w._mv=true;w.classList.add("moving");try{w.setPointerCapture(d.id);}catch(x){}}',
    '    var ur=u.getBoundingClientRect(),wr=w.getBoundingClientRect();',
    '    var r,t;if(u.classList.contains("xbox")){var sr=u.closest(".slide").getBoundingClientRect();var rmn=(ur.right-sr.right)/ur.width*100,rmx=(ur.right-sr.left-wr.width)/ur.width*100,tmn=(sr.top-ur.top)/ur.height*100,tmx=(sr.bottom-wr.height-ur.top)/ur.height*100;r=Math.max(rmn,Math.min(rmx,Math.round((d.r-dx/ur.width*100)/2.5)*2.5));t=Math.max(tmn,Math.min(tmx,Math.round((d.t+dy/ur.height*100)/2.5)*2.5));}else{r=Math.max(0,Math.min(100-wr.width/ur.width*100,Math.round((d.r-dx/ur.width*100)/2.5)*2.5));t=Math.max(0,Math.min(100-wr.height/ur.height*100,Math.round((d.t+dy/ur.height*100)/2.5)*2.5));}',
    '    w.style.right=r.toFixed(2)+"%";w.style.top=t.toFixed(2)+"%";w._p=r.toFixed(2)+","+t.toFixed(2);',
    '  });',
    '  function up(){if(d&&d.on&&w._p){if(u.classList.contains("tm-full")){try{localStorage.setItem("lb-fpos",w._p);}catch(e){}}else{u.setAttribute("data-tpos",w._p);saveSlide();}}w.classList.remove("moving");d=null;}',
    '  w.addEventListener("pointerup",up);w.addEventListener("pointercancel",up);',
    '  w.addEventListener("click",function(e){if(w._mv){e.stopPropagation();e.preventDefault();w._mv=false;}},true);',
    '  [".tm-clk",".tm-sub"].forEach(function(q){w.querySelector(q).addEventListener("dblclick",function(){if(u.classList.contains("tm-full")){try{localStorage.removeItem("lb-fpos");}catch(e){}u.removeAttribute("data-tscale");tmPos(u);tmFull(u,true);return;}u.removeAttribute("data-tpos");u.removeAttribute("data-tscale");tmPos(u);saveSlide();});});',
    '  var xb=document.createElement("button");xb.className="tm-x";xb.type="button";xb.title="Stäng helskärm (Esc)";xb.textContent="✕";["pointerdown","mousedown","click","dblclick"].forEach(function(ev){xb.addEventListener(ev,function(e){e.stopPropagation();});});xb.addEventListener("click",function(){tmFull(u,false);});u.appendChild(xb);',
    '  var tz=document.createElement("div");tz.className="tm-ts";tz.innerHTML=\'<button type="button" class="tm-tz-m" title="Mindre text">A−</button><button type="button" class="tm-tz-v" title="Återställ textstorlek">100%</button><button type="button" class="tm-tz-p" title="Större text">A+</button>\';["pointerdown","mousedown","click","dblclick"].forEach(function(ev){tz.addEventListener(ev,function(e){e.stopPropagation();});});tz.querySelector(".tm-tz-m").addEventListener("click",function(){tmTsz(u,-0.1);});tz.querySelector(".tm-tz-p").addEventListener("click",function(){tmTsz(u,0.1);});tz.querySelector(".tm-tz-v").addEventListener("click",function(){tmTsz(u,null);});u.appendChild(tz);',
    '  w.querySelector(".tm-sm").addEventListener("click",function(){tmScale(u,-0.15);});',
    '  w.querySelector(".tm-lg").addEventListener("click",function(){tmScale(u,0.15);});',
    '}',
    'function tmOwn(u){var sl=u.closest(".slide");if(!sl||u.classList.contains("xbox"))return [];var us=[].filter.call(sl.querySelectorAll(".box,.full,.full-c"),function(b){return !b.classList.contains("hid");}),i=us.indexOf(u),n=us.length;return [].filter.call(sl.querySelectorAll(".xbox"),function(o){if(!(o.textContent||"").trim())return false;if(n<=1)return true;var c=(parseFloat(o.style.left)||0)+(parseFloat(o.style.width)||0)/2;return Math.min(n-1,Math.floor(c/(100/n)))===i;});}',
    'function tmParse0(u){var sl=u.closest(".slide"),lb=sl?(sl.getAttribute("data-label")||""):"",tx=tmText(u)+"\\n"+tmOwn(u).map(tmText).join("\\n"),club=/club series/i.test(lb);var r=club?null:parseTimer(tx);if(club||r.mode==="stopwatch"){var one=!sl||u.classList.contains("xbox")||sl.querySelectorAll(".box:not(.hid),.full:not(.hid),.full-c:not(.hid)").length<=1;var st=sl&&one?tmText(sl):tx;if(/for\\s*time/i.test(st)){var cc=tmCap(st);return {stages:[{n:"FOR TIME",d:cc||Infinity,dir:"up"}],mode:"fortime",label:"FOR TIME"+(cc?" · cap "+tmFmt(cc):"")};}if(club){var c3=tmCap(tx);return {stages:[{n:"STOPPUR",d:c3||Infinity,dir:"up"}],mode:"stopwatch",label:"STOPPUR"+(c3?" · cap "+tmFmt(c3):"")};}var hh=u.querySelector(".sec,.box-hd"),mm=/strength|styrka/i.test(hh?hh.textContent:"")&&tx.replace(/rest[^\\n]*/ig,"").match(/(\\d+)\\s*(?:min(?:ute)?s?|minuter)\\b/i);if(mm){var dd=+mm[1]*60;return {stages:[{n:"",d:dd,dir:"down"}],mode:"down",label:tmFmt(dd)};}}return r;}',
    'function tmWide(u){var W=window.innerWidth*0.012,els=u.querySelectorAll(".sec,.box-hd,.txt,.xtxt,.tm-xhd,.spec-hd,.spec-body,.club-body");for(var i=0;i<els.length;i++){var r=document.createRange();r.selectNodeContents(els[i]);var q=r.getClientRects();for(var k=0;k<q.length;k++){if(q[k].left<W-1||q[k].right>window.innerWidth-W+1)return true;}}return false;}',
'function tmParse(u){var p=tmParse0(u);if(!p||!p.stages||!p.stages.length)return p;var m=p.mode,ok=m==="amrap"||m==="fortime"||(m==="down"&&p.stages.length===1);p.ce=ok?1:0;if(!ok)return p;var s0=p.stages[0],orig=isFinite(s0.d)?s0.d:0;p.cv0=orig;var e=ED[tmK(u)],o=e&&e.tc&&e.tc[tmUi(u)];if(o!=null){var d=+o;if(m==="fortime"){s0.d=d>0?d:Infinity;p.label="FOR TIME"+(d>0?" · cap "+tmFmt(d):"");}else{s0.d=d;p.label=(m==="amrap"?"AMRAP ":"")+tmFmt(d);}p.cv=d;}else p.cv=orig;return p;}',
'function tmClash(u){var c=u.querySelector(".tmr");if(!c)return false;var a=c.getBoundingClientRect(),g=12;var els=u.querySelectorAll(".sec,.box-hd,.txt,.xtxt,.tm-xhd,.spec-hd,.spec-body,.club-body");for(var i=0;i<els.length;i++){var r=document.createRange();r.selectNodeContents(els[i]);var q=r.getClientRects();for(var k=0;k<q.length;k++){var b=q[k];if(b.width<2||b.height<2)continue;if(b.right>a.left-g&&b.left<a.right+g&&b.bottom>a.top-g&&b.top<a.bottom+g)return true;}}return false;}',
'function tmSelect(u,el){if(u._bsel&&u._bsel!==el)u._bsel.classList.remove("tm-bsel");u._bsel=el||null;if(el)el.classList.add("tm-bsel");tmBLabel(u);}',
'function tmBn(u,el){return [].indexOf.call(u.querySelectorAll(TM_DSEL),el);}',
'function tmBv(u,el){var e=ED[tmK(u)];return (e&&e.bz&&e.bz[tmUi(u)+":"+tmBn(u,el)])||1;}',
'function tmBLabel(u){tmBhU=u;tmBhPos();var b=u.querySelector(".tm-tz-v"),ts=u.querySelector(".tm-ts");if(!b||!ts)return;var el=u._bsel;if(el){b.textContent="Block "+Math.round(tmBv(u,el)*100)+"%";b.title="Återställ det markerade blocket. Klicka utanför blocken för att ändra hela delen.";ts.classList.add("blk");}else{ts.classList.remove("blk");var e=ED[tmK(u)],v=(e&&e.tz&&e.tz[tmUi(u)])||1;b.textContent=Math.round(v*100)+"%";b.title="Återställ textstorlek. Klicka på ett textblock för att ändra bara det.";}}',
'function tmBsz(u,el,d){var n=tmBn(u,el);if(n<0)return;var c=tmBv(u,el),v=d===null?1:Math.max(0.4,Math.min(3,Math.round((c+d)*100)/100));tmPut(u,"bz",tmUi(u)+":"+n,v===1?null:v);el._bz=v;el.style.transform=tmTf(el);tmBLabel(u);}',
'function tmBzApply(u){var ui=tmUi(u),e=ED[tmK(u)],bz=e&&e.bz;if(!bz)return;[].forEach.call(u.querySelectorAll(TM_DSEL),function(el,n){var v=bz[ui+":"+n];if(v){el._bz=v;el.style.transform=tmTf(el);}});}',
'function tmTf(el){return "translate("+(el._tx||0)+"px,"+(el._ty||0)+"px)"+(el._bz&&el._bz!==1?" scale("+el._bz+")":"");}',
'var tmBhEl=null,tmBhU=null,tmBd=null;',
'function tmBhPos(){var u=tmBhU,el=u&&u._bsel;if(!tmBhEl){if(!el)return;tmBhEl=document.createElement("div");tmBhEl.className="tm-bh";tmBhEl.title="Dra för att ändra textstorlek";document.body.appendChild(tmBhEl);tmBhEl.addEventListener("pointerdown",tmBhDown);tmBhEl.addEventListener("pointermove",tmBhMove);tmBhEl.addEventListener("pointerup",tmBhUp);tmBhEl.addEventListener("pointercancel",tmBhUp);}if(!el||!u.classList.contains("tm-full")||!document.body.contains(el)){tmBhEl.style.display="none";return;}var r=el.getBoundingClientRect(),x=Math.max(0,Math.min(window.innerWidth-28,r.right-14)),y=Math.max(0,Math.min(window.innerHeight-28,r.bottom-14));tmBhEl.style.display="block";tmBhEl.style.left=x+"px";tmBhEl.style.top=y+"px";}',
'function tmBhDown(e){var u=tmBhU,el=u&&u._bsel;if(!el)return;e.preventDefault();e.stopPropagation();var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;tmBd={u:u,el:el,cx:cx,cy:cy,d0:Math.max(20,Math.hypot(e.clientX-cx,e.clientY-cy)),v0:el._bz||1,c0:tmBv(u,el),v:el._bz||1};try{tmBhEl.setPointerCapture(e.pointerId);}catch(x){}}',
'function tmBhMove(e){if(!tmBd)return;var d=Math.hypot(e.clientX-tmBd.cx,e.clientY-tmBd.cy),v=Math.max(0.4,Math.min(3,tmBd.v0*d/tmBd.d0));tmBd.v=v;tmBd.el._bz=v;tmBd.el.style.transform=tmTf(tmBd.el);var l=tmBd.u.querySelector(".tm-tz-v");if(l)l.textContent="Block "+Math.round(v*100)+"%";tmBhPos();}',
'function tmBhUp(){if(!tmBd)return;var b=tmBd;tmBd=null;var v=Math.round(b.v*100)/100;tmBsz(b.u,b.el,v-b.c0);tmBhPos();}',
'window.addEventListener("resize",function(){tmBhPos();});',
'var TM_DSEL=".sec,.box-hd,.txt,.xtxt,.tm-xhd,.spec-hd,.spec-body,.club-body";',
'var tmTd=null,tmTmoved=false;',
'function tmTreset(u){[].forEach.call(u.querySelectorAll(TM_DSEL),function(e){if(e._tx||e._ty){e._tx=0;e._ty=0;}e._bz=0;e.style.transform="";e.classList.remove("tm-bsel");});u._bsel=null;tmBhU=u;tmBhPos();}',
'document.addEventListener("pointerdown",function(e){var t=e.target;if(!t.closest||document.body.classList.contains("edit-mode"))return;var u=t.closest(".tm-full");if(!u||t.closest(".tmr,.tm-x,.tm-ts,button"))return;var el=t.closest(TM_DSEL);if(!el||!u.contains(el)){tmSelect(u,null);return;}tmSelect(u,el);tmTd={el:el,x:e.clientX,y:e.clientY,ox:el._tx||0,oy:el._ty||0};tmTmoved=false;},true);',
'document.addEventListener("pointermove",function(e){if(!tmTd)return;var dx=e.clientX-tmTd.x,dy=e.clientY-tmTd.y;if(!tmTmoved&&Math.abs(dx)+Math.abs(dy)<5)return;tmTmoved=true;e.preventDefault();var el=tmTd.el;el._tx=tmTd.ox+dx;el._ty=tmTd.oy+dy;el.style.transform=tmTf(el);var gu=el.closest(".tm-full");if(gu&&!e.altKey){var gq=gdSnap(el.getBoundingClientRect(),gdRects(gu,el),{left:0,top:0,right:window.innerWidth,bottom:window.innerHeight});if(gq.dx||gq.dy){el._tx+=gq.dx;el._ty+=gq.dy;el.style.transform=tmTf(el);}}else gdClear();tmBhPos();},true);',
'document.addEventListener("pointerup",function(){gdClear();if(tmTd&&tmTmoved){var uu=tmTd.el.closest(".tm-full");if(uu)tmFpSave(uu,tmTd.el,false);}tmTd=null;tmBhPos();},true);',
'document.addEventListener("click",function(e){if(tmTmoved){tmTmoved=false;e.stopPropagation();e.preventDefault();}},true);',
'document.addEventListener("dblclick",function(e){var t=e.target;if(!t.closest||t.closest(".tmr"))return;var u=t.closest(".tm-full");if(!u)return;var el=t.closest(TM_DSEL);if(el){el._tx=0;el._ty=0;el.style.transform=tmTf(el);tmFpSave(u,el,true);}},true);',
'function tmK(u){var sl=u.closest(".slide");return sl.getAttribute("data-label")||String([].indexOf.call(slides,sl));}',
'function tmUi(u){var sl=u.closest(".slide"),us=tmUnits().filter(function(x){return x.closest(".slide")===sl;});return Math.max(0,us.indexOf(u));}',
'function tmPut(u,key,sub,val){var k=tmK(u),e=ED[k]||(ED[k]={}),o=e[key]||(e[key]={});if(val==null)delete o[sub];else o[sub]=val;if(!Object.keys(o).length)delete e[key];saveSlide();}',
'function tmTsz(u,d){if(u._bsel&&d!==0)return tmBsz(u,u._bsel,d);var ui=tmUi(u),e=ED[tmK(u)],c=(e&&e.tz&&e.tz[ui])||1,v=d===null?1:Math.max(0.5,Math.min(2.5,Math.round((c+d)*100)/100));if(d!==0)tmPut(u,"tz",ui,v===1?null:v);else v=c;if(v===1)u.style.removeProperty("--tsz");else u.style.setProperty("--tsz",String(v));var b=u.querySelector(".tm-tz-v");if(b)b.textContent=Math.round(v*100)+"%";if(u._bsel)tmBLabel(u);}',
'function tmFpApply(u){var ui=tmUi(u),e=ED[tmK(u)],fp=e&&e.fp;if(!fp)return;[].forEach.call(u.querySelectorAll(TM_DSEL),function(el,n){var p=fp[ui+":"+n];if(p){el._tx=p[0]*window.innerWidth/100;el._ty=p[1]*window.innerHeight/100;el.style.transform=tmTf(el);}});}',
'function tmFpSave(u,el,clear){var ui=tmUi(u),n=[].indexOf.call(u.querySelectorAll(TM_DSEL),el);if(n<0)return;tmPut(u,"fp",ui+":"+n,clear?null:[+(el._tx/window.innerWidth*100).toFixed(2),+(el._ty/window.innerHeight*100).toFixed(2)]);}',
'function tmFull(u,on){',
    '  if(!window.TM_FULL)return;',
    '  if(on){',
    '    var sl=u.closest(".slide");u.style.setProperty("--tmbg",getComputedStyle(sl).backgroundColor);',
    '    if(u.classList.contains("xbox")){var sl2=u.closest(".slide"),mt=parseFloat(u.style.top)||0,hb=null,hd=-1e9;[].forEach.call(sl2.querySelectorAll(".xbox"),function(o){if(o===u)return;var ot=parseFloat(o.style.top)||0,tx=(o.textContent||"").trim();if(tx&&ot<=mt&&ot>hd){hd=ot;hb=o;}});if(hb){var xh=document.createElement("div");xh.className="tm-xhd";xh.textContent=(hb.querySelector(".xtxt")||hb).textContent.trim();xh.style.color=getComputedStyle(hb.querySelector(".xtxt")||hb).color;u.insertBefore(xh,u.firstChild);}}',
    '    if(!u.classList.contains("xbox")&&!u.querySelector(".tm-xbs")){var xs=tmOwn(u);if(xs.length){var own=(u.textContent||"").replace(/\\s+/g,"").toLowerCase();xs.sort(function(a,b){return (parseFloat(a.style.left)||0)-(parseFloat(b.style.left)||0);});var wr=document.createElement("div");wr.className="tm-xbs";xs.forEach(function(o){var t=o.querySelector(".xtxt")||o,k=(t.textContent||"").replace(/\\s+/g,"").toLowerCase();if(!k||own.indexOf(k)>=0)return;var d=document.createElement("div");d.className="xtxt";d.innerHTML=t.innerHTML;d.style.color=getComputedStyle(t).color;wr.appendChild(d);});if(wr.children.length)u.appendChild(wr);}}',
    '    var cb=u.querySelector(".txt,.spec-body,.club-body,.xtxt"),ln=cb?(cb.innerText||cb.textContent).split("\\n").filter(function(x){return x.trim();}).length:0;u.classList.remove("tm-c2","tm-c3");if(ln>34)u.classList.add("tm-c3");else if(ln>15)u.classList.add("tm-c2");',
    '    if(!u.classList.contains("tm-full"))u._fit0=u.style.getPropertyValue("--fit");',
    '    u.classList.add("tm-full");document.body.classList.add("tm-fullon");tmFpos(u);',
    '    var f=6,n=0;u.style.removeProperty("--tsz");u.style.setProperty("--fit",f);',
    '    while((ovf(u)||tmWide(u))&&f>0.12&&n++<140){f=+(f-0.1).toFixed(2);u.style.setProperty("--fit",f);}',
    '    tmTsz(u,0);tmFpApply(u);tmBzApply(u);tmBLabel(u);',
    '  }else if(u.classList.contains("tm-full")){',
    '    u.classList.remove("tm-full");u.style.removeProperty("--tmbg");if(u._fit0)u.style.setProperty("--fit",u._fit0);else u.style.removeProperty("--fit");tmTreset(u);tmPos(u);[].forEach.call(u.querySelectorAll(".tm-xhd,.tm-xbs"),function(h){h.remove();});',
    '    if(!document.querySelector(".tm-full"))document.body.classList.remove("tm-fullon");',
    '    fitSlide(slides[cur]);',
    '  }',
    '}',
    'function tmState(u){return u._tm||(u._tm={run:false,acc:0,t0:0,started:false,key:"",done:false});}',
    'function tmBuild(u){',
    '  var w=u.querySelector(".tmr");if(w)return w;',
    '  w=document.createElement("div");w.className="tmr idle";',
    '  w.innerHTML=\'<div class="tm-top"><button class="tm-go" type="button"><span class="tm-ic">▶</span><span class="tm-lbl"></span></button>\'+\'<button class="tm-big" type="button" title="Förstora vyn utan att starta klockan">⤢</button><button class="tm-capb" type="button" title="Ändra tid / time cap">⏱</button></div>\'+\'<div class="tm-cap"><button type="button" data-d="-300">−5</button><button type="button" data-d="-60">−1</button><span class="tm-cv"></span><button type="button" data-d="60">+1</button><button type="button" data-d="300">+5</button><button type="button" data-d="x" title="Tillbaka till tiden i sliden">↺</button></div>\'+',
    '    \'<div class="tm-panel"><div class="tm-clk">00:00</div><div class="tm-sub"></div><div class="tm-btns"><button class="tm-sm" type="button" title="Mindre klocka">−</button><button class="tm-pp" type="button">⏸</button><button class="tm-rs" type="button">↺</button><button class="tm-lg" type="button" title="Större klocka">+</button></div></div>\';',
    '  ["pointerdown","mousedown","click","dblclick"].forEach(function(ev){w.addEventListener(ev,function(e){e.stopPropagation();});});',
    '  w.querySelector(".tm-go").addEventListener("click",function(){tmStart(u);});',
    '  w.querySelector(".tm-big").addEventListener("click",function(){[].forEach.call(document.querySelectorAll(".tm-full"),function(o){if(o!==u)tmFull(o,false);});tmFull(u,true);});',
    '  w.querySelector(".tm-pp").addEventListener("click",function(){tmToggle(u);});',
    '  w.querySelector(".tm-capb").addEventListener("click",function(){w.classList.toggle("capopen");});',
'  [].forEach.call(w.querySelectorAll(".tm-cap button"),function(b){b.addEventListener("click",function(){tmCapEd(u,b.getAttribute("data-d"));});});',
    '  w.querySelector(".tm-rs").addEventListener("click",function(){tmReset(u);});',
    '  u.appendChild(w);tmDrag(u,w);tmPos(u);return w;',
    '}',
    'function tmRefresh(){',
    '  tmUnits().forEach(function(u){',
    '    var w=tmBuild(u),s=tmState(u);',
    '    if(!s.started){var p=tmParse(u);u._tp=p;w.querySelector(".tm-lbl").textContent=p.label;w.querySelector(".tm-go").title="Klockan läser: "+tmText(u).replace(/\\s+/g," ").trim().slice(0,160);w.setAttribute("data-mode",p.mode);w.setAttribute("data-ce",p.ce?"1":"0");var cv=w.querySelector(".tm-cv");if(cv&&p.ce){var cc=p.cv||0;cv.textContent=(p.mode==="fortime"?"CAP ":p.mode==="amrap"?"AMRAP ":"TID ")+(cc?tmFmt(cc):"INGEN");cv.className="tm-cv"+(cc!==(p.cv0||0)?" ch":"");}}',
    '  });',
    '}',
    'function tmCapEd(u,d){var s=tmState(u);if(s.started)return;var p=tmParse(u);if(!p||!p.ce)return;var v=null;if(d!=="x"){v=(p.cv||0)+ +d;if(v<=0)v=p.mode==="fortime"?0:60;v=Math.min(7200,v);}tmPut(u,"tc",tmUi(u),v);tmRefresh();}',
    'function tmStart(u){',
    '  var s=tmState(u);s._unlocked=1;tmBeep(1,1);tmSnd("start");',
    '  u._tp=tmParse(u);',
    '  s.started=true;s.run=true;s.done=false;s.acc=0;s.t0=performance.now();s.key="";',
    '  [].forEach.call(document.querySelectorAll(".tm-full"),function(o){if(o!==u)tmFull(o,false);});',
    '  tmFull(u,true);',
    '  var w=u.querySelector(".tmr");w.classList.remove("idle");w.classList.remove("done");w.classList.remove("paused");',
    '  tmLoop();tmTick(u);',
    '}',
    'function tmToggle(u){',
    '  var s=tmState(u),w=u.querySelector(".tmr");if(s.done)return;',
    '  if(s.run){s.acc+=performance.now()-s.t0;s.run=false;w.classList.add("paused");w.querySelector(".tm-pp").textContent="▶";}',
    '  else{s.t0=performance.now();s.run=true;w.classList.remove("paused");w.querySelector(".tm-pp").textContent="⏸";tmLoop();}',
    '}',
    'function tmReset(u){',
    '  var s=tmState(u),w=u.querySelector(".tmr");',
    '  s.run=false;s.started=false;s.done=false;s.acc=0;s.key="";tmFull(u,false);',
    '  w.classList.add("idle");w.classList.remove("prep","done","paused","rest");w.querySelector(".tm-pp").textContent="⏸";',
    '  var p=tmParse(u);u._tp=p;w.querySelector(".tm-lbl").textContent=p.label;w.querySelector(".tm-go").title="Klockan läser: "+tmText(u).replace(/\\s+/g," ").trim().slice(0,160);w.setAttribute("data-mode",p.mode);',
    '}',
    'var tmIv=null;',
    'function tmLoop(){if(tmIv)return;tmIv=setInterval(function(){var any=false;tmUnits().forEach(function(u){var s=u._tm;if(s&&s.run){any=true;tmTick(u);}});if(!any){clearInterval(tmIv);tmIv=null;}},100);}',
    'function tmSet(el,v){if(el.textContent!==v)el.textContent=v;}',
    'function tmTick(u){',
    '  var s=u._tm,p=u._tp,w=u.querySelector(".tmr");if(!s||!p||!w)return;',
    '  var e=(s.acc+(s.run?performance.now()-s.t0:0))/1000,clk=w.querySelector(".tm-clk"),sub=w.querySelector(".tm-sub"),key,txt,lab,cls="",dir="down",val=0;',
    '  if(e<TM_PREP){',
    '    var rem=Math.ceil(TM_PREP-e);key="p"+rem;txt=String(rem);lab="";cls="prep";dir="down";val=TM_PREP-e;',
    '    if(s.key!==key&&rem<=3)tmSnd("count");',
    '  }else{',
    '    var x=e-TM_PREP,i=0,acc=0,st=p.stages,done=true;',
    '    for(i=0;i<st.length;i++){if(x<acc+st[i].d){done=false;break;}acc+=st[i].d;}',
    '    if(done){var ls=st[st.length-1],capd=ls&&ls.dir==="up"&&isFinite(ls.d);key="end";txt=capd?tmFmt(ls.d):"KLAR";lab=capd?"TIME CAP":"";cls="done";if(s.key!==key){tmSnd("end");s.run=false;s.done=true;setTimeout(function(){if(u._tm&&u._tm.done)tmReset(u);},2500);}}',
    '    else{',
    '      var g=st[i],loc=x-acc,sec;',
    '      dir=g.dir;if(g.dir==="down"){var left=g.d-loc;sec=Math.ceil(left);txt=tmFmt(left);val=left;}else{sec=Math.floor(loc);txt=tmFmt(loc);val=loc;}',
    '      key="s"+i+"_"+sec;',
    '      lab=g.n+(g.K?" "+g.k+"/"+g.K:"");',
    '      if(g.n==="VILA")cls="rest";',
    '      if(s.key!==key){',
    '        var ps=s.key.charAt(0)==="s"?parseInt(s.key.slice(1),10):-1;',
    '        if(ps!==i)tmSnd(ps===-1?"go":"stage");',
    '        else if(g.dir==="down"&&sec<=3&&sec>=1&&g.d>=5)tmSnd("count");',
    '      }',
    '    }',
    '  }',
    '  s.v={t:txt,l:lab,c:cls,d:dir,v:val,a:performance.now()};',
    '  if(s.key!==key){',
    '    s.key=key;tmSet(clk,txt);tmSet(sub,lab);',
    '    w.classList.toggle("prep",cls==="prep");w.classList.toggle("done",cls==="done");w.classList.toggle("rest",cls==="rest");',
    '  }',
    '}',
    'tmRefresh();',
    '["pointerdown","keydown"].forEach(function(ev){document.addEventListener(ev,function(){tmBeep(1,1);},{once:true});});',
    'resetHide();',
    'set(0);'
  ].join('\n');
}

// ============================================================================
// GOOGLE SLIDES-GENERATOR
// ============================================================================

function generateSlides_(days, weekLabel, destFolder) {
  var finalLabel = weekLabel;
  var counter = 2;
  while (destFolder.getFilesByName(finalLabel).hasNext()) {
    finalLabel = weekLabel + ' (' + counter + ')';
    counter++;
  }

  var srcFile = DriveApp.getFileById(TEMPLATE_PRES_ID);
  var newFile = srcFile.makeCopy(finalLabel, destFolder);
  var pres    = SlidesApp.openById(newFile.getId());
  var sw = pres.getPageWidth();
  var sh = pres.getPageHeight();

  var orig            = pres.getSlides();
  var mainTemplate    = orig[0];
  var hyroxTemplate   = orig[9];
  var genericTemplate = orig[3];
  var newSlides       = [];

  days.forEach(function(day) {
    if (day.strength.length > 0 || day.workout.length > 0) {
      var ms = buildMainSlide_(mainTemplate, day, false);
      addAccentStripe_(ms, C.mainAcc, sw, sh);
      newSlides.push(ms);
    }
    if (day.hyrox.length > 0) {
      var hs = buildHyroxSlide_(hyroxTemplate, day);
      hs.getBackground().setSolidFill(C.hyroxBg);
      addAccentStripe_(hs, C.hyroxAcc, sw, sh);
      newSlides.push(hs);
    }
    if (day.oly.length > 0) {
      var os = buildGenericSlide_(genericTemplate, day, day.oly, 'OLY', null);
      os.getBackground().setSolidFill(C.olyBg);
      addAccentStripe_(os, C.olyAcc, sw, sh);
      newSlides.push(os);
    }
    if (day.endurance.length > 0) {
      var es = buildGenericSlide_(genericTemplate, day, day.endurance, 'Endurance',
        {left:11.03, top:0, width:2.31, height:0.53, size:28});
      es.getBackground().setSolidFill(C.endurBg);
      addAccentStripe_(es, C.endurAcc, sw, sh);
      newSlides.push(es);
    }
    if (day.club.length > 0) {
      var cs = buildGenericSlide_(genericTemplate, day, day.club, 'Club Series Simulation',
        {left:9.74, top:0, width:3.73, height:0.44, size:22});
      cs.getBackground().setSolidFill(C.clubBg);
      addAccentStripe_(cs, C.clubAcc, sw, sh);
      newSlides.push(cs);
    }
  });

  newSlides.forEach(function(s) { s.move(pres.getSlides().length - 1); });
  orig.forEach(function(s) { s.remove(); });

  setAutofitAll_(pres.getId());

  var existed = finalLabel !== weekLabel;
  Logger.log('Slides klar: ' + newFile.getUrl());
  return {url: newFile.getUrl(), existed: existed};
}

function addAccentStripe_(slide, color, sw, sh) {
  var bot = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, 0, sh - 18, sw, 18);
  bot.getFill().setSolidFill(color);
  bot.getBorder().setTransparent();
  var top = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, 0, 0, sw, 6);
  top.getFill().setSolidFill(color);
  top.getBorder().setTransparent();
}

function buildMainSlide_(template, day, strengthIsWarmup) {
  var slide  = template.duplicate();
  slide.getBackground().setSolidFill(C.mainBg);
  var shapes      = slide.getShapes();
  var dayHeader   = shapes[0];
  var wodBox      = shapes[2];
  var strengthBox = shapes[3];
  var warmupBox   = shapes[4];

  setText_(dayHeader, [{text:dayLabel_(day.date), bold:true, size:24, color:WHITE}]);

  var haveWarmup   = day.warmup && day.warmup.length > 0;
  var haveStrength = day.strength.length > 0;

  if (haveWarmup) {
    setBoxLines_(warmupBox, buildLines_('Warm-Up', day.warmup, 28, 26, GREY, GREY, false));
    strengthBox.remove();
    resizeBox_(warmupBox, 0.27, 0.47, 5.42, 3.6);
    resizeBox_(wodBox, 5.69, 0.46, 7.53, 3.6);
  } else if (haveStrength) {
    setBoxLines_(strengthBox, buildLines_('Strength', day.strength, 32, 28, WHITE, ORANGE, true));
    warmupBox.remove();
  } else {
    strengthBox.remove();
    warmupBox.remove();
    resizeBox_(wodBox, 0.27, 0.46, 12.79, 6.7);
  }

  if (day.workout.length > 0) {
    setBoxLines_(wodBox, buildLines_('WOD', day.workout, 32, 28, WHITE, ORANGE, true));
  }
  return slide;
}

function buildHyroxSlide_(template, day) {
  var slide  = template.duplicate();
  var shapes = slide.getShapes();
  setText_(shapes[0], [{text:dayLabel_(day.date), bold:true, size:24, color:WHITE}]);
  setBoxLines_(shapes[2], buildLines_('WOD', day.hyrox, 27, 27, WHITE, WHITE, false));
  return slide;
}

function buildGenericSlide_(template, day, content, badgeText, badgeGeom) {
  var slide  = template.duplicate();
  var shapes = slide.getShapes();
  setText_(shapes[1], [{text:dayLabel_(day.date), bold:true, size:24, color:WHITE}]);
  setBoxLines_(shapes[0], buildLines_(null, content, 28, 28, WHITE, WHITE, false));
  var badgeSize = (badgeGeom && badgeGeom.size) || 30;
  setText_(shapes[3], [{text:badgeText, bold:true, size:badgeSize, color:WHITE}]);
  if (badgeGeom) resizeBox_(shapes[3], badgeGeom.left, badgeGeom.top, badgeGeom.width, badgeGeom.height);
  return slide;
}

// Kräver Google Slides API som Advanced Service
function setAutofitAll_(presentationId) {
  try {
    var pres     = Slides.Presentations.get(presentationId);
    var requests = [];
    (pres.slides || []).forEach(function(slide) {
      (slide.pageElements || []).forEach(function(el) {
        if (!el.shape) return;
        requests.push({updateShapeProperties:{
          objectId: el.objectId,
          shapeProperties:{autofit:{autofitType:'SHAPE_AUTOFIT'}},
          fields:'autofit.autofitType'
        }});
      });
    });
    if (requests.length === 0) return;
    for (var i = 0; i < requests.length; i += 500) {
      Slides.Presentations.batchUpdate({requests:requests.slice(i,i+500)}, presentationId);
    }
  } catch(e) {
    Logger.log('Autofit misslyckades: ' + e.message);
  }
}

function buildLines_(label, lines, labelSize, bodySize, plainColor, boldColor, useBoldColor) {
  var out = [];
  if (label) out.push({text:label, bold:true, size:labelSize, color:plainColor});
  lines.forEach(function(l) {
    out.push({text:l.text, bold:!!l.bold, size:bodySize, color:(useBoldColor&&l.bold)?boldColor:plainColor});
  });
  return out;
}

function setBoxLines_(shape, lines) { setText_(shape, lines); }

function setText_(shape, lines) {
  var tr = shape.getText();
  tr.setText(lines.map(function(l){return l.text;}).join('\n'));
  var paras = tr.getParagraphs();
  for (var i = 0; i < paras.length && i < lines.length; i++) {
    var style = paras[i].getRange().getTextStyle();
    style.setFontFamily('Arial').setFontSize(lines[i].size)
      .setBold(!!lines[i].bold).setForegroundColor(lines[i].color);
  }
}

function resizeBox_(shape, leftIn, topIn, widthIn, heightIn) {
  var PT = 72;
  shape.setLeft(leftIn*PT).setTop(topIn*PT).setWidth(widthIn*PT).setHeight(heightIn*PT);
}

// ============================================================================
// GEMENSAMMA HJÄLPFUNKTIONER
// ============================================================================

function dayLabel_(date) {
  return SWE_DAYS[date.getDay()] + ' ' + date.getDate() + '/' + (date.getMonth()+1);
}

function nextMonday_(from) {
  var d   = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  var day = d.getDay();
  var diff = (8 - day) % 7;
  if (diff === 0) diff = 7;
  d.setDate(d.getDate() + diff);
  return d;
}

function isoWeekNumber_(date) {
  var d      = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  var dayNum = (d.getUTCDay()+6)%7;
  d.setUTCDate(d.getUTCDate()-dayNum+3);
  var firstThursday = new Date(Date.UTC(d.getUTCFullYear(),0,4));
  var fdn = (firstThursday.getUTCDay()+6)%7;
  firstThursday.setUTCDate(firstThursday.getUTCDate()-fdn+3);
  return 1+Math.round((d-firstThursday)/(7*24*3600*1000));
}

function getOrCreateMonthFolder_(date) {
  var monthName = SWE_MONTHS[date.getMonth()];
  var main = DriveApp.getFolderById(MAIN_FOLDER_ID);
  var it   = main.getFolders();
  while (it.hasNext()) {
    var f = it.next();
    if (f.getName().toLowerCase().indexOf(monthName.toLowerCase())>=0) return f;
  }
  return main.createFolder((date.getMonth()+1) + '. Presentationer ' + monthName);
}

function getWeekData_(mondayIso) {
  var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet not found: ' + SHEET_NAME);
  var range = sheet.getDataRange();
  var vals  = range.getValues();
  var rich  = range.getRichTextValues();
  var hdrs  = vals[0].map(function(h){return (h+'').toLowerCase().trim();});

  var idx = function(name,fb){var i=hdrs.indexOf(name);return i>=0?i:fb;};
  var dateIdx  = idx('date',1);
  var warmIdx  = idx('warm-up', idx('warmup', idx('warm up', -1)));
  var strIdx   = idx('strength',2);
  var wodIdx   = idx('workout',3);
  var clubIdx  = idx('club series simulation',4);
  var hyroxIdx = idx('hyrox',5);
  var endurIdx = hdrs.findIndex(function(h){return h.indexOf('endurance')>=0;});
  if (endurIdx<0) endurIdx=6;
  var olyIdx = idx('oly',7);

  var tz    = Session.getScriptTimeZone();
  var byIso = {};
  for (var r=1; r<vals.length; r++) {
    var d = vals[r][dateIdx];
    if (!d) continue;
    var date = (d instanceof Date)?d:new Date(d);
    if (isNaN(date.getTime())) continue;
    byIso[Utilities.formatDate(date,tz,'yyyy-MM-dd')]={row:r,date:date};
  }

  var monday = new Date(mondayIso+'T00:00:00');
  var out=[];
  for (var i=0; i<7; i++) {
    var d2  = new Date(monday);
    d2.setDate(monday.getDate()+i);
    var iso = Utilities.formatDate(d2,tz,'yyyy-MM-dd');
    var hit = byIso[iso];
    if (!hit) { out.push({date:d2,warmup:[],strength:[],workout:[],club:[],hyrox:[],endurance:[],oly:[]}); continue; }
    var richRow = rich[hit.row];
    out.push({
      date:      d2,
      warmup:    warmIdx >= 0 ? cellLines_(richRow[warmIdx]) : [],
      strength:  cellLines_(richRow[strIdx]),
      workout:   cellLines_(richRow[wodIdx]),
      club:      cellLines_(richRow[clubIdx]),
      hyrox:     cellLines_(richRow[hyroxIdx]),
      endurance: cellLines_(richRow[endurIdx]),
      oly:       cellLines_(richRow[olyIdx])
    });
  }
  return out;
}

function cellLines_(richCell) {
  if (!richCell) return [];
  var text=richCell.getText();
  if (!text) return [];
  var runs;
  try{runs=richCell.getRuns();}catch(e){runs=null;}
  if (!runs||runs.length===0) {
    return text.split('\n').filter(function(l){return l.length>0;})
      .map(function(l){return{text:l,bold:false};});
  }
  var lines=[],curText='',curBold=false,curItalic=false;
  runs.forEach(function(run){
    var t=run.getText(),style=run.getTextStyle();
    var bold=!!(style&&style.isBold&&style.isBold());
    var italic=!!(style&&style.isItalic&&style.isItalic());
    var parts=t.split('\n');
    for (var p=0;p<parts.length;p++) {
      if (p>0){lines.push({text:curText,bold:curBold,italic:curItalic});curText='';curBold=false;curItalic=false;}
      curText+=parts[p];
      curBold=curBold||(bold&&parts[p].length>0);
      curItalic=curItalic||(italic&&parts[p].length>0);
    }
  });
  lines.push({text:curText,bold:curBold,italic:curItalic});
  return lines.filter(function(l){return l.text.length>0;});
}

