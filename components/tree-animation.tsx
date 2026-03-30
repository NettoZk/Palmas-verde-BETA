'use client'

import { useEffect, useState } from 'react'

interface TreeAnimationProps {
  className?: string
}

export function TreeAnimation({ className = '' }: TreeAnimationProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
      >
        {/* Ground / Grass */}
        <ellipse
          cx="100"
          cy="185"
          rx="60"
          ry="10"
          className="fill-primary-foreground/20"
          style={{
            animation: mounted ? 'fadeIn 0.5s ease-out' : 'none',
          }}
        />

        {/* Tree Trunk */}
        <path
          d="M95 185 L95 130 Q95 125 100 125 Q105 125 105 130 L105 185 Z"
          className="fill-amber-800"
          style={{
            transformOrigin: '100px 185px',
            animation: mounted ? 'growTrunk 0.8s ease-out forwards' : 'none',
          }}
        />

        {/* Main trunk texture lines */}
        <path
          d="M98 180 L98 140"
          stroke="#6B4423"
          strokeWidth="1"
          strokeLinecap="round"
          style={{
            opacity: mounted ? 1 : 0,
            transition: 'opacity 0.5s ease-out 0.8s',
          }}
        />
        <path
          d="M102 175 L102 150"
          stroke="#6B4423"
          strokeWidth="0.5"
          strokeLinecap="round"
          style={{
            opacity: mounted ? 1 : 0,
            transition: 'opacity 0.5s ease-out 0.9s',
          }}
        />

        {/* Branches */}
        <g
          style={{
            transformOrigin: '100px 130px',
            animation: mounted ? 'growBranches 0.6s ease-out 0.4s forwards' : 'none',
            opacity: 0,
          }}
        >
          {/* Left branch */}
          <path
            d="M98 130 Q85 125 75 115"
            stroke="#6B4423"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Right branch */}
          <path
            d="M102 130 Q115 125 125 115"
            stroke="#6B4423"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Small branches */}
          <path
            d="M80 120 Q70 115 65 105"
            stroke="#8B5A2B"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M120 120 Q130 115 135 105"
            stroke="#8B5A2B"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Foliage - Layer 1 (Back) */}
        <g
          style={{
            transformOrigin: '100px 100px',
            animation: mounted ? 'growLeaves 0.8s ease-out 0.6s forwards, sway 4s ease-in-out 1.4s infinite' : 'none',
            opacity: 0,
          }}
        >
          <ellipse cx="65" cy="95" rx="25" ry="22" className="fill-emerald-700" />
          <ellipse cx="135" cy="95" rx="25" ry="22" className="fill-emerald-700" />
          <ellipse cx="100" cy="105" rx="30" ry="25" className="fill-emerald-700" />
        </g>

        {/* Foliage - Layer 2 (Middle) */}
        <g
          style={{
            transformOrigin: '100px 85px',
            animation: mounted ? 'growLeaves 0.8s ease-out 0.8s forwards, sway 4.5s ease-in-out 1.6s infinite reverse' : 'none',
            opacity: 0,
          }}
        >
          <ellipse cx="75" cy="80" rx="28" ry="24" className="fill-emerald-600" />
          <ellipse cx="125" cy="80" rx="28" ry="24" className="fill-emerald-600" />
          <ellipse cx="100" cy="90" rx="32" ry="26" className="fill-emerald-600" />
        </g>

        {/* Foliage - Layer 3 (Front) */}
        <g
          style={{
            transformOrigin: '100px 70px',
            animation: mounted ? 'growLeaves 0.8s ease-out 1s forwards, sway 5s ease-in-out 1.8s infinite' : 'none',
            opacity: 0,
          }}
        >
          <ellipse cx="85" cy="65" rx="25" ry="22" className="fill-emerald-500" />
          <ellipse cx="115" cy="65" rx="25" ry="22" className="fill-emerald-500" />
          <ellipse cx="100" cy="55" rx="22" ry="20" className="fill-emerald-500" />
          <ellipse cx="70" cy="75" rx="18" ry="16" className="fill-emerald-500" />
          <ellipse cx="130" cy="75" rx="18" ry="16" className="fill-emerald-500" />
        </g>

        {/* Top foliage */}
        <g
          style={{
            transformOrigin: '100px 45px',
            animation: mounted ? 'growLeaves 0.6s ease-out 1.2s forwards, sway 3.5s ease-in-out 1.8s infinite reverse' : 'none',
            opacity: 0,
          }}
        >
          <ellipse cx="100" cy="42" rx="18" ry="16" className="fill-green-400" />
          <ellipse cx="88" cy="52" rx="14" ry="12" className="fill-green-400" />
          <ellipse cx="112" cy="52" rx="14" ry="12" className="fill-green-400" />
        </g>

        {/* Highlight spots on leaves */}
        <g
          style={{
            animation: mounted ? 'fadeIn 0.5s ease-out 1.4s forwards' : 'none',
            opacity: 0,
          }}
        >
          <circle cx="90" cy="55" r="3" className="fill-green-300/50" />
          <circle cx="110" cy="60" r="2" className="fill-green-300/50" />
          <circle cx="75" cy="75" r="2.5" className="fill-green-300/50" />
          <circle cx="125" cy="70" r="2" className="fill-green-300/50" />
          <circle cx="100" cy="45" r="2" className="fill-green-200/60" />
        </g>

        {/* Floating leaves particles */}
        <g
          style={{
            animation: mounted ? 'fadeIn 1s ease-out 1.5s forwards' : 'none',
            opacity: 0,
          }}
        >
          <ellipse
            cx="45"
            cy="120"
            rx="4"
            ry="2"
            className="fill-emerald-500"
            style={{
              animation: 'floatLeaf1 6s ease-in-out infinite',
              transformOrigin: '45px 120px',
            }}
          />
          <ellipse
            cx="155"
            cy="100"
            rx="3"
            ry="1.5"
            className="fill-green-400"
            style={{
              animation: 'floatLeaf2 7s ease-in-out 1s infinite',
              transformOrigin: '155px 100px',
            }}
          />
          <ellipse
            cx="40"
            cy="80"
            rx="3"
            ry="1.5"
            className="fill-emerald-600"
            style={{
              animation: 'floatLeaf3 5s ease-in-out 0.5s infinite',
              transformOrigin: '40px 80px',
            }}
          />
        </g>

        {/* Small birds */}
        <g
          style={{
            animation: mounted ? 'fadeIn 0.5s ease-out 2s forwards' : 'none',
            opacity: 0,
          }}
        >
          <path
            d="M30 50 Q35 45 40 50 Q35 48 30 50"
            className="fill-slate-600"
            style={{
              animation: 'flyBird1 8s ease-in-out infinite',
              transformOrigin: '35px 48px',
            }}
          />
          <path
            d="M160 35 Q165 30 170 35 Q165 33 160 35"
            className="fill-slate-500"
            style={{
              animation: 'flyBird2 10s ease-in-out 2s infinite',
              transformOrigin: '165px 33px',
            }}
          />
        </g>
      </svg>

      <style jsx>{`
        @keyframes growTrunk {
          0% {
            transform: scaleY(0);
          }
          100% {
            transform: scaleY(1);
          }
        }

        @keyframes growBranches {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes growLeaves {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes sway {
          0%, 100% {
            transform: rotate(-1deg) scale(1);
          }
          50% {
            transform: rotate(1deg) scale(1.02);
          }
        }

        @keyframes fadeIn {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }

        @keyframes floatLeaf1 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(10px, -15px) rotate(45deg);
          }
          50% {
            transform: translate(5px, -5px) rotate(90deg);
          }
          75% {
            transform: translate(-5px, -10px) rotate(135deg);
          }
        }

        @keyframes floatLeaf2 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(-8px, -10px) rotate(-30deg);
          }
          50% {
            transform: translate(-12px, 5px) rotate(-60deg);
          }
          75% {
            transform: translate(-4px, -8px) rotate(-90deg);
          }
        }

        @keyframes floatLeaf3 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          33% {
            transform: translate(15px, -20px) rotate(60deg);
          }
          66% {
            transform: translate(8px, -10px) rotate(120deg);
          }
        }

        @keyframes flyBird1 {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(30px, -10px);
          }
        }

        @keyframes flyBird2 {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(-25px, 5px);
          }
        }
      `}</style>
    </div>
  )
}
