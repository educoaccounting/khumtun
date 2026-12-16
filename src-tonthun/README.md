# ไฟล์ต้นฉบับ แอปต้นทุนผลิตต่อชิ้น by EDUCO ACCOUNTING

- `engine.js` ส่วนคำนวณ (ต้นทุนช่วง ถัวเฉลี่ย/FIFO ของเสีย หน่วยเพิ่ม งานสั่งทำ ผลิตภัณฑ์ร่วม วัตถุดิบ)
- `app.js` หน้าจอ 9 ขั้น ตัวอย่าง 4 แบบ หน้าบันทึกข้อมูล ตัวเขียนไฟล์ Excel
- `shell.html` โครงหน้าและ CSS มีจุด `%%ENGINE%%` กับ `%%APP%%` ไว้ให้ build.py เติมโค้ด
- `build.py` รวมเป็นไฟล์เดียว แล้วเขียนทับ `../tonthun/index.html`
- `test.js` ทดสอบส่วนคำนวณกับโจทย์ที่คิดมือ และตัวอย่างคุกกี้ 4 แบบ

## ขั้นตอนแก้แอป
1. แก้ `engine.js` / `app.js` / `shell.html`
2. `node test.js` ต้องได้ ALL PASS
3. `python build.py`
4. commit แล้ว push ทั้งโฟลเดอร์นี้และ `tonthun/index.html`

ห้ามแก้ `tonthun/index.html` ตรงๆ เพราะจะถูกเขียนทับตอน build
