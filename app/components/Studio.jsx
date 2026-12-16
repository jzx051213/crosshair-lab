'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Crosshair from './Crosshair';
import { drawCrosshair } from '@/lib/draw';
import {
  DEFAULT_CONFIG,
  PRESETS,
  STYLE_LABELS,
  BACKGROUNDS,
  toCS2Commands,
  encodeConfig,
  decodeConfig,
} from '@/lib/presets';

const RANGES = {
  thickness: [1, 8, 0.5],
  length: [0, 40, 1],
  gap: [0, 30, 1],
  dotSize: [1, 8, 1],
  outline: [0, 3, 1],
  alpha: [20, 100, 1],
  tLength: [0, 30, 1],
  ringRadius: [10, 80, 1],
  ringThickness: [1, 6, 1],
  glow: [0, 24, 1],
};

const SWATCHES = ['#3dff5c', '#00e7ff', '#ffffff', '#ffd230', '#ff4fd8', '#ff3b3b', '#ff8a3d', '#8b5cf6'];

const STYLE_OPTIONS = [
  { id: 'cross', glyph: '┼' },
  { id: 'dot', glyph: '·' },
  { id: 'circle', glyph: '◎' },
  { id: 't', glyph: '⊤' },
  { id: 'x', glyph: '✕' },
];

function Slider({ label, field, value, onChange, disabled }) {
  const [min, max, step] = RANGES[field];
  return (
    <label className={`slider-row${disabled ? ' is-disabled' : ''}`}>
      <span className="slider-label">
        {label}
        <b>{Number.isInteger(value) ? value : value.toFixed(1)}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(field, Number(event.target.value))}
      />
    </label>
  );
}

function Switch({ label, checked, onChange, hint }) {
  return (
    <button type="button" className={`switch${checked ? ' is-on' : ''}`} onClick={() => onChange(!checked)}>
      <span>
        {label}
        {hint ? <em>{hint}</em> : null}
      </span>
      <i aria-hidden="true" />
    </button>
  );
}

export default function Studio() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [background, setBackground] = useState('range');
  const [animate, setAnimate] = useState(true);
  const [maxSpread, setMaxSpread] = useState(14);
  const [previewZoom, setPreviewZoom] = useState(2);
  const [toast, setToast] = useState('');
  const [name, setName] = useState('');
  const [saved, setSaved] = useState([]);
  const [community, setCommunity] = useState([]);
  const [communityReady, setCommunityReady] = useState(null);
  const [saving, setSaving] = useState(false);
  const [activePreset, setActivePreset] = useState('cs2-classic');
  const toastTimer = useRef(null);

  const flash = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  };

  // Restore state from URL (?c=) and localStorage.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('c');
    if (code) {
      const decoded = decodeConfig(code);
      if (decoded) {
        setConfig(decoded);
        setActivePreset('');
        flash('已载入分享的准星配置');
      }
    }
    try {
      const local = JSON.parse(localStorage.getItem('crosshair-lab:saved') || '[]');
      if (Array.isArray(local)) setSaved(local);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/presets')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setCommunityReady(Boolean(data.configured));
        setCommunity(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (!cancelled) setCommunityReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setField = (field, value) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    setActivePreset('');
  };

  const applyConfig = (next, presetId = '') => {
    setConfig({ ...DEFAULT_CONFIG, ...next });
    setActivePreset(presetId);
  };

  const randomize = () => {
    const styles = ['cross', 'dot', 'circle', 't', 'x'];
    const style = styles[Math.floor(Math.random() * styles.length)];
    const color = SWATCHES[Math.floor(Math.random() * SWATCHES.length)];
    applyConfig({
      ...config,
      style,
      color,
      thickness: Number((Math.random() * 3 + 1).toFixed(1)),
      length: style === 'dot' ? 0 : Math.round(Math.random() * 22 + 4),
      gap: style === 'dot' ? 0 : Math.round(Math.random() * 14),
      dot: style === 'dot' ? true : Math.random() > 0.55,
      dotSize: Math.random() > 0.5 ? 3 : 2,
      ringRadius: Math.round(Math.random() * 30 + 16),
      glow: Math.random() > 0.75 ? 12 : 0,
    });
    flash('已随机生成一套准星');
  };

  const cs2 = useMemo(() => toCS2Commands(config), [config]);

  const copyCS2 = async () => {
    try {
      await navigator.clipboard.writeText(cs2);
      flash('CS2 控制台指令已复制');
    } catch {
      flash('复制失败，请手动选择文本');
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/?c=${encodeConfig(config)}`;
    try {
      await navigator.clipboard.writeText(url);
      flash('分享链接已复制');
    } catch {
      flash(url);
    }
  };

  const downloadPng = () => {
    const canvas = document.createElement('canvas');
    const size = 1024;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    drawCrosshair(ctx, size, config, 0);
    canvas.toBlob((blob) => {
      if (!blob) {
        flash('导出失败，换个浏览器试试');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `crosshair-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
      flash('透明底 PNG 已下载');
    }, 'image/png');
  };

  const saveLocally = () => {
    const item = { id: `local-${Date.now()}`, name: name.trim() || '未命名准星', config, created_at: new Date().toISOString() };
    const next = [item, ...saved].slice(0, 12);
    setSaved(next);
    localStorage.setItem('crosshair-lab:saved', JSON.stringify(next));
    flash('已收藏到本机');
  };

  const removeLocal = (id) => {
    const next = saved.filter((item) => item.id !== id);
    setSaved(next);
    localStorage.setItem('crosshair-lab:saved', JSON.stringify(next));
  };

  const publish = async () => {
    if (!communityReady) {
      flash('未接入 Supabase，暂时只能保存在本机');
      return;
    }
    if (name.trim().length < 2) {
      flash('先给准星起个名字吧');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), game: '自定义', config }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || '保存失败');
      setCommunity((prev) => [data.item, ...prev].slice(0, 30));
      flash('已发布到社区准星库');
    } catch (error) {
      flash(`发布失败：${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const activeStyleNeeds = (field) => {
    if (field === 'ringRadius' || field === 'ringThickness') return config.style === 'circle';
    if (field === 'tLength') return config.style === 't';
    if (field === 'length') return config.style !== 'dot' && config.style !== 'circle';
    return true;
  };

  return (
    <div className="studio-shell">
      <div className="studio">
        <aside className="panel panel--controls">
          <div className="panel-head">
            <h2>准星参数</h2>
            <button type="button" className="ghost-btn" onClick={() => applyConfig(DEFAULT_CONFIG)}>
              重置
            </button>
          </div>

          <div className="field">
            <span className="field-label">形状</span>
            <div className="segmented">
              {STYLE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={config.style === option.id ? 'is-active' : ''}
                  onClick={() => setField('style', option.id)}
                  title={STYLE_LABELS[option.id]}
                >
                  <b>{option.glyph}</b>
                  <em>{STYLE_LABELS[option.id]}</em>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field-label">颜色</span>
            <div className="swatches">
              {SWATCHES.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`swatch${config.color.toLowerCase() === color ? ' is-active' : ''}`}
                  style={{ '--swatch': color }}
                  onClick={() => setField('color', color)}
                  aria-label={color}
                />
              ))}
              <label className="swatch swatch--picker" title="自定义颜色">
                <input type="color" value={config.color} onChange={(event) => setField('color', event.target.value)} />
                <span style={{ '--swatch': config.color }} />
              </label>
            </div>
          </div>

          <div className="field-group">
            <Slider label="线宽" field="thickness" value={config.thickness} onChange={setField} />
            <Slider label="线长" field="length" value={config.length} onChange={setField} disabled={!activeStyleNeeds('length')} />
            <Slider label="中心间隙" field="gap" value={config.gap} onChange={setField} disabled={config.style === 'dot'} />
            <Slider label="黑色描边" field="outline" value={config.outline} onChange={setField} />
            <Slider label="不透明度" field="alpha" value={config.alpha} onChange={setField} />
            <Slider label="发光" field="glow" value={config.glow} onChange={setField} />
            {config.style === 't' ? (
              <Slider label="下竖线" field="tLength" value={config.tLength} onChange={setField} />
            ) : null}
            {config.style === 'circle' ? (
              <>
                <Slider label="圆环半径" field="ringRadius" value={config.ringRadius} onChange={setField} />
                <Slider label="圆环粗细" field="ringThickness" value={config.ringThickness} onChange={setField} />
              </>
            ) : null}
          </div>

          <div className="switch-group">
            <Switch
              label="中心点"
              hint="高亮瞄准中心"
              checked={config.dot || config.style === 'dot'}
              onChange={(value) => setField('dot', value)}
            />
          </div>
        </aside>

        <section className="stage-col">
          <div className={`stage stage--${background}`}>
            <div className={`stage-scene scene--${background}`} aria-hidden="true" />
            <div className="stage-hud stage-hud--tl">
              <span className="dot-live" />
              RANGE 01
            </div>
            <div className="stage-hud stage-hud--tr">{STYLE_LABELS[config.style]} / {config.color.toUpperCase()}</div>
            <div className="stage-cross">
              <Crosshair config={config} animate={animate} maxSpread={maxSpread} zoom={previewZoom} />
            </div>
            <div className="stage-hud stage-hud--bl">25 M</div>
            <div className="stage-hud stage-hud--br">SPREAD {maxSpread.toFixed(0)}</div>
          </div>

          <div className="stage-tools">
            <div className="bg-switch" role="group" aria-label="背景">
              {BACKGROUNDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={background === item.id ? 'is-active' : ''}
                  onClick={() => setBackground(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="tool-right">
              <label className="spread-control">
                <span>倍率</span>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.1"
                  value={previewZoom}
                  onChange={(event) => setPreviewZoom(Number(event.target.value))}
                />
              </label>
              <label className="spread-control">
                <span>动态扩散</span>
                <input
                  type="range"
                  min="0"
                  max="32"
                  value={maxSpread}
                  onChange={(event) => setMaxSpread(Number(event.target.value))}
                />
              </label>
              <button type="button" className={`chip${animate ? ' is-active' : ''}`} onClick={() => setAnimate((v) => !v)}>
                {animate ? '动画开' : '动画关'}
              </button>
              <button type="button" className="chip" onClick={randomize}>
                随机一套
              </button>
            </div>
          </div>
        </section>

        <aside className="panel panel--side">
          <div className="panel-head">
            <h2>游戏预设</h2>
            <span className="panel-note">{PRESETS.length} 套</span>
          </div>
          <div className="preset-list">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`preset${activePreset === preset.id ? ' is-active' : ''}`}
                onClick={() => applyConfig(preset.config, preset.id)}
              >
                <span className="preset-thumb">
                  <Crosshair config={preset.config} zoom={9} />
                </span>
                <span className="preset-meta">
                  <b>{preset.name}</b>
                  <em>{preset.game}</em>
                </span>
              </button>
            ))}
          </div>

          <div className="panel-head panel-head--tight">
            <h2>导出</h2>
          </div>
          <div className="export-grid">
            <button type="button" className="solid-btn" onClick={copyCS2}>
              复制 CS2 配置
            </button>
            <button type="button" className="ghost-btn ghost-btn--wide" onClick={downloadPng}>
              下载透明 PNG
            </button>
            <button type="button" className="ghost-btn ghost-btn--wide" onClick={copyLink}>
              复制分享链接
            </button>
          </div>

          <details className="code-block">
            <summary>查看控制台指令</summary>
            <pre>{cs2}</pre>
          </details>
        </aside>
      </div>

      <section className="community">
        <div className="community-head">
          <div>
            <h2>社区准星库</h2>
            <p>
              保存到 Supabase 后，所有人打开这个站点都能看到你调的准星。
              {communityReady === false ? ' 目前未接入数据库，发布功能已自动关闭。' : ''}
            </p>
          </div>
          <div className="publish-box">
            <input
              type="text"
              placeholder="给这套准星起个名字"
              value={name}
              maxLength={40}
              onChange={(event) => setName(event.target.value)}
            />
            <button type="button" className="solid-btn" onClick={publish} disabled={saving}>
              {saving ? '发布中…' : '发布到社区'}
            </button>
            <button type="button" className="ghost-btn" onClick={saveLocally}>
              仅收藏到本机
            </button>
          </div>
        </div>

        {saved.length > 0 ? (
          <div className="saved-strip">
            <span className="strip-label">本机收藏</span>
            {saved.map((item) => (
              <div key={item.id} className="saved-item">
                <button type="button" onClick={() => applyConfig(item.config)}>
                  <span className="saved-thumb">
                    <Crosshair config={item.config} zoom={12} />
                  </span>
                  {item.name}
                </button>
                <i role="button" tabIndex={0} onClick={() => removeLocal(item.id)} onKeyDown={() => removeLocal(item.id)}>
                  ×
                </i>
              </div>
            ))}
          </div>
        ) : null}

        <div className="community-grid">
          {community.length === 0 ? (
            <p className="empty-hint">
              {communityReady === null ? '正在连接准星库…' : '还没有人发布，成为第一个吧。'}
            </p>
          ) : (
            community.map((item) => (
              <button
                key={item.id}
                type="button"
                className="community-card"
                onClick={() => applyConfig(item.config)}
              >
                <span className="community-thumb">
                  <Crosshair config={item.config} zoom={7} />
                </span>
                <b>{item.name}</b>
                <em>{new Date(item.created_at).toLocaleDateString('zh-CN')}</em>
              </button>
            ))
          )}
        </div>
      </section>

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
