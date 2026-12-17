// 构建期环境自检：打印脱敏后的连接信息，并用真实密钥请求一次 Supabase REST。
// 只做提示，任何情况下都不阻断构建（进程始终以 0 退出）。
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;

const mask = (v) => (v ? `${v.slice(0, 14)}…（长度 ${v.length}）` : '(未配置)');

console.log('[env-check] SUPABASE_URL      ->', url || '(未配置)');
console.log('[env-check] SUPABASE_ANON_KEY ->', mask(key));
console.log('[env-check] NODE_ENV          ->', process.env.NODE_ENV || '(未配置)');

if (url && key) {
  try {
    const res = await fetch(`${url}/rest/v1/crosshairs?select=id,name&order=id.asc&limit=5`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
    });
    const body = (await res.text()).slice(0, 200);
    console.log('[env-check] REST 状态码', res.status, '返回', body);
  } catch (err) {
    console.log('[env-check] REST 请求失败：', err.message);
  }
} else {
  console.log('[env-check] 缺少环境变量，社区准星库将降级为“仅本机收藏”。');
}

process.exit(0);
