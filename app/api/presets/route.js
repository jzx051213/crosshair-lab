import { NextResponse } from 'next/server';
import { listCrosshairs, createCrosshair, supabaseReady } from '@/lib/supabase';
import { DEFAULT_CONFIG } from '@/lib/presets';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!supabaseReady) {
    return NextResponse.json({ configured: false, items: [] });
  }
  try {
    const items = await listCrosshairs(30);
    return NextResponse.json({ configured: true, items });
  } catch (error) {
    return NextResponse.json({ configured: true, items: [], error: String(error.message) }, { status: 200 });
  }
}

export async function POST(request) {
  if (!supabaseReady) {
    return NextResponse.json(
      { ok: false, error: '未配置 Supabase，当前只能保存在本机浏览器。' },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体不是合法 JSON' }, { status: 400 });
  }

  const name = String(body?.name || '').trim().slice(0, 40);
  const game = String(body?.game || '通用').slice(0, 24);
  const incoming = body?.config;

  if (name.length < 2) {
    return NextResponse.json({ ok: false, error: '名字至少 2 个字符' }, { status: 400 });
  }
  if (!incoming || typeof incoming !== 'object') {
    return NextResponse.json({ ok: false, error: '缺少准星配置' }, { status: 400 });
  }

  // Whitelist fields and clamp ranges so nothing unexpected lands in the table.
  const config = { ...DEFAULT_CONFIG };
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (key === 'style') {
      if (['cross', 'dot', 'circle', 't', 'x'].includes(incoming.style)) config.style = incoming.style;
    } else if (key === 'color') {
      if (/^#[0-9a-f]{6}$/i.test(incoming.color)) config.color = incoming.color.toLowerCase();
    } else if (typeof incoming[key] === 'boolean') {
      config[key] = incoming[key];
    } else if (typeof incoming[key] === 'number' && Number.isFinite(incoming[key])) {
      config[key] = Math.min(400, Math.max(0, incoming[key]));
    }
  }

  try {
    const row = await createCrosshair({ name, game, config });
    return NextResponse.json({ ok: true, item: row });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error.message) }, { status: 500 });
  }
}
