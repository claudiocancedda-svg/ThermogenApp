import React, { FC } from 'react';

const SvgWrapper: FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="-20 -20 340 240" className="w-full h-full max-h-[250px] min-h-[180px] drop-shadow-sm">
    <defs>
      <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse">
        <path d="M 0 0 L 6 3 L 0 6 z" className="fill-slate-800" />
      </marker>
      <marker id="pathArrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse">
        <path d="M 0 0 L 6 3 L 0 6 z" className="fill-slate-700" />
      </marker>
    </defs>
    <g strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
    {/* Axes */}
    <line x1="0" y1="200" x2="310" y2="200" className="stroke-slate-800 stroke-[1.5]" markerEnd="url(#arrow)" />
    <line x1="20" y1="220" x2="20" y2="0" className="stroke-slate-800 stroke-[1.5]" markerEnd="url(#arrow)" />
    <text x="305" y="215" className="fill-slate-800 text-[11px] font-bold font-serif italic">v</text>
    <text x="5" y="10" className="fill-slate-800 text-[11px] font-bold font-serif italic">p</text>
  </svg>
);

const Point = ({ x, y, label }: { x: number, y: number, label: string }) => (
  <>
    <circle cx={x} cy={y} r="4" className="fill-blue-600" />
    <text x={x + 6} y={y - 6} className="fill-slate-700 text-xs font-bold font-mono">{label}</text>
  </>
);

export const PVGraph: FC<{ cycleType: string }> = ({ cycleType }) => {
  if (cycleType === 'carnot') {
    return (
      <SvgWrapper>
        {/* Area fill */}
        <path d="M 80,40 Q 130,70 200,80 Q 210,140 250,170 Q 180,165 130,130 Q 90,100 80,40 Z" className="fill-yellow-300 stroke-none" />
        
        {/* Drop lines */}
        <line x1="80" y1="40" x2="80" y2="200" className="stroke-slate-900 stroke-1" />
        <line x1="200" y1="80" x2="200" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="250" y1="170" x2="250" y2="200" className="stroke-slate-900 stroke-1" />
        <line x1="130" y1="130" x2="130" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        
        {/* 1-2: Isothermal expansion (Q In) - upper curve */}
        <path d="M 80,40 Q 130,70 200,80" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 80,40 Q 105,55 140,62" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 2-3: Adiabatic expansion - steep curve down to bottom right */}
        <path d="M 200,80 Q 210,140 250,170" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 200,80 Q 205,110 219,134" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>

        {/* 3-4: Isothermal compression (Q Out) - lower curve */}
        <path d="M 250,170 Q 180,165 130,130" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 250,170 Q 215,167 190,156" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>

        {/* 4-1: Adiabatic compression - steep curve up from bottom left */}
        <path d="M 130,130 Q 90,100 80,40" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 130,130 Q 110,115 97,87" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        <Point x={80} y={40} label="1" />
        <Point x={200} y={80} label="2" />
        <Point x={250} y={170} label="3" />
        <Point x={130} y={130} label="4" />
        <text x={80} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">1'</text>
        <text x={250} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">3'</text>
        
        {/* Heat Text Labels */}
        <text x={140} y={45} className="fill-black font-bold font-serif italic text-[11px]">T_s</text>
        <text x={180} y={145} className="fill-black font-bold font-serif italic text-[11px]">T_i</text>
      </SvgWrapper>
    );
  }

  if (cycleType === 'otto') {
    return (
      <SvgWrapper>
        {/* Area fill */}
        <path d="M 230,170 Q 140,150 90,70 L 90,20 Q 130,85 230,110 Z" className="fill-yellow-300 stroke-none" />
        
        {/* Drop lines */}
        <line x1="90" y1="70" x2="90" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="230" y1="170" x2="230" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        <text x={90} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">V_2</text>
        <text x={230} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">V_1</text>

        {/* 1-2: Adiabatic compression */}
        <path d="M 230,170 Q 140,150 90,70" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 230,170 Q 185,160 148,137" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 2-3: Isochoric heat addition */}
        <line x1="90" y1="70" x2="90" y2="20" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="90" y1="70" x2="90" y2="45" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 3-4: Adiabatic expansion */}
        <path d="M 90,20 Q 130,85 230,110" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 90,20 Q 110,52 143,76" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 4-1: Isochoric heat rejection */}
        <line x1="230" y1="110" x2="230" y2="170" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="230" y1="110" x2="230" y2="140" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        <Point x={230} y={170} label="1" />
        <Point x={90} y={70} label="2" />
        <Point x={90} y={20} label="3" />
        <Point x={230} y={110} label="4" />

        {/* Heat arrows */}
        <path d="M 50,45 L 80,45 L 75,41 M 80,45 L 75,49" className="stroke-black fill-none" />
        <path d="M 50,45 L 53,42 L 56,48 L 59,42 L 62,45" className="stroke-black fill-none" />
        <text x={45} y={35} className="fill-black font-serif italic text-[12px]">Q_s</text>
        
        <path d="M 240,140 L 270,140 L 265,136 M 270,140 L 265,144" className="stroke-black fill-none" />
        <path d="M 240,140 L 243,137 L 246,143 L 249,137 L 252,140" className="stroke-black fill-none" />
        <text x={255} y={130} className="fill-black font-serif italic text-[12px]">Q_i</text>
      </SvgWrapper>
    );
  }

  if (cycleType === 'diesel') {
    return (
      <SvgWrapper>
        {/* Area fill */}
        <path d="M 230,170 Q 140,140 90,40 L 160,40 Q 175,90 230,110 Z" className="fill-yellow-300 stroke-none" />
        
        {/* Drop lines */}
        <line x1="90" y1="40" x2="90" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="160" y1="40" x2="160" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="230" y1="170" x2="230" y2="200" className="stroke-slate-500 stroke-[0.5]" />
        
        <text x={90} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">v_2</text>
        <text x={160} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">v_3</text>
        <text x={230} y={212} className="fill-black text-[10px] font-serif italic" textAnchor="middle">v_1</text>

        {/* 1-2: Adiabatic compression */}
        <path d="M 230,170 Q 140,140 90,40" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 230,170 Q 185,155 145,123" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 2-3: Isobaric heat addition */}
        <line x1="90" y1="40" x2="160" y2="40" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="90" y1="40" x2="125" y2="40" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 3-4: Adiabatic expansion */}
        <path d="M 160,40 Q 175,90 230,110" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 160,40 Q 167,65 186,85" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 4-1: Isochoric heat rejection */}
        <line x1="230" y1="110" x2="230" y2="170" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="230" y1="110" x2="230" y2="140" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        <Point x={230} y={170} label="1" />
        <Point x={90} y={40} label="2" />
        <Point x={160} y={40} label="3" />
        <Point x={230} y={110} label="4" />

        {/* Heat arrows */}
        <path d="M 125,5 L 125,30 L 121,25 M 125,30 L 129,25" className="stroke-black fill-none" />
        <path d="M 125,5 L 122,8 L 128,11 L 122,14 L 125,17" className="stroke-black fill-none" />
        <text x={135} y={15} className="fill-black font-serif italic text-[12px]">q_s</text>

        <path d="M 240,140 L 270,140 L 265,136 M 270,140 L 265,144" className="stroke-black fill-none" />
        <path d="M 240,140 L 243,137 L 246,143 L 249,137 L 252,140" className="stroke-black fill-none" />
        <text x={255} y={130} className="fill-black font-serif italic text-[12px]">q_i</text>
      </SvgWrapper>
    );
  }

  if (cycleType === 'brayton') {
    return (
      <SvgWrapper>
        {/* Area fill */}
        <path d="M 220,160 Q 140,130 90,40 L 160,40 Q 185,120 270,160 Z" className="fill-yellow-300 stroke-none" />
        
        {/* Drop lines on P Axis */}
        <line x1="90" y1="40" x2="0" y2="40" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="220" y1="160" x2="0" y2="160" className="stroke-slate-500 stroke-[0.5]" />
        <text x="-10" y="44" className="fill-black text-[10px] font-serif italic">p_2</text>
        <text x="-10" y="164" className="fill-black text-[10px] font-serif italic">p_1</text>
        <line x1="180" y1="95" x2="180" y2="160" className="stroke-slate-500 stroke-[0.5] stroke-dasharray-[3,3]" />

        {/* 1-2: Adiabatic compression */}
        <path d="M 220,160 Q 140,130 90,40" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 220,160 Q 180,145 143,109" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 2-3: Isobaric heat addition */}
        <line x1="90" y1="40" x2="160" y2="40" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="90" y1="40" x2="125" y2="40" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 3-4: Adiabatic expansion */}
        <path d="M 160,40 Q 185,120 270,160" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 160,40 Q 172,80 198,114" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 4-1: Isobaric heat rejection */}
        <line x1="270" y1="160" x2="220" y2="160" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="270" y1="160" x2="245" y2="160" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        <Point x={220} y={160} label="1" />
        <Point x={90} y={40} label="2" />
        <Point x={160} y={40} label="3" />
        <Point x={270} y={160} label="4" />

        {/* Heat arrows block style */}
        <path d="M 125,5 L 125,15 L 120,15 L 125,25 L 130,15 L 125,15" className="fill-white stroke-black stroke-[0.5]" />
        <text x={120} y="0" className="fill-black font-serif italic text-[12px]">q_s</text>

        <path d="M 245,175 L 245,185 L 240,185 L 245,195 L 250,185 L 245,185" className="fill-white stroke-black stroke-[0.5]" />
        <text x={255} y={190} className="fill-black font-serif italic text-[12px]">q_i</text>
      </SvgWrapper>
    );
  }

  if (cycleType === 'sabathe') {
    return (
      <SvgWrapper>
        {/* Area fill */}
        <path d="M 230,160 Q 140,150 90,80 L 90,40 L 140,40 Q 170,100 230,120 Z" className="fill-yellow-300 stroke-none" />
        
        {/* Drop lines */}
        <line x1="90" y1="40" x2="90" y2="200" className="stroke-slate-900 stroke-1" />
        <line x1="230" y1="160" x2="230" y2="200" className="stroke-slate-900 stroke-1" />
        
        {/* Drop lines on P Axis */}
        <line x1="90" y1="80" x2="0" y2="80" className="stroke-slate-500 stroke-[0.5]" />
        <line x1="90" y1="40" x2="0" y2="40" className="stroke-slate-500 stroke-[0.5]" />
        
        <text x="-15" y="84" className="fill-black text-[10px] font-serif italic">p_2</text>
        <text x="-15" y="44" className="fill-black text-[10px] font-serif italic">p_3=p_4</text>
        <text x="85" y="215" className="fill-black text-[10px] font-serif italic">v_2=v_3</text>
        <text x="135" y="215" className="fill-black text-[10px] font-serif italic">v_4</text>
        <text x="225" y="215" className="fill-black text-[10px] font-serif italic">v_1=v_5</text>
        <line x1="140" y1="40" x2="140" y2="200" className="stroke-slate-500 stroke-[0.5]" />

        {/* 1-2: Adiabatic compression */}
        <path d="M 230,160 Q 140,150 90,80" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 230,160 Q 185,155 152,126" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 2-3: Isochoric heat addition */}
        <line x1="90" y1="80" x2="90" y2="40" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="90" y1="80" x2="90" y2="60" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 3-4: Isobaric heat addition */}
        <line x1="90" y1="40" x2="140" y2="40" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="90" y1="40" x2="115" y2="40" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 4-5: Adiabatic expansion */}
        <path d="M 140,40 Q 170,100 230,120" className="stroke-black stroke-[1.5] fill-none" />
        <path d="M 140,40 Q 155,70 176,90" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        {/* 5-1: Isochoric heat rejection */}
        <line x1="230" y1="120" x2="230" y2="160" className="stroke-black stroke-[1.5] fill-none" />
        <line x1="230" y1="120" x2="230" y2="140" className="stroke-none fill-none" markerEnd="url(#pathArrow)"/>
        
        <Point x={230} y={160} label="1" />
        <Point x={90} y={80} label="2" />
        <Point x={90} y={40} label="3" />
        <Point x={140} y={40} label="4" />
        <Point x={230} y={120} label="5" />
      </SvgWrapper>
    );
  }

  return null;
};
