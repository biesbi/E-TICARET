
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

export default function Portfolio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Reveal on scroll
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('show'); })
    }, { threshold: .2 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));

    // Lock hero word
    const letters = document.querySelectorAll('.title span');
    let finished = 0;
    const handleAnimationEnd = () => {
      finished++;
      if (finished === letters.length) { document.documentElement.classList.add('done'); }
    };
    letters.forEach(el => el.addEventListener('animationend', handleAnimationEnd));

    // Code Rain
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        let W: number, H: number, columns: number, drops: number[], fontSize: number, dpr: number, t = 0;
        const glyphs = Array.from("01<>[]{}()/*-+|^~=?:;.,")
          .concat(["AES-256", "SHA-3", "HMAC", "REST", "SDK", "API", "μ", "λ", "Σ", "∆", "π", "₺"]);

        const resize = () => {
          dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
          W = canvas.clientWidth; H = canvas.clientHeight;
          canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          fontSize = Math.max(12, Math.floor(W / 90));
          ctx.font = fontSize + "px 'Space Grotesk', monospace";
          columns = Math.ceil(W / (fontSize * 0.9));
          drops = new Array(columns).fill(0).map(() => Math.random() * (-H));
        };

        const loop = () => {
          t += 0.7;
          ctx.fillStyle = "rgba(10,10,16,0.12)";
          ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < columns; i++) {
            const x = i * (fontSize * 0.9);
            const y = drops[i] * fontSize;
            const g = glyphs[(Math.floor(Math.random() * glyphs.length))];
            const hue = (i * 18 + t) % 360;
            ctx.fillStyle = `hsl(${hue}, 90%, 70%)`;
            ctx.fillText(g, x, y);
            drops[i] += 0.85 + (i % 7) * 0.02;
            if (y > H + Math.random() * 200) { drops[i] = -Math.random() * H * 0.5; }
          }
          requestAnimationFrame(loop);
        };

        window.addEventListener('resize', resize);
        resize();
        loop();

        return () => {
          window.removeEventListener('resize', resize);
          letters.forEach(el => el.removeEventListener('animationend', handleAnimationEnd));
          io.disconnect();
        }
      }
    }
  }, []);

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap');
        
        :root {
          --bg:#0a0a10; --fg:#f3f3f6; --muted:#b7b7c7; --accent:#8b5cf6;
          --glass: rgba(18,18,26,.62); --border: rgba(255,255,255,.1);
          --speed: 26s;
        }
        
        body {
          margin:0; font-family:'Space Grotesk',system-ui,Segoe UI,Roboto,Helvetica,Arial; color:var(--fg);
          background: linear-gradient(180deg, #090910 0%, #0a0a10 100%) !important;
          overflow-x:hidden;
        }
        
        .portfolio-container * { box-sizing:border-box }
        
        .portfolio-container .container{max-width:1140px; margin:0 auto; padding:0 20px}
        
        /* Header */
        .portfolio-header {position:sticky; top:0; z-index:20; background:linear-gradient(180deg, rgba(10,10,16,.85), rgba(10,10,16,.6) 70%, rgba(10,10,16,.3)); backdrop-filter: blur(8px); border-bottom:1px solid rgba(255,255,255,.06)}
        .portfolio-nav {display:flex; align-items:center; justify-content:space-between; padding:14px 0;}
        .brand{font-weight:700; text-transform:lowercase; letter-spacing:.6px; font-size:20px}
        .portfolio-nav a{color:var(--muted); margin-left:18px; text-decoration:none; border-bottom:1px solid transparent; padding-bottom:4px}
        .portfolio-nav a:hover{color:var(--fg); border-color: rgba(139,92,246,.55)}

        /* MARQUEE */
        .ticker{border-top:1px solid rgba(255,255,255,.06); border-bottom:1px solid rgba(255,255,255,.06); background:rgba(255,255,255,.02)}
        .rail{width:100vw; margin-left:50%; transform:translateX(-50%); padding:0 12px}
        .marquee{position:relative; overflow:hidden; mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%); -webkit-mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)}
        .track{display:flex; width:max-content; animation:mar var(--speed) linear infinite}
        .set{display:flex}
        .tag{margin:10px 8px; color:#e6e6ff; border:1px solid rgba(139,92,246,.35); border-radius:999px; padding:10px 14px; font-size:13px; display:inline-flex; gap:8px; align-items:center;
          background:rgba(255,255,255,.02); box-shadow: 0 6px 18px rgba(0,0,0,.25); white-space:nowrap}
        .tag i{opacity:.65; font-style:normal}
        @keyframes mar{ from{transform:translateX(0)} to{ transform:translateX(-50%) } }

        /* HERO */
        .hero{ position:relative; min-height:92vh; display:grid; place-items:center; text-align:center; padding:72px 0 96px; overflow:hidden; isolation:isolate; }
        .title{ position:relative; display:inline-flex; gap:.02em; text-transform:lowercase; font-weight:700;
          font-size: clamp(44px, 7vw, 108px); line-height:.92; letter-spacing:.08em; opacity:0; transform: scale(.92) translateY(10px); filter: blur(4px);
          animation: word-in 800ms cubic-bezier(.22,1,.36,1) forwards; }
        @keyframes word-in{ 0%{ opacity:0; transform:scale(.92) translateY(10px); filter:blur(4px); letter-spacing:.08em }
          60%{ opacity:1; transform:scale(1.016) translateY(-2px); filter:blur(.4px); letter-spacing:.02em }
          100%{ opacity:1; transform:scale(1) translateY(0); filter:blur(0); letter-spacing:0 } }
        .title span{ display:inline-block; transform: translateY(28px); opacity:0; filter:blur(8px); -webkit-text-stroke: 1px rgba(255,255,255,.85); color: transparent; }
        .title span:nth-child(1){ animation: pop 420ms .06s cubic-bezier(.16,1,.3,1) forwards }
        .title span:nth-child(2){ animation: pop 420ms .12s cubic-bezier(.16,1,.3,1) forwards }
        .title span:nth-child(3){ animation: pop 420ms .18s cubic-bezier(.16,1,.3,1) forwards }
        .title span:nth-child(4){ animation: pop 420ms .24s cubic-bezier(.16,1,.3,1) forwards }
        .title span:nth-child(5){ animation: pop 420ms .30s cubic-bezier(.16,1,.3,1) forwards }
        .title span:nth-child(6){ animation: pop 420ms .36s cubic-bezier(.16,1,.3,1) forwards }
        @keyframes pop{ 60%{ transform: translateY(-4px); opacity:1; filter:blur(.4px) } 100%{ transform: translateY(0); opacity:1; filter:blur(0); -webkit-text-stroke:0; color:inherit } }
        .sweep-all{ position:absolute; inset:-12% -14%; transform: translateX(-120%);
          background: linear-gradient(110deg, rgba(255,255,255,0) 40%, rgba(255,255,255,.24) 50%, rgba(255,255,255,0) 60%);
          filter: blur(8px); mix-blend-mode: screen; pointer-events:none; animation: sweep 1500ms 420ms ease-out 1 forwards; }
        @keyframes sweep{ to{ transform: translateX(120%) } }

        .subtitle{margin:16px 0 26px; color:var(--muted); font-size: clamp(16px, 2.2vw, 20px)}
        .portfolio-btn{display:inline-flex; align-items:center; gap:10px; padding:12px 16px; border-radius:14px; text-decoration:none; color:var(--fg);
          background: linear-gradient(180deg, rgba(139,92,246,.22), rgba(139,92,246,.12)); border:1px solid rgba(139,92,246,.45);
          box-shadow: 0 10px 24px rgba(139,92,246,.12); transition:.25s transform ease, .25s box-shadow ease;}
        .portfolio-btn:hover{ transform: translateY(-2px); box-shadow: 0 18px 36px rgba(139,92,246,.18) }

        .soft-bg{ position:relative;
          background:
            radial-gradient(1200px 800px at 70% -10%, rgba(139,92,246,0.18), transparent 60%),
            radial-gradient(900px 700px at -20% 120%, rgba(139,92,246,0.12), transparent 60%); }

        .section{padding:68px 0}
        .section h2{margin:0 0 18px; font-size:28px}
        .muted{color:var(--muted)}
        .grid{display:grid; gap:16px; grid-template-columns:repeat(12,1fr)}
        .card{grid-column: span 6; background:var(--glass); border:1px solid var(--border); border-radius:18px; padding:18px; backdrop-filter: blur(6px); opacity:0; transform:translateY(8px); transition:.6s ease}
        .card.show{opacity:1; transform:none}
        .card h3{margin:6px 0 8px; font-size:18px}
        .card p{margin:0; color:var(--muted)}
        .list{margin:8px 0 0; padding-left:18px; color:var(--muted)}
        @media (max-width:960px){ .card{grid-column: span 12} }

        .portfolio-grid { display: grid; gap: 24px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); margin-top: 32px; }
        .project-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 6px; transition: 0.3s all; text-decoration: none; color: inherit; display: block; overflow: hidden; position: relative; }
        .project-card:hover { transform: translateY(-5px); border-color: rgba(139,92,246,0.5); box-shadow: 0 20px 40px -10px rgba(139,92,246,0.15); background: rgba(255,255,255,0.05); }
        .project-img { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 14px; margin-bottom: 16px; filter: grayscale(100%); transition: 0.5s all; }
        .project-card:hover .project-img { filter: grayscale(0%); }
        .project-content { padding: 0 14px 14px; }
        .project-title { font-weight: 700; font-size: 18px; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; }
        .project-desc { font-size: 14px; color: var(--muted); line-height: 1.5; }
        .arrow-icon { opacity: 0; transform: translateX(-10px); transition: 0.3s all; }
        .project-card:hover .arrow-icon { opacity: 1; transform: translateX(0); }

        .hero .bg-wrap{position:absolute; inset:0; z-index:-1; overflow:hidden}
        .hero #codeRain{width:100%; height:100%; display:block; opacity:.25; filter: blur(.25px)}
        .hero .bg-vignette{position:absolute; inset:0; pointer-events:none;
          background: radial-gradient(1200px 800px at 70% -10%, rgba(139,92,246,0.12), transparent 60%),
                      radial-gradient(900px 700px at -20% 120%, rgba(139,92,246,0.08), transparent 60%);}

        @media (max-width:640px){
          .tag{font-size:12px; padding:8px 12px; margin:8px 6px}
          .rail{padding:0 6px}
          :root{ --speed: 22s; }
          .subtitle{font-size:14px}
        }
      `}</style>

      <div className="portfolio-container">
        <header className="portfolio-header">
          <div className="container portfolio-nav">
            <div className="brand">biesbi</div>
            <nav>
              <a href="#portfolyo">Portfolyo</a>
              <a href="#hakkinda">Hakkında</a>
              <a href="#iletisim">İletişim</a>
            </nav>
          </div>

          <div className="ticker" aria-hidden="true">
            <div className="rail">
              <div className="marquee">
                <div className="track">
                  <div className="set">
                    {['ERP', 'IoT', 'Mobil', 'Web', 'SDK & API', 'AI/ML', 'Entegrasyon', 'SaaS', 'Sunucu işleri', 'CI/CD', 'Güvenlik', 'Performans', 'Mikroservis', 'Observability', 'Telemetri', 'Replikasyon', 'Yedekleme', 'HA/Failover', 'Edge', 'MQTT', 'BLE', 'GraphQL', 'REST', 'gRPC', 'PostgreSQL', 'MySQL', 'MSSQL'].map((tag) => (
                      <span key={tag} className="tag"><i>#</i> {tag}</span>
                    ))}
                  </div>
                  <div className="set" aria-hidden="true">
                    {['ERP', 'IoT', 'Mobil', 'Web', 'SDK & API', 'AI/ML', 'Entegrasyon', 'SaaS', 'Sunucu işleri', 'CI/CD', 'Güvenlik', 'Performans', 'Mikroservis', 'Observability', 'Telemetri', 'Replikasyon', 'Yedekleme', 'HA/Failover', 'Edge', 'MQTT', 'BLE', 'GraphQL', 'REST', 'gRPC', 'PostgreSQL', 'MySQL', 'MSSQL'].map((tag) => (
                      <span key={tag} className="tag"><i>#</i> {tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="hero">
          <div className="bg-wrap" aria-hidden="true">
            <canvas id="codeRain" ref={canvasRef}></canvas>
            <div className="bg-vignette"></div>
          </div>

          <div className="container hero-inner">
            <h1 aria-label="biesbi" className="title">
              <span>b</span><span>i</span><span>e</span><span>s</span><span>b</span><span>i</span>
              <i className="sweep-all" aria-hidden="true"></i>
            </h1>
            <p className="subtitle">fikirden ürüne, üründen geleceğe</p>
            <a className="portfolio-btn" href="#iletisim">Projeni Konuşalım</a>
          </div>
        </section>

        <main className="soft-bg">
          <section className="section" id="portfolyo">
            <div className="container">
              <h2>Portfolyo</h2>
              <div className="portfolio-grid">
                <Link href="/market" className="project-card reveal">
                  <div className="bg-slate-900 overflow-hidden relative aspect-[16/9] rounded-[14px] mb-4">
                    <img src="/biesbifindik-logo.svg" className="w-full h-full object-contain p-8" alt="Biesbi Fındık Logo" />
                  </div>
                  <div className="project-content">
                    <div className="project-title">
                      biesbifındık
                      <span className="arrow-icon">→</span>
                    </div>
                    <p className="project-desc">
                      Next.js ve React ile geliştirilmiş, modern ve yüksek performanslı e-ticaret platformu. Stok takibi, ERP entegrasyonu ve kullanıcı dostu arayüz.
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </section>

          <section className="section" id="hakkinda">
            <div className="container">
              <h2>Hakkında</h2>
              <div className="grid">
                <div className="card reveal">
                  <h3>Ben kimim?</h3>
                  <p className="muted">
                    Geliştiriciyim. Fikirleri hızlıca <strong>MVP</strong>’ye çevirir, ürünleştirir ve ölçeklerim.
                    Tercihlerim: <strong>TypeScript</strong>, <strong>React</strong>, <strong>Node.js</strong>, <strong>Python</strong>.
                    Basit ve anlaşılır <strong>API</strong>’ler kurarım.
                  </p>
                  <ul className="list">
                    <li>Web &amp; mobil uygulamalar</li>
                    <li>SDK’lar, kütüphaneler, entegrasyon modülleri</li>
                    <li>CI/CD, güvenlik, performans, izlenebilirlik</li>
                  </ul>
                </div>

                <div className="card reveal">
                  <h3>Alanlarım</h3>
                  <p className="muted">Yapabildiklerim — ihtiyaca göre modüler teslim:</p>
                  <ul className="list">
                    <li><strong>ERP</strong>: iş akışları, entegrasyonlar, ölçülebilir operasyon</li>
                    <li><strong>IoT</strong>: cihaz veri toplama, telemetri, gerçek zamanlı panolar</li>
                    <li><strong>Mobil</strong>: iOS/Android için modern arayüz ve API tüketimi</li>
                    <li><strong>Sunucu işleri</strong>: kurulum, temel bakım ve operasyon (gerektikçe)</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <footer className="section" id="iletisim" style={{ paddingTop: 0 }}>
            <div className="container">
              <h2>İletişim</h2>
              <p className="muted">Kısaca projen: hedef, süre, teknoloji… Yaz:</p>
              <a href="mailto:info@biesbi.com" className="portfolio-btn">info@biesbi.com</a>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
