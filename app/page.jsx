import Studio from './components/Studio';

export default function HomePage() {
  return (
    <div className="page">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 3v6M12 15v6M3 12h6M15 12h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="12" r="1.6" fill="currentColor" />
            </svg>
          </span>
          <div>
            <span className="brand-name">Crosshair Lab</span>
            <span className="brand-sub">准星工坊</span>
          </div>
        </div>
        <nav className="site-nav">
          <a href="#studio">调准星</a>
          <a href="#community">社区库</a>
          <a href="#guide">怎么用</a>
        </nav>
        <span className="header-badge">v1.0 / beta</span>
      </header>

      <section className="hero">
        <div>
          <span className="eyebrow">FPS Crosshair Studio</span>
          <h1>
            调出属于你的<span>那一格准星</span>
          </h1>
          <p>
            线宽、缝隙、颜色、描边全部实时预览，带压枪扩散模拟。调完直接复制 CS2 控制台指令，
            或者导出透明底 PNG 贴进 OBS。
          </p>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <b>10</b>
            <span>套预设</span>
          </div>
          <div className="stat">
            <b>5</b>
            <span>种形状</span>
          </div>
          <div className="stat">
            <b>1</b>
            <span>键复制</span>
          </div>
        </div>
      </section>

      <div id="studio">
        <Studio />
      </div>

      <section className="guide" id="guide">
        <article className="guide-card">
          <span>01 / CS2</span>
          <h3>控制台一键导入</h3>
          <p>
            点「复制 CS2 配置」，在游戏里打开开发者控制台，直接粘贴回车。指令包含
            <code>cl_crosshaircolor</code>、<code>cl_crosshairgap</code> 等全部参数。
          </p>
        </article>
        <article className="guide-card">
          <span>02 / VALORANT</span>
          <h3>照着数值手调</h3>
          <p>
            用「VALORANT」预设做底，把颜色、线长、间隙按预览里的数值抄进游戏设置。中心点与描边建议保持一致，
            观感最接近。
          </p>
        </article>
        <article className="guide-card">
          <span>03 / 分享</span>
          <h3>链接、PNG 与社区库</h3>
          <p>
            分享链接会把整套参数编码进 URL，别人打开就是你那一格；透明 PNG 适合直播叠加；
            发布到社区库后会存进 Supabase，所有人可见。
          </p>
        </article>
      </section>

      <footer className="site-footer">
        <span>Crosshair Lab · Next.js on Vercel</span>
        <span>准星参数保存在浏览器本地，发布后写入 Supabase</span>
      </footer>
    </div>
  );
}
