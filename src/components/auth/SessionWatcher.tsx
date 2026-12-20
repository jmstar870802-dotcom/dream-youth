// 브라우저 종료 시 자동 로그아웃을 감지하는 클라이언트 컴포넌트
'use client'
import { useEffect, useState } from 'react'
import { getSession, signOut, useSession } from 'next-auth/react'
import Button from '@/components/ui/button/Button'
import { Modal } from '@/components/ui/modal'
import { SESSION_MAX_AGE } from '@/lib/session'

const TAB_ID = Math.random().toString(36).slice(2)
const CHANNEL_NAME = 'dc_session'
const PERSIST_KEY = 'dcLoggedIn'
const SESSION_KEY = 'dcTabActive'
const REFRESH_INTERVAL = 30 * 60 * 1000
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel']
const EXPIRES_KEY = 'dcExpiresAt'
const EXPIRY_CHECK_INTERVAL = 10 * 1000

export default function SessionWatcher() {
  const { data: session, status } = useSession()
  const [isExpired, setIsExpired] = useState(false)

  // 세션이 갱신될 때마다 만료 예정 시각을 기록 (모든 탭이 공유)
  useEffect(() => {
    if (!session?.expires) return
    localStorage.setItem(EXPIRES_KEY, String(Date.now() + SESSION_MAX_AGE * 1000))
  }, [session?.expires])

  // 만료 예정 시각이 지나면 안내창 표시. 서버에 조회하면 세션이 연장되므로 기록한 시각으로 판단
  useEffect(() => {
    if (status === 'loading') return

    const check = () => {
      const expiresAt = Number(localStorage.getItem(EXPIRES_KEY))
      if (!expiresAt) return
      if (Date.now() >= expiresAt) setIsExpired(true)
      // 만료 전에 로그아웃 상태가 된 것은 직접 로그아웃한 경우
      else if (status === 'unauthenticated') localStorage.removeItem(EXPIRES_KEY)
    }

    const first = setTimeout(check, 0)
    const timer = status === 'authenticated' ? setInterval(check, EXPIRY_CHECK_INTERVAL) : undefined
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [status])

  const confirmExpired = () => {
    localStorage.removeItem(EXPIRES_KEY)
    signOut({ callbackUrl: '/signin' })
  }

  // 활동이 감지되면 30분에 한 번 세션을 갱신해 만료 시간을 연장
  useEffect(() => {
    if (status !== 'authenticated') return

    let lastRefresh = Date.now()
    const handleActivity = () => {
      if (Date.now() - lastRefresh < REFRESH_INTERVAL) return
      lastRefresh = Date.now()
      // 다른 탭에는 자동으로 전달되지만 현재 탭의 만료 예정 시각은 직접 갱신
      getSession().then((renewed) => {
        if (renewed) localStorage.setItem(EXPIRES_KEY, String(Date.now() + SESSION_MAX_AGE * 1000))
      })
    }

    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, handleActivity, true))
    return () =>
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, handleActivity, true))
  }, [status])

  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated') {
      localStorage.removeItem(PERSIST_KEY)
      return
    }

    // authenticated: 브라우저 종료 후 재시작 여부 감지
    const ch = new BroadcastChannel(CHANNEL_NAME)

    // 다른 탭의 ping에 응답
    ch.onmessage = (e) => {
      if (e.data?.type === 'ping' && e.data.from !== TAB_ID) {
        ch.postMessage({ type: 'alive', to: e.data.from })
      }
    }

    const needsCheck = !sessionStorage.getItem(SESSION_KEY) && localStorage.getItem(PERSIST_KEY)

    if (needsCheck) {
      // sessionStorage 없고 localStorage 있음 = 브라우저 재시작 가능성
      // 다른 열린 탭이 있는지 BroadcastChannel로 확인
      const checkCh = new BroadcastChannel(CHANNEL_NAME)
      let otherTabAlive = false

      checkCh.onmessage = (e) => {
        if (e.data?.type === 'alive' && e.data.to === TAB_ID) {
          otherTabAlive = true
        }
      }

      checkCh.postMessage({ type: 'ping', from: TAB_ID })

      setTimeout(() => {
        checkCh.close()
        if (!otherTabAlive) {
          // 응답 없음 = 다른 탭 없음 = 브라우저 재시작 → 로그아웃
          signOut({ callbackUrl: '/signin' })
        } else {
          // 다른 탭 존재 = 새 탭 열기 → 정상 세션 유지
          sessionStorage.setItem(SESSION_KEY, '1')
          localStorage.setItem(PERSIST_KEY, '1')
        }
      }, 300)
    } else {
      sessionStorage.setItem(SESSION_KEY, '1')
      localStorage.setItem(PERSIST_KEY, '1')
    }

    return () => ch.close()
  }, [status])

  return (
    <Modal isOpen={isExpired} onClose={confirmExpired} showCloseButton={false} className="m-4 max-w-[400px] p-6">
      <p className="py-4 text-center text-gray-800 dark:text-white/90">
        오랫동안 활동이 없어 자동로그아웃 됩니다.
      </p>
      <div className="flex justify-center">
        <Button size="sm" buttonType="button" onClick={confirmExpired}>확인</Button>
      </div>
    </Modal>
  )
}
