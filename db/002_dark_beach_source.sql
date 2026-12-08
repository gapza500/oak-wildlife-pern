-- Separate the evidence for the 2566 nest totals from the visitor-lighting guidance.
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT
  id,
  'สถานภาพเต่าทะเล พ.ศ. 2566 โดย ทช.',
  'https://km.dmcr.go.th/c_6/d_19826',
  NULL,
  NULL,
  'ต้นทางตัวเลข 799 รังรวมทุกชนิด และเต่ามะเฟือง 14 รังในปีงบประมาณเดียวกัน; เป็นจำนวนรังที่พบ ไม่ใช่จำนวนตัว'
FROM exhibits
WHERE slug = 'dark-beach'
  AND NOT EXISTS (
    SELECT 1
    FROM exhibit_sources
    WHERE url = 'https://km.dmcr.go.th/c_6/d_19826'
  );
