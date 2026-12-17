# Crosshair Lab · FPS 准星工坊

在线调试 FPS 准星的小站：实时预览、压枪扩散模拟、CS2 控制台指令一键复制、透明底 PNG 导出、社区准星库。

技术栈与课程手册一致：**Node.js（Next.js 后端 + API 路由）+ React 19 + Supabase（PostgreSQL）+ GitHub + Vercel**。

## 功能

| 能力 | 说明 |
| --- | --- |
| 5 种形状 | 十字 / 原点 / 圆环 / T 形 / X 形 |
| 参数调节 | 线宽、线长、中心间隙、黑色描边、不透明度、发光、圆环半径与粗细、中心点 |
| 动态扩散 | 模拟连发时的准星扩张节奏，方便对比不同间隙的观感 |
| 10 套预设 | CS2 经典绿 / 纯点、VALORANT 青线 / 点、Apex 圆环 / T 形、Quake X、PUBG 粗十字、极简白、霓虹光晕 |
| 场景预览 | 靶场 / 沙漠 / 霓虹 / 纯黑，全部用 CSS + 内联 SVG 绘制，无外部图片依赖 |
| CS2 指令 | 一键生成 `cl_crosshair*` 控制台配置 |
| 分享链接 | 参数编码进 URL（`?c=`），打开即还原 |
| 导出 | 1024×1024 透明底 PNG，可直接给 OBS 叠加 |
| 社区库 | 发布后写入 Supabase，全站可见；未配置环境变量时自动降级为「仅本机收藏」 |

## 本地开发

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Supabase 准备（对应手册 4.2 ~ 4.3）

1. 在 https://supabase.com 新建项目，Region 选 Southeast Asia (Singapore)。
2. SQL Editor → New query，整段执行 `supabase/schema.sql`（建表 + 索引 + RLS 两条策略：匿名读、匿名写）。
3. Project Settings → API Keys，复制 **Project URL** 与 **Publishable key**（`sb_publishable_...`）。
4. 本地把 `.env.example` 复制成 `.env.local` 填入这两项；线上填到 Vercel 环境变量。

> `service_role` / `sb_secret_...` 是保密密钥，不要复制到前端、仓库或聊天里。

## 数据表

```
crosshairs(id bigint 自增, name text, game text, config jsonb, created_at timestamptz)
```

## 部署到 Vercel

```bash
vercel --prod
```

或在 Vercel 里 Import 本仓库，环境变量填：

| Name | Value |
| --- | --- |
| SUPABASE_URL | https://xxxx.supabase.co |
| SUPABASE_ANON_KEY | sb_publishable_xxxx |
| NODE_ENV | production |
| CLIENT_BASE_PATH | / |

## 线上环境

| 项 | 值 |
| --- | --- |
| 生产地址 | https://crosshair-lab.vercel.app |
| 自定义域名 | https://jiangzhengxi05.rangzijigenghao.online |
| Vercel 项目 | jett15/crosshair-lab（Hobby） |
| Supabase 项目 | crosshair-lab（组织 jiangzhengxi.task3，Asia-Pacific） |
| 仓库 | https://github.com/jzx051213/crosshair-lab |

### 域名 DNS 记录（在 rangzijigenghao.online 的 DNS 后台添加）

| 类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| CNAME | 「jiangzhengxi05」 | cc65547001a6975d.vercel-dns-017.com. |
| TXT | 「_vercel」 | vc-domain-verify=jiangzhengxi05.rangzijigenghao.online,4152a71c2973053a6330 |

两条记录都加好、DNS 生效后，回到 Vercel → Domains 点刷新，状态会变成 Valid Configuration。

## 绑定域名

Vercel → 项目 → Settings → Domains → Add，输入 `jiangzhengxi05.rangzijigenghao.online`，
按提示到域名 DNS 后台添加它给出的 **CNAME** 和 **TXT**（`_vercel` 验证）两条记录。

## 目录

```
app/
  page.jsx                 首页（Hero / 工作室 / 使用说明）
  components/Studio.jsx    编辑器主体（状态、导出、社区发布）
  components/Crosshair.jsx Canvas 渲染组件（含扩散动画）
  api/presets/route.js     社区准星读写接口（GET 列表 / POST 发布）
lib/
  draw.js                  准星绘制（预览 / 缩略图 / PNG 导出共用）
  presets.js               配置模型、预设、CS2 指令、分享编码
  supabase.js              PostgREST 轻封装（fetch，无额外依赖）
supabase/schema.sql        建表与 RLS
```
