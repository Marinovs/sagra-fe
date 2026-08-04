'use client'

import { SAGRA_TARGET_DATE } from '@/lib/utils'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

const TARGET_DATE = SAGRA_TARGET_DATE

function getTimeLeft() {
  const now = new Date()
  const diff = TARGET_DATE.getTime() - now.getTime()

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  }
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function CountdownPage() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft())

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      {/* Video full screen */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/video.mp4"
        autoPlay
        loop
        muted
        poster="/images/logo.png"
        title="Sagra Video"
        playsInline
      />

      {/* Overlay scura */}
      <div className="absolute inset-0 z-0 bg-black/70" />

      {/* Contenuto */}
      <div className="relative z-10 flex flex-col items-center px-4 text-center">
        <div className="countdown-card">
          <p className="eyebrow">Prossima edizione</p>

          <h1 className="title">Sagra degli Antichi Sapori</h1>

          <p className="subtitle">11 - 16 Agosto 2026 · Gioia Sannitica, CE</p>

          {/* Countdown */}
          {timeLeft.expired ? (
            <p className="expired-text">🎉 La sagra è iniziata!</p>
          ) : (
            <div className="countdown-grid">
              <div className="unit">
                <span className="value">{pad(timeLeft.days)}</span>
                <span className="label">Giorni</span>
              </div>
              <div className="separator">:</div>
              <div className="unit">
                <span className="value">{pad(timeLeft.hours)}</span>
                <span className="label">Ore</span>
              </div>
              <div className="separator">:</div>
              <div className="unit">
                <span className="value">{pad(timeLeft.minutes)}</span>
                <span className="label">Minuti</span>
              </div>
              <div className="separator">:</div>
              <div className="unit">
                <span className="value">{pad(timeLeft.seconds)}</span>
                <span className="label">Secondi</span>
              </div>
            </div>
          )}

          <Link
            className="pro-loco-link"
            href="https://www.prolocogioiese.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pro Loco Gioiese
          </Link>
        </div>
      </div>

      <style jsx>{`
        .countdown-card {
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          padding: 48px 40px;
          max-width: 680px;
          width: 100%;
          animation: fadeUp 1s ease both;
        }

        .eyebrow {
          text-transform: uppercase;
          letter-spacing: 0.25em;
          font-size: 0.75rem;
          color: #f59e0b;
          margin-bottom: 12px;
          font-weight: 600;
        }

        .title {
          font-size: clamp(2rem, 6vw, 3.5rem);
          font-weight: 800;
          color: #fff;
          margin: 0 0 8px;
          line-height: 1.1;
          text-shadow: 0 2px 20px rgba(0, 0, 0, 0.6);
        }

        .subtitle {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.65);
          margin-bottom: 40px;
          letter-spacing: 0.05em;
        }

        .countdown-grid {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 40px;
          flex-wrap: wrap;
        }

        .unit {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 16px 20px;
          min-width: 80px;
        }

        .value {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 700;
          color: #fff;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
        }

        .label {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: rgba(255, 255, 255, 0.5);
          margin-top: 6px;
          font-weight: 500;
        }

        .separator {
          font-size: 2rem;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.3);
          line-height: 1;
          margin-bottom: 20px;
          align-self: center;
        }

        .expired-text {
          font-size: 1.5rem;
          color: #f59e0b;
          font-weight: 700;
          margin-bottom: 32px;
        }

        .pro-loco-link {
          display: inline-block;
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.8rem;
          text-decoration: none;
          letter-spacing: 0.05em;
          transition: color 0.2s;
          border-bottom: 1px solid rgba(255, 255, 255, 0.2);
          padding-bottom: 2px;
        }

        .pro-loco-link:hover {
          color: rgba(255, 255, 255, 0.9);
          border-bottom-color: rgba(255, 255, 255, 0.6);
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .countdown-card {
            padding: 32px 20px;
          }
          .unit {
            min-width: 64px;
            padding: 12px 14px;
          }
          .separator {
            font-size: 1.4rem;
          }
        }
      `}</style>
    </div>
  )
}
