const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
  method: "POST",
  headers: {
    Authorization: `Key ${process.env.PI_API_KEY}`,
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
