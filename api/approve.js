module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { paymentId } = req.body;
  const r = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
    method: "POST",
    headers: { Authorization: `Key ${process.env.PI_API_KEY}` }
  });
  res.status(r.status).json(await r.json());
};
