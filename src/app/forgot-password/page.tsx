'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Shield, Mail, Loader2, ArrowLeft, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'notfound'>('idle')

  const handleReset = async () => {
    setLoading(true)
    setStatus('idle')

    // 가입 여부 확인 (signInWithOtp로 존재 체크)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })

    if (error) {
      setStatus('notfound')
    } else {
      setStatus('success')
    }
    setLoading(false)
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
          <p className="text-slate-400 text-sm mt-1">무인매장 관제 플랫폼</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-md">
          <div className="flex items-center gap-3 mb-2">
            <button onClick={() => router.push('/login')}
              className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={18} />
            </button>
            <h2 className="text-lg font-semibold text-white">비밀번호 찾기</h2>
          </div>
          <p className="text-xs text-slate-500 mb-6 ml-7">
            가입한 이메일을 입력하면 초기화 링크를 보내드려요.
          </p>

          {/* 이메일 입력 */}
          <div className="mb-6">
            <label className="text-xs text-slate-400 mb-1.5 block">이메일</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" value={email}
                onChange={e => { setEmail(e.target.value); setStatus('idle') }}
                onKeyDown={e => e.key === 'Enter' && handleReset()}
                placeholder="가입한 이메일 입력"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all" />
            </div>
          </div>

          {/* 상태 메시지 */}
          {status === 'success' && (
            <div className="flex items-start gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2.5 mb-4">
              <CheckCircle size={14} className="text-emerald-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-emerald-400">
                비밀번호 초기화 링크를 <span className="font-semibold">{email}</span> 으로 보냈어요. 이메일을 확인해주세요!
              </p>
            </div>
          )}
          {status === 'notfound' && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5 mb-4">
              <p className="text-xs text-red-400">가입되지 않은 이메일입니다.</p>
            </div>
          )}

          <button onClick={handleReset}
            disabled={loading || !email || status === 'success'}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
            {loading ? <Loader2 size={16} className="animate-spin" /> : '초기화 링크 보내기'}
          </button>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          © 2025 JEONJU AI-GUARD · 전주시 무인매장 통합 관제
        </p>
      </div>
    </div>
  )
}