# Budget Verification · CAMT Navigator (Figma-faithful prototype)

หน้าจอทุกหน้าเรนเดอร์จากข้อมูลโหนดของไฟล์ Figma โดยตรง (ตำแหน่ง สี ฟอนต์ ขนาด มุมโค้ง เงา เหมือนฟิก) ไม่มีการปรับดีไซน์
การเชื่อมปุ่มใช้ prototype reactions ของ Figma.

- `frames/*.js` — dump ของแต่ละเฟรม (20 เฟรม) จาก Figma (`tools/merge.py` รวมไฟล์)
- `js/figma-render.js` — แปลงโหนด → DOM แบบ absolute
- `js/app.js` — router (`#/<frameId>`), popup/modal (Return to M1, แก้ไขกรอบงบ, Urgency dropdown)

เปิดด้วย `python3 -m http.server` แล้วไปที่ `http://localhost:8000/`
