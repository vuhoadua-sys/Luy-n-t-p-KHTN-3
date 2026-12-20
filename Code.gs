/**
 * HỘP QUÀ TRI THỨC – KHTN 3
 * 1) Mở https://script.google.com/ bằng tài khoản Google của giáo viên.
 * 2) Tạo dự án mới, dán toàn bộ mã này vào Code.gs.
 * 3) Chạy hàm setup() một lần và cấp quyền. Xem Execution log để lấy link Sheet.
 * 4) Deploy > New deployment > Web app:
 *    Execute as: Me
 *    Who has access: Anyone
 * 5) Copy URL kết thúc bằng /exec, dán vào SUBMIT_URL trong script.js.
 * 6) Cập nhật lại website sau khi đã dán URL.
 */
const PROP_KEY = "KHTN3_SPREADSHEET_ID";
function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(PROP_KEY);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { id = null; }
  }
  if (!id) {
    ss = SpreadsheetApp.create("Thống kê game Giáng sinh – Ôn tập KHTN 3");
    props.setProperty(PROP_KEY, ss.getId());
  }
  let sh = ss.getSheetByName("KetQua");
  if (!sh) sh = ss.insertSheet("KetQua");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Thời điểm nộp","Họ và tên","Lớp","Điểm","Số câu đúng","Số câu sai","Hết giờ","Tổng câu","Thời gian (giây)","Chi tiết từng câu"]);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,10).setFontWeight("bold").setBackground("#d9ead3");
  }
  Logger.log("ĐÃ TẠO GOOGLE SHEET: " + ss.getUrl());
  return ss.getUrl();
}
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    if (!data.name || !data.className || typeof data.score !== "number") {
      return json_({ok:false,message:"Thiếu thông tin bắt buộc"});
    }
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(PROP_KEY));
    const sh = ss.getSheetByName("KetQua");
    const details = (data.details || []).map(x => `C${x.question}:${x.result}(${x.points})`).join("; ");
    sh.appendRow([new Date(),String(data.name).slice(0,80),String(data.className).slice(0,20),data.score,data.correct||0,data.wrong||0,data.timedOut||0,data.total||26,data.durationSeconds||0,details]);
    return json_({ok:true});
  } catch (err) {
    return json_({ok:false,message:String(err)});
  }
}
function doGet(e) {
  const callback = (e && e.parameter && e.parameter.callback) || "";
  if (!e || !e.parameter || e.parameter.action !== "leaderboard") return json_({ok:true,message:"KHTN3 game endpoint"});
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(PROP_KEY));
  const sh = ss.getSheetByName("KetQua");
  const values = sh.getDataRange().getValues();
  const rows = values.slice(1).filter(r => r[1]).map(r => ({
    name:String(r[1]), className:String(r[2]), score:Number(r[3])||0, durationSeconds:Number(r[8])||0
  })).sort((a,b)=>b.score-a.score || a.durationSeconds-b.durationSeconds).slice(0,100);
  const out = JSON.stringify({rows});
  if (callback && /^[A-Za-z0-9_$]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + out + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return json_({rows});
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
