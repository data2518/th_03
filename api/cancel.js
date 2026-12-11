export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { paymentId } = req.body || {};
  if (!paymentId) return res.status(400).json({ error: "ไม่พบ paymentId" });

  const apiKey = (process.env.PI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  if (!apiKey) return res.status(500).json({ error: "PI_API_KEY ไม่มีค่า" });

  try {
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/cancel`, {
      method: "POST",
      headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
    });
    const text = await response.text();
    console.log(`[CANCEL RESULT] status=${response.status} body=${text}`);

    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    return res.status(response.status).json(data);
  } catch (error) {
    console.error("[CANCEL ERROR]:", error);
    return res.status(500).json({ error: error.message });
  }
}
