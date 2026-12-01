import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Camera,
  CheckSquare,
  ChevronRight,
  Clock3,
  Compass,
  House,
  MapPinned,
  Plane,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { isSupabaseConfigured } from './lib/supabase';

const tripStart = new Date('2026-12-21T07:05:00+08:00').getTime();

const navigation = [
  { to: '/', label: '旅行首頁', icon: House, end: true },
  { to: '/itinerary', label: '每日行程', icon: CalendarDays },
  { to: '/places', label: '店家收藏', icon: Utensils },
  { to: '/transport', label: '交通指南', icon: MapPinned },
  { to: '/flights', label: '航班行程', icon: Plane },
  { to: '/packing', label: '行李清單', icon: CheckSquare },
  { to: '/photos', label: '照片收藏', icon: Camera },
];

function useCountdown() {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = Math.max(0, tripStart - now);
  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining % 86_400_000) / 3_600_000),
    minutes: Math.floor((remaining % 3_600_000) / 60_000),
    started: now >= tripStart,
  };
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Compass size={21} /></div>
        <div>
          <div className="brand-name">TRAVEL COLLECTION</div>
          <div className="brand-subtitle">旅行收藏與行程管理</div>
        </div>
      </div>
      <div className="sidebar-label">本次旅行</div>
      <nav className="side-nav" aria-label="主要導覽">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="read-only-note"><ShieldCheck size={16} /> 同行者唯讀瀏覽</div>
        <NavLink to="/admin" className="admin-link">管理者入口 <ChevronRight size={15} /></NavLink>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="mobile-header">
      <div className="brand-mark"><Compass size={19} /></div>
      <span className="mobile-brand">TRAVEL COLLECTION</span>
      <NavLink to="/admin" aria-label="管理者入口" className="mobile-admin"><ShieldCheck size={19} /></NavLink>
    </header>
  );
}

function MobileNav() {
  const mobileItems = navigation.slice(0, 5);
  return (
    <nav className="mobile-nav" aria-label="手機導覽">
      {mobileItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'mobile-nav-link active' : 'mobile-nav-link'}>
          <Icon size={19} strokeWidth={1.9} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="page-heading">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function HomePage() {
  const countdown = useCountdown();

  return (
    <>
      <section className="hero">
        <div className="hero-topline"><span>YOUR NEXT JOURNEY</span><span className="hero-dot" /> <span>2026.12.21 — 12.25</span></div>
        <div className="hero-copy">
          <div className="hero-kicker">SOUTH KOREA · 首爾</div>
          <h1>首爾，<br />準備出發。</h1>
          <p>五天四夜的旅行收藏、行程與實用資訊。</p>
        </div>
        <div className="hero-stamp">SEOUL<br /><span>2026</span></div>
      </section>

      <section className="countdown-card">
        <div className="countdown-heading">
          <div>
            <div className="eyebrow">COUNTDOWN</div>
            <h2>{countdown.started ? '旅程開始了' : '距離出發'}</h2>
          </div>
          <div className="countdown-icon"><Clock3 size={21} /></div>
        </div>
        {countdown.started ? (
          <p className="countdown-started">祝旅途順利，享受首爾的每一天。</p>
        ) : (
          <div className="countdown-units">
            <CountdownUnit value={countdown.days} label="天" />
            <span className="countdown-colon">:</span>
            <CountdownUnit value={countdown.hours} label="小時" />
            <span className="countdown-colon">:</span>
            <CountdownUnit value={countdown.minutes} label="分鐘" />
          </div>
        )}
        <div className="countdown-foot">2026 年 12 月 21 日（星期一）07:05 出發</div>
      </section>

      <div className="section-title-row">
        <div><div className="eyebrow">TRIP OVERVIEW</div><h2>旅行資訊</h2></div>
        <span className="muted-small">5 天 4 夜</span>
      </div>
      <div className="overview-grid">
        <QuickCard to="/flights" icon={<Plane size={20} />} title="航班行程" detail="去程與回程資訊" />
        <QuickCard to="/itinerary" icon={<CalendarDays size={20} />} title="每日行程" detail="每天的行程安排" />
        <QuickCard to="/places" icon={<Utensils size={20} />} title="店家收藏" detail="想吃的店自由選擇" />
        <QuickCard to="/packing" icon={<CheckSquare size={20} />} title="出發行李檢查" detail="逐項確認隨身物品" />
      </div>

      <section className="notice-card">
        <div className="notice-icon"><ShieldCheck size={19} /></div>
        <div><strong>同行者免登入即可查看</strong><p>此網站以手機瀏覽為優先，同行者可透過分享網址查看旅行資訊；只有管理者可以修改內容。</p></div>
      </section>
    </>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return <div className="countdown-unit"><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>;
}

function QuickCard({ to, icon, title, detail }: { to: string; icon: React.ReactNode; title: string; detail: string }) {
  return <NavLink to={to} className="quick-card"><div className="quick-icon">{icon}</div><div className="quick-text"><strong>{title}</strong><span>{detail}</span></div><ChevronRight size={17} className="quick-arrow" /></NavLink>;
}

function EmptyPage({ eyebrow, title, description, icon: Icon, note }: {
  eyebrow: string;
  title: string;
  description: string;
  icon: typeof CalendarDays;
  note: string;
}) {
  return (
    <>
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <section className="empty-panel">
        <div className="empty-icon"><Icon size={25} strokeWidth={1.6} /></div>
        <h2>資料準備中</h2>
        <p>{note}</p>
        <span className="empty-footnote">完成管理後台與資料庫設定後，這裡會顯示正式內容。</span>
      </section>
    </>
  );
}

function ItineraryPage() {
  return <EmptyPage eyebrow="DAY BY DAY" title="每日行程" description="依日期查看每天安排，保留彈性，不需要把每個時段排滿。" icon={CalendarDays} note="每日行程、地點、備註與地圖連結會集中在這裡。" />;
}

function PlacesPage() {
  return <EmptyPage eyebrow="PLACES & FOOD" title="店家收藏" description="把想去的店集中收藏，當天依照位置與心情決定要吃哪一家。" icon={Utensils} note="每家店會整理中文店名、韓文店名、韓文地址、必點推薦、實際菜單價格、營業資訊與 NAVER 地圖導航。未查證的價格不會當成實際價格顯示。" />;
}

function TransportPage() {
  return <EmptyPage eyebrow="GETTING AROUND" title="交通指南" description="從機場到住宿，以及每天移動時需要的交通資訊。" icon={MapPinned} note="會整理機場交通、地鐵路線、轉乘站、車站出口、步行時間與一鍵導航。" />;
}

function FlightsPage() {
  return <EmptyPage eyebrow="FLIGHT DETAILS" title="航班行程" description="去程與回程航班資訊集中查看。" icon={Plane} note="航班日期、起降時間、機場、航班編號與飛行時間會以卡片方式呈現。" />;
}

function PackingPage() {
  return <EmptyPage eyebrow="TRAVEL CHECKLIST" title="出發行李檢查" description="出發前逐項勾選，也可以自行新增想到的物品。" icon={CheckSquare} note="護照、現金、信用卡、充電器、行動電源、轉換插頭、保養品、化妝品、冬季衣物與自訂項目都會在這裡管理。" />;
}

function PhotosPage() {
  return <EmptyPage eyebrow="TRAVEL PHOTOS" title="照片收藏" description="集中保存這趟旅行想看的照片與紀錄。" icon={Camera} note="照片會依旅行專案分類，支援手機與電腦瀏覽。" />;
}

function AdminPage() {
  return (
    <>
      <PageHeading eyebrow="OWNER WORKSPACE" title="管理後台" description="只有管理者登入後，才能新增、修改與整理旅行資料。" />
      <section className="admin-status-card">
        <div className="admin-status-icon"><ShieldCheck size={22} /></div>
        <div>
          <h2>{isSupabaseConfigured ? '資料庫連線設定已提供' : '等待 Supabase 設定'}</h2>
          <p>{isSupabaseConfigured ? 'Supabase 環境變數已讀取；下一步會完成登入與資料權限驗證。' : '目前尚未連接 Supabase，因此管理者登入與資料編輯功能尚未啟用。'}</p>
        </div>
        <span className={isSupabaseConfigured ? 'status-pill ready' : 'status-pill'}>{isSupabaseConfigured ? '已設定環境變數' : '尚未設定'}</span>
      </section>
      <div className="security-note"><ShieldCheck size={18} /><p>安全原則：同行者不需要帳號，只能讀取已發布的旅行內容；管理者必須登入，且資料庫會以 Row Level Security（RLS）限制修改權限。</p></div>
    </>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <MobileHeader />
      <main className="main-content">
        <div className="content-wrap">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/itinerary" element={<ItineraryPage />} />
            <Route path="/places" element={<PlacesPage />} />
            <Route path="/transport" element={<TransportPage />} />
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/packing" element={<PackingPage />} />
            <Route path="/photos" element={<PhotosPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
          <footer className="site-footer">TRAVEL COLLECTION <span>·</span> A personal travel workspace</footer>
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
