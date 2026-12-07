// ตรวจรหัส ADMIN_KEY ของ /admin/backup
//
// ส่งรหัสทาง header "X-Admin-Key" (bin/backup-db.sh ทำให้แล้ว) — ไม่ใส่ใน URL
// เพราะ URL เต็ม (รวม ?key=...) มักถูกเก็บลง log ของ proxy / แพลตฟอร์ม รหัสจะหลุดไปอยู่ในนั้น
//
// ?key=... ยังรับอยู่ชั่วคราว ให้ backup-db.sh รุ่นเก่าในเครื่องที่ยังไม่ได้ git pull ใช้ต่อได้
// แต่เตือนใน log ทุกครั้ง ให้อัปเดตสคริปต์
const crypto = require('crypto');

// เทียบแบบใช้เวลาเท่ากัน — กันการเดารหัสทีละตัวจากเวลาที่ตอบกลับ
function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// คืน { ok, via } — via บอกว่ารหัสมาทางไหน ('header' | 'query' | null)
function checkAdminKey(req, expected) {
  if (!expected) return { ok: false, via: null }; // ไม่ตั้ง ADMIN_KEY = ปิด endpoint นี้
  const header = req.get ? req.get('x-admin-key') : req.headers?.['x-admin-key'];
  if (header) return { ok: safeEqual(header, expected), via: 'header' };
  const query = req.query?.key;
  if (query) return { ok: safeEqual(query, expected), via: 'query' };
  return { ok: false, via: null };
}

module.exports = { checkAdminKey, safeEqual };
