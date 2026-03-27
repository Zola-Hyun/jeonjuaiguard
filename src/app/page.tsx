'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Shield, Camera, AlertTriangle, CheckCircle, XCircle,
  TrendingUp, MapPin, Bell, ChevronDown, Activity,
  Zap, Eye, EyeOff, Wifi, WifiOff,
  Users, Store, Clock,
  ArrowUpRight, ArrowDownRight,
  Lock, Database, Settings,
  Building2, ChevronRight, Radio, Scan, Filter,
  Plus, Loader2
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

const MOCK_DISTRICTS = [
  { id: 'jbnu',    district: '전북대',  risk_score: 72, store_count: 187, alert_count: 4 },
  { id: 'eco',     district: '에코시티', risk_score: 31, store_count: 243, alert_count: 1 },
  { id: 'gaeksa',  district: '객사',    risk_score: 88, store_count: 156, alert_count: 7 },
  { id: 'hyoja',   district: '효자동',  risk_score: 45, store_count: 198, alert_count: 2 },
  { id: 'wansan',  district: '완산구',  risk_score: 58, store_count: 211, alert_count: 5 },
  { id: 'deokjin', district: '덕진구',  risk_score: 24, store_count: 305, alert_count: 1 },
]

const MOCK_STORES = [
  { id: 's1', name: '전북대점 A동',    district: '전북대',  status: 'online',  is_24h: false, address: '전주시 덕진구 백제대로 567' },
  { id: 's2', name: '에코시티 중앙점', district: '에코시티', status: 'online',  is_24h: true,  address: '전주시 덕진구 에코로 123' },
  { id: 's3', name: '객사로 야간점',   district: '객사',    status: 'warning', is_24h: true,  address: '전주시 완산구 객사3길 45' },
  { id: 's4', name: '효자동 복합점',   district: '효자동',  status: 'online',  is_24h: false, address: '전주시 완산구 효자로 89' },
  { id: 's5', name: '완산 프리미엄점', district: '완산구',  status: 'offline', is_24h: false, address: '전주시 완산구 완산로 210' },
]

const EVENT_TEMPLATES = [
  { event_type: 'mismatch',  severity: 'critical', msg: '상품 취득 후 결제 미확인 — 고객 #A7F2' },
  { event_type: 'picking',   severity: 'warning',  msg: '상품 집기 감지 — POS 신호 대기 중 (고객 #B3C1)' },
  { event_type: 'safe',      severity: 'info',     msg: '결제 정상 확인 — 거래 매칭 완료 (고객 #D9E4)' },
  { event_type: 'loitering', severity: 'warning',  msg: '장시간 배회 감지 (14분 32초) — 고객 #F1A3' },
  { event_type: 'access',    severity: 'warning',  msg: '제한 구역 접근 감지 — 고객 #K2L9' },
  { event_type: 'safe',      severity: 'info',     msg: '야간 정상 운영 확인 — 자동 점검 완료' },
]

const MOCK_CUSTOMERS = [
  { id: 'A7F2', x: 22, y: 30, w: 12, h: 22, action: '집기 감지', status: 'alert',  confidence: 94 },
  { id: 'B3C1', x: 58, y: 45, w: 11, h: 20, action: '이동 중',   status: 'normal', confidence: 87 },
  { id: 'C9D3', x: 78, y: 25, w: 10, h: 21, action: '대기',      status: 'normal', confidence: 91 },
]

const INITIAL_EVENTS = [
  { event_type: 'mismatch',  severity: 'critical', msg: '상품 취득 후 결제 미확인 — 고객 #A7F2',           store: '객사로 야간점',   created_at: new Date(Date.now() - 5000).toISOString() },
  { event_type: 'picking',   severity: 'warning',  msg: '상품 집기 감지 — POS 신호 대기 중 (고객 #B3C1)', store: '전북대점 A동',    created_at: new Date(Date.now() - 18000).toISOString() },
  { event_type: 'safe',      severity: 'info',     msg: '결제 정상 확인 — 거래 매칭 완료 (고객 #D9E4)',    store: '에코시티 중앙점', created_at: new Date(Date.now() - 35000).toISOString() },
  { event_type: 'loitering', severity: 'warning',  msg: '장시간 배회 감지 (14분 32초) — 고객 #F1A3',      store: '객사로 야간점',   created_at: new Date(Date.now() - 75000).toISOString() },
  { event_type: 'safe',      severity: 'info',     msg: '결제 정상 확인 — 거래 매칭 완료 (고객 #C7B2)',    store: '효자동 복합점',   created_at: new Date(Date.now() - 140000).toISOString() },
  { event_type: 'mismatch',  severity: 'critical', msg: '상품 취득 후 결제 미확인 — 고객 #G5H8',          store: '객사로 야간점',   created_at: new Date(Date.now() - 190000).toISOString() },
  { event_type: 'access',    severity: 'warning',  msg: '제한 구역 접근 감지 — 고객 #K2L9',               store: '전북대점 A동',    created_at: new Date(Date.now() - 310000).toISOString() },
  { event_type: 'safe',      severity: 'info',     msg: '야간 정상 운영 확인 — 자동 점검 완료',            store: '완산 프리미엄점', created_at: new Date(Date.now() - 500000).toISOString() },
]

const formatKRW = (n: number) => {
  if (n >= 100000000) return `${(n / 100000000).toFixed(2)}억`
  if (n >= 10000) return `${Math.floor(n / 10000).toLocaleString()}만`
  return n.toLocaleString()
}

const relativeTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime()
  if (diff < 10000) return '방금 전'
  if (diff < 60000) return `${Math.floor(diff / 1000)}초 전`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`
  return `${Math.floor(diff / 3600000)}시간 전`
}

const GlassCard = ({ children, className = '', glow = false }: { children: React.ReactNode; className?: string; glow?: boolean }) => (
  <div className={`relative rounded-xl border border-white/10 bg-white/5 backdrop-blur-md ${glow ? 'shadow-[0_0_30px_rgba(59,130,246,0.15)]' : 'shadow-lg'} ${className}`}>
    {children}
  </div>
)

const StatusDot = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    online:  'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]',
    offline: 'bg-slate-500',
    warning: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)] animate-pulse',
    active:  'bg-emerald-400',
    error:   'bg-red-400',
  }
  return <span className={`inline-block w-2 h-2 rounded-full ${map[status] ?? 'bg-slate-500'}`} />
}

const StoreSwitcher = ({ stores, selected, onSelect }: { stores: typeof MOCK_STORES; selected: typeof MOCK_STORES[0]; onSelect: (s: typeof MOCK_STORES[0]) => void }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 transition-all">
        <StatusDot status={selected.status} />
        <span className="text-sm font-medium text-white">{selected.name}</span>
        <span className="text-xs text-slate-500 hidden sm:block">{selected.district}</span>
        <ChevronDown size={13} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-2 left-0 w-72 bg-slate-900/98 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
          <div className="p-2">
            <p className="text-xs text-slate-500 px-2 py-1.5">등록된 매장 ({stores.length}개)</p>
            {stores.map(s => (
              <button key={s.id} onClick={() => { onSelect(s); setOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-white/5 transition-all ${s.id === selected.id ? 'bg-blue-500/10 border border-blue-500/20' : ''}`}>
                <StatusDot status={s.status} />
                <div className="flex-1">
                  <p className="text-sm text-white">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.district} · {s.is_24h ? '24시간' : '시간제'}</p>
                </div>
                {s.id === selected.id && <ChevronRight size={12} className="text-blue-400" />}
              </button>
            ))}
            <div className="border-t border-white/10 mt-2 pt-2">
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-blue-400 hover:bg-blue-500/10 transition-all">
                <Plus size={12} /> 새 매장 등록
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const CCTVMonitor = ({ privacyBlur, setPrivacyBlur }: { privacyBlur: boolean; setPrivacyBlur: (v: boolean) => void }) => {
  const [scanLine, setScanLine] = useState(0)
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    const t = setInterval(() => { setScanLine(p => (p + 2) % 100); setFrame(p => p + 1) }, 50)
    return () => clearInterval(t)
  }, [])
  return (
    <GlassCard className="overflow-hidden" glow>
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Camera size={15} className="text-blue-400" />
          <span className="text-sm font-semibold text-white">실시간 CCTV 모니터</span>
          <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" />LIVE
          </span>
        </div>
        <button onClick={() => setPrivacyBlur(!privacyBlur)}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${privacyBlur ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'}`}>
          {privacyBlur ? <EyeOff size={11} /> : <Eye size={11} />} 개인정보 보호 마스킹
        </button>
      </div>
      <div className="relative bg-slate-950 overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(59,130,246,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.4) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute left-0 right-0 h-px pointer-events-none z-20 opacity-40" style={{ top: `${scanLine}%`, background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.9), transparent)' }} />
        <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 640 360">
          {[0, 160, 320, 480, 640].map((x, i) => <line key={i} x1={320} y1={120} x2={x} y2={360} stroke="#3b82f6" strokeWidth="0.5" />)}
          <rect x="40" y="150" width="120" height="160" fill="rgba(30,41,59,0.8)" rx="2" />
          <rect x="480" y="150" width="120" height="160" fill="rgba(30,41,59,0.8)" rx="2" />
        </svg>
        {MOCK_CUSTOMERS.map(c => (
          <div key={c.id} className="absolute transition-all duration-1000" style={{ left: `${c.x + Math.sin(frame * 0.03 + c.id.charCodeAt(0)) * 1.5}%`, top: `${c.y + Math.cos(frame * 0.02 + c.id.charCodeAt(0)) * 1}%`, width: `${c.w}%`, height: `${c.h}%` }}>
            {privacyBlur && <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full z-10" style={{ background: 'rgba(59,130,246,0.4)', backdropFilter: 'blur(8px)', border: '1px solid rgba(59,130,246,0.5)' }} />}
            <div className={`absolute inset-0 rounded ${c.status === 'alert' ? 'border-2 border-red-400 shadow-[0_0_12px_rgba(248,113,113,0.5)]' : 'border border-emerald-400/70'}`}>
              <span className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 ${c.status === 'alert' ? 'border-red-400' : 'border-emerald-400'}`} />
              <span className={`absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 ${c.status === 'alert' ? 'border-red-400' : 'border-emerald-400'}`} />
              <span className={`absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 ${c.status === 'alert' ? 'border-red-400' : 'border-emerald-400'}`} />
              <span className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 ${c.status === 'alert' ? 'border-red-400' : 'border-emerald-400'}`} />
            </div>
            <div className={`absolute -top-6 left-0 whitespace-nowrap text-xs px-1.5 py-0.5 rounded font-mono ${c.status === 'alert' ? 'bg-red-500/80 text-white' : 'bg-emerald-500/80 text-white'}`}>
              고객 #{c.id} · {c.action}
            </div>
          </div>
        ))}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-red-500/20 border border-red-500/40 backdrop-blur-sm rounded-lg px-3 py-1.5">
            <AlertTriangle size={11} className="text-red-400 animate-pulse" />
            <span className="text-xs text-red-300 font-mono">긴급: 고객 #A7F2 — 결제 미확인</span>
          </div>
          <div className="bg-black/40 border border-white/10 backdrop-blur-sm rounded-lg px-2 py-1">
            <span className="text-xs text-slate-400 font-mono">CAM-03 · 객사로 야간점</span>
          </div>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-400 bg-black/50 px-2 py-1 rounded">{new Date().toLocaleTimeString('ko-KR')}</span>
            <span className="text-xs font-mono text-slate-400 bg-black/50 px-2 py-1 rounded">FPS 24 · 1080p</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Scan size={11} className="text-blue-400" />
            <span className="text-xs text-blue-400 font-mono">객체 추적 중: {MOCK_CUSTOMERS.length}명</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 p-3 border-t border-white/10">
        {['CAM-01', 'CAM-02', 'CAM-03', 'CAM-04'].map((cam, i) => (
          <button key={cam} className={`rounded-lg text-xs font-mono py-1.5 border transition-all ${i === 2 ? 'border-blue-500/60 bg-blue-500/20 text-blue-300' : 'border-white/10 bg-white/5 text-slate-500 hover:text-slate-300'}`}>
            <span className="flex items-center justify-center gap-1">
              {i === 2 && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />}{cam}
            </span>
          </button>
        ))}
      </div>
    </GlassCard>
  )
}

const CrossCheckPanel = () => {
  const [activeStep, setActiveStep] = useState(0)
  const [result, setResult] = useState<null | { type: string; label: string; desc: string }>(null)
  const STEPS = [
    { icon: Camera,      label: 'AI 비전 감지',  sub: '엣지 카메라 → 행동 분석',   color: 'blue' },
    { icon: Scan,        label: '객체 식별',      sub: '고객 ID 추적 + BBox',        color: 'blue' },
    { icon: Database,    label: 'POS 신호 조회',  sub: '90초 내 결제 확인',          color: 'amber' },
    { icon: Shield,      label: '교차 검증',      sub: 'AI 이벤트 ↔ 거래 매칭',     color: 'amber' },
    { icon: CheckCircle, label: '결과 판정',      sub: '안전 / 긴급 알림',           color: 'emerald' },
  ]
  const RESULTS = [
    { type: 'safe',    label: '안전 확인', desc: '결제 정상 매칭 완료' },
    { type: 'alert',   label: '긴급 알림', desc: '결제 미확인 → 경보 발생' },
    { type: 'pending', label: '검증 중',   desc: 'POS 신호 대기 (78초 경과)' },
  ]
  const COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
    blue:    { bg: 'bg-blue-500/20',    border: 'border-blue-500/40',    text: 'text-blue-400',    glow: 'shadow-[0_0_12px_rgba(59,130,246,0.4)]' },
    amber:   { bg: 'bg-amber-500/20',   border: 'border-amber-500/40',   text: 'text-amber-400',   glow: 'shadow-[0_0_12px_rgba(251,191,36,0.4)]' },
    emerald: { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-400', glow: 'shadow-[0_0_12px_rgba(52,211,153,0.4)]' },
  }
  useEffect(() => {
    const t = setInterval(() => {
      setActiveStep(p => {
        const next = (p + 1) % (STEPS.length + 2)
        if (next >= STEPS.length) setResult(RESULTS[Math.floor(Math.random() * RESULTS.length)])
        else setResult(null)
        return next
      })
    }, 1200)
    return () => clearInterval(t)
  }, [])
  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={15} className="text-amber-400" />
        <span className="text-sm font-semibold text-white">실시간 검증 시스템</span>
        <span className="ml-auto text-xs font-mono text-emerald-400 flex items-center gap-1"><Activity size={10} className="animate-pulse" /> 엔진 가동 중</span>
      </div>
      <div className="space-y-2">
        {STEPS.map((step, i) => {
          const c = COLORS[step.color]
          const isActive = activeStep === i
          const isDone = activeStep > i
          return (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-500 ${isActive ? `${c.bg} ${c.border} ${c.glow}` : isDone ? 'bg-emerald-500/20 border-emerald-500/40' : 'bg-white/5 border-white/10'}`}>
                {isDone ? <CheckCircle size={13} className="text-emerald-400" /> : <step.icon size={13} className={isActive ? c.text : 'text-slate-500'} />}
              </div>
              <div className="flex-1">
                <p className={`text-xs font-medium ${isActive ? 'text-white' : isDone ? 'text-slate-300' : 'text-slate-500'}`}>{step.label}</p>
                <p className="text-xs text-slate-600">{step.sub}</p>
              </div>
              {isActive && (
                <div className="flex gap-0.5">
                  {[0, 1, 2].map(j => <div key={j} className={`w-1 h-3 rounded-full ${c.bg.replace('/20', '/60')}`} style={{ animation: `pulse 0.8s ${j * 0.15}s infinite` }} />)}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {result && (
        <div className={`mt-3 p-3 rounded-lg border ${result.type === 'safe' ? 'bg-emerald-500/10 border-emerald-500/30' : result.type === 'alert' ? 'bg-red-500/10 border-red-500/30 animate-pulse' : 'bg-amber-500/10 border-amber-500/30'}`}>
          <div className="flex items-center gap-2">
            {result.type === 'safe' ? <CheckCircle size={13} className="text-emerald-400" /> : result.type === 'alert' ? <XCircle size={13} className="text-red-400" /> : <Clock size={13} className="text-amber-400" />}
            <span className={`text-xs font-bold ${result.type === 'safe' ? 'text-emerald-400' : result.type === 'alert' ? 'text-red-400' : 'text-amber-400'}`}>{result.label}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{result.desc}</p>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10">
        <div className="text-center"><p className="text-base font-bold text-emerald-400 font-mono">98.4%</p><p className="text-xs text-slate-500">감지 정확도</p></div>
        <div className="text-center border-x border-white/10"><p className="text-base font-bold text-blue-400 font-mono">1.2s</p><p className="text-xs text-slate-500">평균 응답</p></div>
        <div className="text-center"><p className="text-base font-bold text-amber-400 font-mono">247</p><p className="text-xs text-slate-500">오늘 처리</p></div>
      </div>
    </GlassCard>
  )
}

const HeatmapPanel = () => {
  const [districts, setDistricts] = useState(MOCK_DISTRICTS)
  useEffect(() => {
    const t = setInterval(() => {
      setDistricts(prev => prev.map(d => ({ ...d, risk_score: Math.max(10, Math.min(99, d.risk_score + (Math.random() - 0.5) * 4)), alert_count: Math.max(0, d.alert_count + (Math.random() > 0.85 ? 1 : Math.random() > 0.7 ? -1 : 0)) })))
    }, 3000)
    return () => clearInterval(t)
  }, [])
  const rc = (r: number) => r >= 75 ? { bg: 'bg-red-500/20', border: 'border-red-500/40', text: 'text-red-400', bar: 'bg-red-500', label: '위험' } : r >= 50 ? { bg: 'bg-amber-500/20', border: 'border-amber-500/40', text: 'text-amber-400', bar: 'bg-amber-500', label: '주의' } : { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-400', bar: 'bg-emerald-500', label: '정상' }
  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <MapPin size={15} className="text-blue-400" />
        <span className="text-sm font-semibold text-white">전주 지역 위험도 히트맵</span>
        <span className="ml-auto text-xs text-slate-500 font-mono">3초 갱신</span>
      </div>
      <div className="space-y-2.5">
        {[...districts].sort((a, b) => b.risk_score - a.risk_score).map(d => {
          const c = rc(d.risk_score)
          return (
            <div key={d.id} className={`p-2.5 rounded-lg border ${c.bg} ${c.border} transition-all duration-700`}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-white">{d.district}</span>
                  {d.alert_count > 0 && <span className={`text-xs px-1.5 py-0.5 rounded-full font-mono ${c.bg} ${c.text} border ${c.border}`}>알림 {d.alert_count}</span>}
                </div>
                <span className={`text-sm font-bold font-mono ${c.text}`}>{Math.round(d.risk_score)}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${c.bar}`} style={{ width: `${d.risk_score}%` }} />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-slate-500">{d.store_count}개 매장</span>
                <span className={`text-xs ${c.text}`}>{c.label}</span>
              </div>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}

const SavingsTracker = () => {
  const [savings, setSavings] = useState(847320000)
  const [prevented, setPrevented] = useState(1847)
  useEffect(() => {
    const t = setInterval(() => {
      setSavings(p => p + Math.floor(Math.random() * 5000 + 2000))
      if (Math.random() > 0.97) setPrevented(p => p + 1)
    }, 2000)
    return () => clearInterval(t)
  }, [])
  const BARS = [62, 71, 58, 84, 79, 73, 88, 91, 76, 83, 69, 95]
  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp size={15} className="text-emerald-400" />
        <span className="text-sm font-semibold text-white">누적 인건비 절감액</span>
      </div>
      <div className="flex items-end gap-4 mb-4">
        <div>
          <p className="text-3xl font-bold text-emerald-400 font-mono tracking-tight">₩{formatKRW(savings)}</p>
          <p className="text-xs text-slate-400 mt-0.5">2024년 1월 서비스 개시 이래 누계</p>
        </div>
        <div className="text-right ml-auto">
          <p className="text-sm font-semibold text-white font-mono">₩7,341만</p>
          <p className="text-xs text-slate-500">이번 달</p>
        </div>
      </div>
      <div className="flex items-end gap-1 h-14 mb-1">
        {BARS.map((h, i) => (
          <div key={i} className="flex-1" style={{ height: `${h}%` }}>
            <div className="w-full h-full rounded-sm" style={{ background: i === 11 ? 'linear-gradient(to top, #10b981, #34d399)' : 'rgba(16,185,129,0.3)' }} />
          </div>
        ))}
      </div>
      <div className="flex mb-3">
        {['1','2','3','4','5','6','7','8','9','10','11','12'].map(m => (
          <div key={m} className="flex-1 text-center"><span className="text-slate-600" style={{ fontSize: '9px' }}>{m}</span></div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
        <div className="bg-white/5 rounded-lg p-2">
          <p className="text-sm font-bold text-white font-mono">{prevented.toLocaleString()}건</p>
          <p className="text-xs text-slate-400">손실 예방 건수</p>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <p className="text-sm font-bold text-blue-400 font-mono">₩{formatKRW(Math.round(savings / Math.max(prevented, 1)))}</p>
          <p className="text-xs text-slate-400">건당 절감액</p>
        </div>
      </div>
    </GlassCard>
  )
}

const EventLog = ({ events }: { events: typeof INITIAL_EVENTS }) => {
  const logRef = useRef<HTMLDivElement>(null)
  const cfg: Record<string, { icon: any; color: string; bg: string }> = {
    mismatch:  { icon: XCircle,       color: 'text-red-400',    bg: 'bg-red-500/10' },
    picking:   { icon: AlertTriangle, color: 'text-amber-400',  bg: 'bg-amber-500/10' },
    safe:      { icon: CheckCircle,   color: 'text-emerald-400',bg: 'bg-emerald-500/10' },
    loitering: { icon: Clock,         color: 'text-amber-400',  bg: 'bg-amber-500/10' },
    access:    { icon: Lock,          color: 'text-orange-400', bg: 'bg-orange-500/10' },
    alert:     { icon: AlertTriangle, color: 'text-red-400',    bg: 'bg-red-500/10' },
  }
  return (
    <GlassCard className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Radio size={13} className="text-blue-400 animate-pulse" />
          <span className="text-sm font-semibold text-white">보안 이벤트 로그</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-mono">{events.length}건</span>
          <Filter size={12} className="text-slate-500" />
        </div>
      </div>
      <div ref={logRef} className="overflow-y-auto p-2 max-h-72">
        {events.map((e, i) => {
          const c = cfg[e.event_type] ?? cfg.safe
          const Icon = c.icon
          return (
            <div key={i} className={`flex gap-3 p-2.5 rounded-lg mb-1.5 ${c.bg} border border-white/5`}>
              <Icon size={13} className={`flex-shrink-0 mt-0.5 ${c.color}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-200 leading-relaxed">{e.msg}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500 truncate">{e.store}</span>
                  <span className="text-xs text-slate-600 flex-shrink-0">{relativeTime(e.created_at)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}

export default function JeonjuAIGuard() {
  const supabase = createClient()
  const router = useRouter()
  const [stores, setStores] = useState(MOCK_STORES)
  const [selectedStore, setSelectedStore] = useState(MOCK_STORES[0])
  const [privacyBlur, setPrivacyBlur] = useState(true)
  const [events, setEvents] = useState(INITIAL_EVENTS)
  const [alertCount, setAlertCount] = useState(12)
  const [onlineCount, setOnlineCount] = useState(1247)
  const [userEmail, setUserEmail] = useState('')
  const [userName, setUserName] = useState('')
  const [time, setTime] = useState(new Date())
  const [supabaseConnected, setSupabaseConnected] = useState(false)

  // Supabase에서 매장 데이터 로드
  // 로그인 상태 확인
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setSupabaseConnected(true)
        setUserEmail(session.user.email ?? '')
        setUserName(session.user.email?.split('@')[0] ?? '사용자')
      }
    }
    checkSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSupabaseConnected(!!session)
    })
    return () => subscription.unsubscribe()
  }, [])
  useEffect(() => {
    const loadStores = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('stores')
        .select('*')
      
      if (data && data.length > 0) {
        setStores(data as any)
        setSelectedStore(data[0] as any)
        setSupabaseConnected(true)
        setOnlineCount(data.filter((s: any) => s.status === 'online').length)
      } else if (user) {
        router.push('/onboarding')
      }
    }
    loadStores()

    // 실시간 매장 상태 업데이트
    const channel = supabase
      .channel('stores')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'stores'
      }, () => { loadStores() })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  // Supabase Realtime 이벤트 구독
  useEffect(() => {
    const channel = supabase
      .channel('security_events')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'security_events'
      }, (payload) => {
        const e = payload.new as any
        setEvents(prev => [{
          event_type: e.event_type,
          severity: e.severity,
          msg: `${e.event_type} 감지 — 고객 #${e.object_id ?? '???'}`,
          store: selectedStore.name,
          created_at: e.created_at,
        }, ...prev.slice(0, 29)])
        if (e.severity === 'critical') setAlertCount(p => p + 1)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [selectedStore])
  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date())
      if (Math.random() > 0.65) {
        const tpl = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)]
        setEvents(prev => [{ ...tpl, store: stores[Math.floor(Math.random() * stores.length)].name, created_at: new Date().toISOString() }, ...prev.slice(0, 29)])
      }
      setOnlineCount(p => Math.max(1200, Math.min(1300, p + (Math.random() > 0.5 ? 1 : -1))))
      setAlertCount(p => Math.max(0, p + (Math.random() > 0.82 ? 1 : Math.random() > 0.65 ? -1 : 0)))
    }, 3000)
    return () => clearInterval(t)
  }, [stores])

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: 'sans-serif' }}>
      <style>{`
        @keyframes gridPulse { 0%,100%{opacity:0.03} 50%{opacity:0.06} }
        .grid-bg { background-image: linear-gradient(rgba(59,130,246,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.06) 1px, transparent 1px); background-size: 48px 48px; animation: gridPulse 4s ease-in-out infinite; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>
      <div className="fixed inset-0 grid-bg pointer-events-none" />
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-600/5 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        <header className="border-b border-white/10 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-40">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="relative w-9 h-9">
                  <div className="absolute inset-0 bg-blue-500 rounded-xl opacity-20 blur-sm" />
                  <div className="relative w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center">
                    <Shield size={17} className="text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white">JEONJU AI-GUARD</h1>
                  <p className="text-xs text-slate-500 font-mono">v2.0 무인매장 관제 플랫폼</p>
                </div>
                <div className="hidden lg:flex items-center gap-1.5 ml-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-emerald-400 font-mono">시스템 정상 가동</span>
                </div>
              </div>
              <StoreSwitcher stores={stores} selected={selectedStore} onSelect={setSelectedStore} />
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-sm font-mono text-slate-500 hidden md:block">{time.toLocaleTimeString('ko-KR')}</span>
                <button className="relative p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all">
                  <Bell size={15} className="text-slate-300" />
                  {alertCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center font-mono text-white">{alertCount > 9 ? '9+' : alertCount}</span>}
                </button>
                <button className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all hidden sm:block">
                  <Settings size={15} className="text-slate-300" />
                </button>
                <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                {supabaseConnected ? (
                    <>
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-full flex items-center justify-center text-xs font-bold">김</div>
                      <div className="hidden lg:block">
                        <p className="text-xs font-medium text-white">김대표</p>
                        <p className="text-xs text-slate-500">오너 · Pro 플랜</p>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={() => window.location.href = '/login'}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all"
                    >
                      <Store size={13} />
                      매장 등록하기
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="border-b border-white/5 bg-slate-900/40">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2">
            <div className="flex items-center gap-5 overflow-x-auto">
              {[
                { icon: Building2,     label: '총 관제 매장',  value: '1,300개',                              color: 'text-white' },
                { icon: Wifi,          label: '온라인',         value: `${onlineCount.toLocaleString()}개`,    color: 'text-emerald-400' },
                { icon: WifiOff,       label: '오프라인',       value: `${(1300 - onlineCount).toLocaleString()}개`, color: 'text-slate-500' },
                { icon: AlertTriangle, label: '활성 알림',      value: `${alertCount}건`,                      color: alertCount > 10 ? 'text-red-400' : 'text-amber-400' },
                { icon: Shield,        label: '오늘 보안 점수', value: '94.7점',                               color: 'text-blue-400' },
                { icon: Activity,      label: 'AI 엔진',        value: '정상 가동',                            color: 'text-emerald-400' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 flex-shrink-0">
                  <item.icon size={12} className={item.color} />
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <span className={`text-xs font-semibold font-mono ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Store size={14} className="text-blue-400" />
            <h2 className="text-base font-bold text-white">{selectedStore.name}</h2>
            <StatusDot status={selectedStore.status} />
            <span className={`text-xs font-mono ${selectedStore.status === 'online' ? 'text-emerald-400' : selectedStore.status === 'warning' ? 'text-amber-400' : 'text-slate-500'}`}>
              {selectedStore.status === 'online' ? '온라인' : selectedStore.status === 'warning' ? '경고' : '오프라인'}
            </span>
            <span className="text-slate-700">·</span>
            <span className="text-xs text-slate-500">{selectedStore.address}</span>
            {selectedStore.is_24h && <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">24시간</span>}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {[
              { icon: Eye,          label: '오늘 감지 이벤트', value: `${events.length}건`, color: 'text-blue-400' },
              { icon: AlertTriangle,label: '미결 알림',         value: `${alertCount}건`,   color: 'text-red-400' },
              { icon: CheckCircle,  label: '결제 정상 매칭',   value: '98.4%',             color: 'text-emerald-400' },
              { icon: Users,        label: '현재 고객 수',      value: `${MOCK_CUSTOMERS.length}명`, color: 'text-amber-400' },
            ].map((m, i) => (
              <GlassCard key={i} className="p-4">
                <div className={`p-2 rounded-lg bg-white/5 ${m.color} w-fit mb-2`}><m.icon size={15} /></div>
                <p className="text-2xl font-bold text-white font-mono">{m.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{m.label}</p>
              </GlassCard>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-4"><CCTVMonitor privacyBlur={privacyBlur} setPrivacyBlur={setPrivacyBlur} /></div>
            <div className="space-y-4"><CrossCheckPanel /><HeatmapPanel /></div>
            <div className="space-y-4"><SavingsTracker /><EventLog events={events} /></div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-600">© 2025 JEONJU AI-GUARD · 전주시 무인매장 통합 관제 솔루션</span>
            <span className="text-xs text-slate-600 font-mono">Next.js 14 · Supabase RLS · Edge AI Engine</span>
          </div>
        </main>
      </div>
    </div>
  )
}