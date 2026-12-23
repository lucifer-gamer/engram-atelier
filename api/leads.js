export async function POST(request) {
    try {
        const payload = await request.json();
        const webhookUrl = (process.env.ENGRAM_WEBHOOK_URL || '').trim();
        if (webhookUrl) {
            await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).catch(() => {});
        }
        console.log('[ENGRAM ORDER]', payload.refId, payload.name, payload.totalINR);
        return Response.json({ ok: true, refId: payload.refId || 'ENG-ORDER' });
    } catch (err) {
        return Response.json({ ok: false, error: String(err) }, { status: 400 });
    }
}
