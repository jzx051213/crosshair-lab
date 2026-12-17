import { NextResponse } from 'next/server';
import { listCrosshairs, createCrosshair, supabaseReady } from '@/lib/supabase';
import { DEFAULT_CONFIG } from '@/lib/presets';

export const dynamic = 'force-dynamic';

const STYLES = ['cross', 'dot', 'circle', 't', 'x'];

/**
 * 白名单 + 夹紧：只保留 config 里认识的字段，数值压到合理区间。
 * 缺少 color / thickness 的记录视为不完整的历史数据，返回 null 由调用方跳过。
 */
function sanitizeConfig(incoming) {
  if (!incoming || typeof incoming !== 'object') return null;
  if (typeof incoming.color !== 'string' || typeof incoming.thickness !== 'number') return null;

  const config = { ...DEFAULT_CONFIG };
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (key === 'style') {
      if (STYLES.includes(incoming.style)) config.style = incoming.style;
    } else if (key === 'color') {
      if (/^#[0-9a-f]{6}$/i.test(incoming.color)) config.color = incoming.color.toLowerCase();
    } else if (typeof incoming[key] === 'boolean') {
      config[key] = incoming[key];
    } else if (typeof incoming[key] === 'number' && Number.isFinite(incoming[key])) {
      config[key] = Math.min(400, Math.max(0, incoming[key]));
    }
  }
  return config;
}

export async function GET() {
  if (!supabaseReady) {
    return NextResponse.json({ configured: false, items: [] });
  }
  try {
    const rows = await listCrosshairs(30);
    const items = rows
      .map((row) => {
        const config = sanitizeConfig(row.config);
        if (!config) return null;
        return { ...row, config };
      })
      .filter(Boolean);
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

  if (name.length < 2) {
    return NextResponse.json({ ok: false, error: '名字至少 2 个字符' }, { status: 400 });
  }

  const config = sanitizeConfig(body?.config);
  if (!config) {
    return NextResponse.json({ ok: false, error: '缺少准星配置' }, { status: 400 });
  }

  try {
    const row = await createCrosshair({ name, game, config });
    return NextResponse.json({ ok: true, item: { ...row, config } });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error.message) }, { status: 500 });
  }
}
