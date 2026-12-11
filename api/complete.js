export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { paymentId, txid, recipient } = req.body || {};
  if (!paymentId || !txid) {
    console.log(`[COMPLETE REJECT] paymentId=${paymentId} txid=${txid}`);
    return res.status(400).json({ error: "ข้อมูล paymentId หรือ txid ไม่ครบถ้วน" });
  }

  const apiKey = (process.env.PI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  if (!apiKey) return res.status(500).json({ error: "PI_API_KEY ไม่มีค่า" });

  console.log(`[COMPLETE] paymentId=${paymentId} txid=${txid}`);

  try {
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
      method: "POST",
      headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ txid }),
    });

    const text = await response.text();
    console.log(`[COMPLETE RESULT] status=${response.status} body=${text}`);

    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    // ถ้า Pi บอกว่ารายการนี้ปิดไปแล้ว ให้ตอบ 200 เพื่อให้ SDK หยุดเรียกซ้ำ
    // (เป็นข้อสันนิษฐาน: ดูข้อความจริงใน log แล้วปรับเงื่อนไขได้)
    if (!response.ok && /already.*complet|already_completed/i.test(text)) {
      return res.status(200).json({ ...data, note: "รายการนี้ปิดไปแล้ว" });
    }

    return res.status(response.status).json({ ...data, simulatedRecipient: recipient || null });
  } catch (error) {
    console.error("[COMPLETE ERROR]:", error);
    return res.status(500).json({ error: error.message });
  }
}
