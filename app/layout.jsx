import './globals.css';

export const metadata = {
  title: 'Crosshair Lab — FPS 准星工坊',
  description: '在线调试 FPS 准星：实时预览、动态扩散模拟、CS2 控制台指令一键复制、透明底 PNG 导出与社区准星库。',
  keywords: ['crosshair', 'FPS 准星', 'CS2 crosshair', 'VALORANT 准星', '准星生成器'],
  openGraph: {
    title: 'Crosshair Lab — FPS 准星工坊',
    description: '实时调准星，一键复制到 CS2 / VALORANT。',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#05070a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
