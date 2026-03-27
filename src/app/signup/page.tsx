'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Shield, Mail, Lock, Loader2, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SignUpPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showPwConfirm, setShowPwConfirm] = useState(false)

  const passwordMatch = password && passwordConfirm && password === passwordConfirm
  const passwordMismatch = password && passwordConfirm && password !== passwordConfirm

  const handleSignUp = async () => {
    if (password !== passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    if (password.length < 6) {
      setError('비밀번호는 6자리 이상이어야 합니다.')
      return
    }
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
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

          {/* 뒤로가기 */}
          <button onClick={() => router.push('/login')}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft size={14} />
            로그인으로 돌아가기
          </button>

          <h2 className="text-lg font-semibold text-white mb-6">회원가입</h2>

          {success ? (
            /* 가입 완료 화면 */
            <div className="flex flex-col items-center py-6 gap-4">
              <div className="w-14 h-14 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex items-center justify-center">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <p className="text-white font-semibold text-center">가입 완료!</p>
              <p className="text-slate-400 text-sm text-center leading-relaxed">
                <span className="text-blue-400">{email}</span>로<br />
                인증 링크를 보냈어요.<br />
                이메일을 확인해서 인증을 완료해주세요.
              </p>
              <button onClick={() => router.push('/login')}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all mt-2">
                로그인 하러 가기
              </button>
            </div>
          ) : (
            <>
              {/* 이메일 */}
              <div className="mb-4">
                <label className="text-xs text-slate-400 mb-1.5 block">이메일</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>

              {/* 비밀번호 */}
              <div className="mb-4">
                <label className="text-xs text-slate-400 mb-1.5 block">비밀번호 (6자리 이상)</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="비밀번호 입력"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                  <button onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* 비밀번호 확인 */}
              <div className="mb-6">
                <label className="text-xs text-slate-400 mb-1.5 block">비밀번호 확인</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPwConfirm ? 'text' : 'password'}
                    value={passwordConfirm}
                    onChange={e => setPasswordConfirm(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSignUp()}
                    placeholder="비밀번호 재입력"
                    className={`w-full bg-white/5 border rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all ${
                      passwordMismatch ? 'border-red-500/50' :
                      passwordMatch ? 'border-emerald-500/50' :
                      'border-white/10 focus:border-blue-500/50'
                    }`}
                  />
                  <button onClick={() => setShowPwConfirm(!showPwConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPwConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {passwordMismatch && (
                  <p className="text-xs text-red-400 mt-1.5">비밀번호가 일치하지 않아요</p>
                )}
                {passwordMatch && (
                  <p className="text-xs text-emerald-400 mt-1.5">비밀번호가 일치해요 ✓</p>
                )}
              </div>

              {error && (
                <div className="text-xs px-3 py-2 rounded-lg mb-4 bg-red-500/10 text-red-400 border border-red-500/20">
                  {error}
                </div>
              )}

              <button
                onClick={handleSignUp}
                disabled={loading || !email || !password || !passwordConfirm}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : '회원가입'}
              </button>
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