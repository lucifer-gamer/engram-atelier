export function GET() {
    const keyId = (process.env.ENGRAM_RAZORPAY_KEY_ID || '').trim();
    return Response.json({ ok: true, razorpayKeyId: keyId });
}
