'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Shield, Store, MapPin, Clock, Loader2, ChevronRight, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

const DISTRICTS = ['전북대', '에코시티', '객사', '효자동', '완산구', '덕진구', '기타']

export default function OnboardingPage() {
  const supabase = createClient()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 사업자 정보
  const [bizName, setBizName] = useState('')

  // 매장 정보
  const [storeName, setStoreName] = useState('')
  const [district, setDistrict] = useState('')
  const [address, setAddress] = useState('')
  const [is24h, setIs24h] = useState(false)
  const [openTime, setOpenTime] = useState('09:00')
  const [closeTime, setCloseTime] = useState('22:00')

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // 1. 테넌트 생성
    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .insert({ name: bizName, plan: 'starter', max_stores: 5, max_devices: 10 })
      .select()
      .single()

    if (tenantError) { setError('오류가 발생했습니다. 다시 시도해주세요.'); setLoading(false); return }

    // 2. 유저 정보 등록
    await supabase.from('users').insert({
      id: user.id,
      tenant_id: tenant.id,
      full_name: bizName,
      role: 'owner'
    })

    // 3. 첫 매장 등록
    const { error: storeError } = await supabase.from('stores').insert({
      tenant_id: tenant.id,
      name: storeName,
      district: district,
      address: address,
      is_24h: is24h,
      open_time: is24h ? null : openTime,
      close_time: is24h ? null : closeTime,
      status: 'online'
    })

    if (storeError) { setError('매장 등록 중 오류가 발생했습니다.'); setLoading(false); return }

    router.push('/')
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4"
      style={{ fontFamily: "'Noto Sans KR', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&display=swap');`}</style>

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-emerald-600/8 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* 로고 */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <Shield size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">JEONJU AI-GUARD</h1>
          <p className="text-slate-400 text-sm mt-1">시작하기</p>
        </div>

        {/* 스텝 표시 */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step > s ? 'bg-emerald-500 text-white' :
                step === s ? 'bg-blue-600 text-white' :
                'bg-white/10 text-slate-500'
              }`}>
                {step > s ? <CheckCircle size={14} /> : s}
              </div>
              {s < 2 && <div className={`w-12 h-px ${step > s ? 'bg-emerald-500' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-md">

          {/* STEP 1 — 사업자 정보 */}
          {step === 1 && (
            <>
              <h2 className="text-lg font-semibold text-white mb-1">사업자 정보</h2>
              <p className="text-xs text-slate-500 mb-6">서비스에서 사용할 상호명을 입력해주세요.</p>

              <div className="mb-6">
                <label className="text-xs text-slate-400 mb-1.5 block">상호명 / 브랜드명</label>
                <div className="relative">
                  <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={bizName}
                    onChange={e => setBizName(e.target.value)}
                    placeholder="예) 김현빈 무인유통"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!bizName}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                다음 <ChevronRight size={15} />
              </button>
            </>
          )}

          {/* STEP 2 — 첫 매장 등록 */}
          {step === 2 && (
            <>
              <h2 className="text-lg font-semibold text-white mb-1">첫 번째 매장 등록</h2>
              <p className="text-xs text-slate-500 mb-6">나중에 대시보드에서 추가할 수 있어요.</p>

              <div className="space-y-4 mb-6">
                {/* 매장명 */}
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">매장명</label>
                  <div className="relative">
                    <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="text" value={storeName} onChange={e => setStoreName(e.target.value)}
                      placeholder="예) 전북대점 A동"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all" />
                  </div>
                </div>

                {/* 구역 */}
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">구역</label>
                  <div className="grid grid-cols-4 gap-2">
                    {DISTRICTS.map(d => (
                      <button key={d} onClick={() => setDistrict(d)}
                        className={`py-2 rounded-xl text-xs font-medium border transition-all ${
                          district === d
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-blue-500/50 hover:text-white'
                        }`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 주소 */}
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">주소</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="text" value={address} onChange={e => setAddress(e.target.value)}
                      placeholder="예) 전주시 덕진구 백제대로 567"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all" />
                  </div>
                </div>

                {/* 운영시간 */}
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">운영시간</label>
                  <div className="flex items-center gap-2 mb-2">
                    <button onClick={() => setIs24h(!is24h)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs transition-all ${
                        is24h ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                        : 'bg-white/5 border-white/10 text-slate-400'
                      }`}>
                      <Clock size={12} /> 24시간 운영
                    </button>
                  </div>
                  {!is24h && (
                    <div className="flex items-center gap-2">
                      <input type="time" value={openTime} onChange={e => setOpenTime(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      <span className="text-slate-500 text-xs">~</span>
                      <input type="time" value={closeTime} onChange={e => setCloseTime(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="text-xs px-3 py-2 rounded-lg mb-4 bg-red-500/10 text-red-400 border border-red-500/20">
                  {error}
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => setStep(1)}
                  className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl transition-all text-sm">
                  이전
                </button>
                <button onClick={handleSubmit}
                  disabled={loading || !storeName || !district || !address}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : '대시보드 시작하기 🎉'}
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          © 2025 JEONJU AI-GUARD · 전주시 무인매장 통합 관제
        </p>
      </div>
    </div>
  )
}