export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  // รับทั้ง paymentId และ recipient ที่หน้าเว็บสุ่มส่งมา
  const { paymentId, recipient } = req.body;

  if (!paymentId) {
    return res.status(400).json({ error: "ไม่พบ paymentId" });
  }

  // บันทึก Log ลงในระบบของ Vercel (ดูย้อนหลังได้ในแท็บ Logs ของ Vercel)
  console.log(`[APPROVE] Payment ID: ${paymentId} | กระเป๋าปลายทางที่สุ่มได้: ${recipient || "ไม่ได้ระบุ"}`);

  try {
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${process.env.PI_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    // ส่งข้อมูลจาก Pi API กลับไปพร้อมแนบข้อมูลกระเป๋าปลายทางที่บันทึกไว้
    return res.status(response.status).json({
      ...data,
      simulatedRecipient: recipient || null,
    });
  } catch (error) {
    console.error("[APPROVE ERROR]:", error);
    return res.status(500).json({ error: error.message });
  }
}
