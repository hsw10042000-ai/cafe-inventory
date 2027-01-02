// 카페 재고 체크 - 공유 저장 서버 (Google Apps Script)
// 구글 스프레드시트 > 확장 프로그램 > Apps Script 에 이 내용을 통째로 붙여넣고,
// 아래 CODE를 직원들과 나눌 매장 코드로 바꾼 뒤 "웹 앱"으로 배포하세요.
// (매장 코드는 GitHub에 올리지 말고 여기에만 적으세요)

const CODE = '여기에-매장코드';

function doPost(e) {
  return out(handle(JSON.parse(e.postData.contents)));
}
function doGet() {
  return out({ ok: true, msg: '카페 재고 체크 서버가 동작 중이에요' });
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function sh(name) {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

// 시트에서 수식으로 해석되지 않게
function safe(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function handle(p) {
  if (String(p.code || '') !== CODE) return { ok: false, err: 'code' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cell = sh('data').getRange('A1');
    const raw = cell.getValue();
    const d = raw ? JSON.parse(raw) : { cur: {}, last: {}, mgr: '', staff: '', date: '', rev: 0 };
    const ops = p.ops || [];
    let w = false, saveReq = false;
    d.req = d.req || [];

    ops.forEach(o => {
      if (o.op === 'reset') { d.cur = {}; d.date = o.date || ''; w = true; }
      if (o.op === 'last') { Object.assign(d.last, o.last || {}); w = true; }
      // 수정 요청: 같은 id면 완료 표시만 갱신. 최근 50건 보관, 새 요청은 '요청' 시트에도 남김
      if (o.op === 'req' && o.r && o.r.id) {
        const old = d.req.filter(x => x.id === o.r.id)[0];
        if (old) old.done = !!o.r.done;
        else {
          const r = { id: String(o.r.id), date: String(o.r.date || ''), name: String(o.r.name || '').slice(0, 20), text: String(o.r.text || '').slice(0, 300), done: !!o.r.done };
          d.req = d.req.concat(r).slice(-50);
          sh('요청').appendRow([new Date(), safe(r.name), safe(r.text)]);
        }
        saveReq = true;
      }
      if (o.op === 'seed' && !d.rev) {
        d.cur = o.cur || {}; d.last = o.last || {};
        d.mgr = o.mgr || ''; d.staff = o.staff || ''; d.date = o.date || ''; w = true;
      }
    });

    const c = p.cur || {};
    for (const k in c) {
      if (c[k] == null) delete d.cur[k]; else d.cur[k] = String(c[k]);
      w = true;
    }
    const m = p.meta || {};
    ['mgr', 'staff', 'date'].forEach(k => { if (k in m) { d[k] = String(m[k]); w = true; } });

    ops.forEach(o => {
      if (o.op === 'commit') {
        Object.assign(d.last, d.cur); w = true;
        if (o.text) sh('기록').appendRow([new Date(), d.date, d.mgr, d.staff, o.text]);
      }
    });

    // 요청만 바뀐 경우에는 rev를 올리지 않음 (rev 0이면 폰의 기존 재고값을 처음 한 번 올림)
    if (w) d.rev = (d.rev || 0) + 1;
    if (w || saveReq) cell.setValue(JSON.stringify(d));
    return { ok: true, st: d };
  } finally {
    lock.releaseLock();
  }
}
