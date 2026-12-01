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
    seconds: Math.floor((remaining % 60_000) / 1000),
    started: now >= tripStart,
  };
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Compass size={19} strokeWidth={1.55} /></div>
        <div>
          <div className="brand-name">TRAVEL COLLECTION</div>
          <div className="brand-subtitle">A JOURNEY, WELL KEPT</div>
        </div>
      </div>
      <div className="sidebar-label">YOUR JOURNEY</div>
      <nav className="side-nav" aria-label="主要導覽">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Icon size={17} strokeWidth={1.55} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="read-only-note"><ShieldCheck size={15} /> 同行者唯讀瀏覽</div>
        <NavLink to="/admin" className="admin-link">管理者入口 <ChevronRight size={14} /></NavLink>
        <div className="sidebar-edition">SEOUL EDITION · 2026</div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="mobile-header">
      <div className="brand-mark"><Compass size={17} strokeWidth={1.55} /></div>
      <span className="mobile-brand">TRAVEL COLLECTION</span>
      <NavLink to="/admin" aria-label="管理者入口" className="mobile-admin"><ShieldCheck size={18} /></NavLink>
    </header>
  );
}

function MobileNav() {
  const mobileItems = navigation.slice(0, 5);
  return (
    <nav className="mobile-nav" aria-label="手機導覽">
      {mobileItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'mobile-nav-link active' : 'mobile-nav-link'}>
          <Icon size={18} strokeWidth={1.65} />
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
        <div className="hero-topline">
          <span>VOL. 01 / WINTER 2026</span>
          <span className="hero-topline-rule" />
          <span>SOUTH KOREA</span>
        </div>
        <div className="hero-main">
          <div className="hero-copy">
            <div className="hero-kicker">12.21 — 12.25 <span>·</span> 5 DAYS / 4 NIGHTS</div>
            <h1>SEOUL<span>.</span></h1>
            <p>首爾・冬日旅行</p>
            <div className="hero-location"><span className="hero-location-mark" /> SOUTH KOREA <span className="hero-location-divider">/</span> 首爾</div>
          </div>
          <div className="hero-photo" role="img" aria-label="首爾冬季城市景色">
            <div className="hero-photo-caption">
              <span>DESTINATION / 001</span>
              <strong>Seoul, South Korea</strong>
            </div>
          </div>
        </div>
        <div className="hero-index">21 DEC — 25 DEC</div>
      </section>

      <section className="countdown-card">
        <div className="countdown-heading">
          <div>
            <div className="eyebrow">COUNTING DOWN TO TAKEOFF</div>
            <h2>{countdown.started ? '旅程已經開始' : '下一站，首爾。'}</h2>
          </div>
          <div className="countdown-icon"><Clock3 size={19} strokeWidth={1.5} /></div>
        </div>
        {countdown.started ? (
          <p className="countdown-started">祝旅途順利，享受首爾的每一天。</p>
        ) : (
          <div className="countdown-units">
            <CountdownUnit value={countdown.days} label="天" />
            <span className="countdown-divider" />
            <CountdownUnit value={countdown.hours} label="小時" />
            <span className="countdown-divider" />
            <CountdownUnit value={countdown.minutes} label="分鐘" />
            <span className="countdown-divider" />
            <CountdownUnit value={countdown.seconds} label="秒" />
          </div>
        )}
        <div className="countdown-foot"><span className="countdown-foot-dot" /> 2026.12.21 MON · 07:05 TPE</div>
      </section>

      <div className="section-title-row">
        <div><div className="eyebrow">YOUR SEOUL GUIDE</div><h2>旅行收藏</h2></div>
        <span className="section-side-note">EXPLORE THE CITY <span>↗</span></span>
      </div>
      <div className="overview-grid">
        <QuickCard to="/itinerary" icon={<CalendarDays size={19} />} title="每日行程" detail="DAY BY DAY" number="01" />
        <QuickCard to="/places" icon={<Utensils size={19} />} title="美食與購物" detail="FOOD & STORES" number="02" />
        <QuickCard to="/transport" icon={<MapPinned size={19} />} title="交通指南" detail="GETTING AROUND" number="03" />
        <QuickCard to="/flights" icon={<Plane size={19} />} title="航班行程" detail="FLIGHT DETAILS" number="04" />
        <QuickCard to="/packing" icon={<CheckSquare size={19} />} title="出發行李檢查" detail="TRAVEL CHECKLIST" number="05" />
        <QuickCard to="/photos" icon={<Camera size={19} />} title="照片收藏" detail="PHOTO NOTES" number="06" />
      </div>

      <section className="flight-preview">
        <div className="flight-preview-heading">
          <div>
            <div className="eyebrow">FLIGHT DETAILS</div>
            <h2>航班行程</h2>
          </div>
          <NavLink to="/flights" className="flight-more">完整資訊 <ChevronRight size={14} /></NavLink>
        </div>
        <div className="flight-preview-card">
          <div className="flight-leg">
            <div className="flight-leg-date">去程｜12 月 21 日</div>
            <div className="flight-leg-route">
              <div className="flight-airport"><strong>07:05</strong><span>台北 TPE</span></div>
              <div className="flight-middle"><span>BR 170</span><i /><small>2 小時 25 分</small></div>
              <div className="flight-airport right"><strong>10:30</strong><span>首爾 ICN</span></div>
            </div>
          </div>
          <div className="flight-preview-divider" />
          <div className="flight-leg">
            <div className="flight-leg-date">回程｜12 月 25 日</div>
            <div className="flight-leg-route">
              <div className="flight-airport"><strong>19:45</strong><span>首爾 ICN</span></div>
              <div className="flight-middle"><span>BR 159</span><i /><small>2 小時 55 分</small></div>
              <div className="flight-airport right"><strong>21:40</strong><span>台北 TPE</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="notice-card">
        <div className="notice-icon"><ShieldCheck size={18} strokeWidth={1.6} /></div>
        <div><strong>同行者免登入即可查看</strong><p>把網址分享給同行者即可瀏覽；旅行內容由管理者統一維護，同行者僅能查看。</p></div>
      </section>
      <div className="home-signoff">A LITTLE JOURNEY, A LOT TO REMEMBER.</div>
    </>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return <div className="countdown-unit"><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>;
}

function QuickCard({ to, icon, title, detail, number }: { to: string; icon: React.ReactNode; title: string; detail: string; number: string }) {
  return (
    <NavLink to={to} className="quick-card">
      <span className="quick-number">{number}</span>
      <div className="quick-icon">{icon}</div>
      <div className="quick-text"><strong>{title}</strong><span>{detail}</span></div>
      <ChevronRight size={16} className="quick-arrow" />
    </NavLink>
  );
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
        <div className="empty-icon"><Icon size={24} strokeWidth={1.5} /></div>
        <h2>內容準備中</h2>
        <p>{note}</p>
        <span className="empty-footnote">正式內容將由管理後台維護，資料確認後才會公開顯示。</span>
      </section>
    </>
  );
}

function ItineraryPage() {
  return <EmptyPage eyebrow="DAY BY DAY" title="每日行程" description="依日期查看每天安排，保留彈性，不需要把每個時段排滿。" icon={CalendarDays} note="每日行程、地點、備註與地圖連結會集中在這裡。" />;
}

function PlacesPage() {
  return <EmptyPage eyebrow="PLACES & FOOD" title="美食與購物" description="把想去的店集中收藏，當天依照位置與心情決定要去哪一家。" icon={Utensils} note="每家店會整理中文店名、韓文店名、韓文地址、必點推薦、實際菜單價格、營業資訊與 NAVER 地圖導航。未查證的價格不會當成實際價格顯示。" />;
}

function TransportPage() {
  return <EmptyPage eyebrow="GETTING AROUND" title="交通指南" description="從機場到住宿，以及每天移動時需要的交通資訊。" icon={MapPinned} note="會整理機場交通、地鐵路線、轉乘站、車站出口、步行時間與一鍵導航。" />;
}

function FlightsPage() {
  return <EmptyPage eyebrow="FLIGHT DETAILS" title="航班行程" description="去程與回程航班資訊集中查看。" icon={Plane} note="航班日期、起降時間、機場、航班編號與飛行時間會以卡片方式呈現。" />;
}

function PackingPage() {
  return <EmptyPage eyebrow="TRAVEL CHECKLIST" title="出發行李檢查" description="出發前逐項勾選，也可以自行新增想到的物品。" icon={CheckSquare} note="護照、韓幣、台幣、信用卡、充電器、行動電源、轉換插頭、保養品、化妝品、冬季衣物與自訂項目都會在這裡管理。" />;
}

function PhotosPage() {
  return <EmptyPage eyebrow="PHOTO NOTES" title="照片收藏" description="集中保存這趟旅行想看的照片與紀錄。" icon={Camera} note="照片會依旅行專案分類，支援手機與電腦瀏覽。" />;
}

function AdminPage() {
  return (
    <>
      <PageHeading eyebrow="OWNER WORKSPACE" title="管理後台" description="只有管理者登入後，才能新增、修改與整理旅行資料。" />
      <section className="admin-status-card">
        <div className="admin-status-icon"><ShieldCheck size={21} strokeWidth={1.5} /></div>
        <div>
          <h2>{isSupabaseConfigured ? '資料庫連線設定已提供' : '等待 Supabase 設定'}</h2>
          <p>{isSupabaseConfigured ? 'Supabase 環境變數已讀取；下一步會完成登入與資料權限驗證。' : '目前尚未連接 Supabase，因此管理者登入與資料編輯功能尚未啟用。'}</p>
        </div>
        <span className={isSupabaseConfigured ? 'status-pill ready' : 'status-pill'}>{isSupabaseConfigured ? '已設定環境變數' : '尚未設定'}</span>
      </section>
      <div className="security-note"><ShieldCheck size={17} /><p>安全原則：同行者不需要帳號，只能讀取已發布的旅行內容；管理者必須登入，且資料庫會以 Row Level Security（RLS）限制修改權限。</p></div>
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
          <footer className="site-footer"><span>TRAVEL COLLECTION</span><i>·</i> A personal travel journal</footer>
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
