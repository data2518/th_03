export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  // รับค่า paymentId, txid และ recipient จากหน้าเว็บ
  const { paymentId, txid, recipient } = req.body;

  // ตรวจสอบความครบถ้วนของข้อมูลจำเป็น
  if (!paymentId || !txid) {
    return res.status(400).json({ error: "ข้อมูล paymentId หรือ txid ไม่ครบถ้วน" });
  }

  // บันทึก Log ลงในระบบของ Vercel (ตรวจสอบย้อนหลังได้ในแท็บ Logs)
  console.log(`[COMPLETE] Payment ID: ${paymentId} | TXID: ${txid} | กระเป๋าปลายทางที่สุ่มได้: ${recipient || "ไม่ได้ระบุ"}`);

  try {
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${process.env.PI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ txid }),
    });

    const data = await response.json();

    // ส่งข้อมูลจาก Pi API กลับไปพร้อมแนบข้อมูลกระเป๋าปลายทางที่บันทึกไว้
    return res.status(response.status).json({
      ...data,
      simulatedRecipient: recipient || null,
    });
  } catch (error) {
    console.error("[COMPLETE ERROR]:", error);
    return res.status(500).json({ error: error.message });
  }
}
