export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { paymentId, recipient } = req.body;
  if (!paymentId) return res.status(400).json({ error: "ไม่พบ paymentId" });

  console.log(`[APPROVE] Payment ID: ${paymentId}`);

  // ล้างช่องว่าง/ขึ้นบรรทัดใหม่/เครื่องหมายคำพูดที่อาจติดมากับค่า PI_API_KEY
  const apiKey = (process.env.PI_API_KEY || "").trim().replace(/^["']|["']$/g, "");

  // เช็กค่า key โดยไม่เปิดเผยตัว key (ลบบรรทัดนี้ได้เมื่อแก้เสร็จ)
  console.log(`[KEY CHECK] length=${apiKey.length}`);

  if (!apiKey) {
    console.error("[APPROVE ERROR]: PI_API_KEY ไม่มีค่า (ยังไม่ได้ตั้งใน Vercel หรือยังไม่ได้ Redeploy)");
    return res.status(500).json({ error: "PI_API_KEY ไม่มีค่าบนเซิร์ฟเวอร์" });
  }

  try {
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const text = await response.text();
    console.log(`[APPROVE RESULT] status=${response.status} body=${text}`);

    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    return res.status(response.status).json({
      ...data,
      simulatedRecipient: recipient || null,
    });
  } catch (error) {
    console.error("[APPROVE ERROR]:", error);
    return res.status(500).json({ error: error.message });
  }
}
