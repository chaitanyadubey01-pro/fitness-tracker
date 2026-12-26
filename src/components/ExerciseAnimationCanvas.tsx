import React from 'react';
import { DemoRigType } from '../data/exerciseDemos';

interface Pt {
  x: number;
  y: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lp = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

interface ExerciseAnimationCanvasProps {
  rig: DemoRigType;
  /** Normalized cycle progress 0..1 */
  progress: number;
  className?: string;
}

const SKIN = '#cbd5e1';
const LIMB_BASE = '#3b4f70';
const TORSO_BASE = '#253552';
const EQUIP = '#64748b';
const CABLE = '#38bdf8';
const ACCENT_BLUE = '#2f80ff';
const ACCENT_MINT = '#10f5a0';

/** Draws a crisp rounded capsule limb between two points */
const Limb: React.FC<{
  a: Pt;
  b: Pt;
  w?: number;
  color?: string;
  glow?: boolean;
}> = ({ a, b, w = 10, color = LIMB_BASE, glow = false }) => (
  <line
    x1={a.x}
    y1={a.y}
    x2={b.x}
    y2={b.y}
    stroke={color}
    strokeWidth={w}
    strokeLinecap="round"
    style={glow ? { filter: 'drop-shadow(0 0 5px rgba(16,245,160,0.65))' } : undefined}
  />
);

const Joint: React.FC<{ p: Pt; r?: number; color?: string }> = ({ p, r = 3.6, color = '#94a3b8' }) => (
  <circle cx={p.x} cy={p.y} r={r} fill={color} />
);

const Dumbbell: React.FC<{ p: Pt; vertical?: boolean; r?: number }> = ({ p, vertical = false, r = 5 }) =>
  vertical ? (
    <g>
      <rect x={p.x - 4} y={p.y - 10} width={8} height={20} rx={3} fill={EQUIP} stroke="#94a3b8" strokeWidth={1} />
      <circle cx={p.x} cy={p.y - 9} r={r} fill="#1e293b" stroke={ACCENT_BLUE} strokeWidth={1.5} />
      <circle cx={p.x} cy={p.y + 9} r={r} fill="#1e293b" stroke={ACCENT_BLUE} strokeWidth={1.5} />
    </g>
  ) : (
    <g>
      <rect x={p.x - 8} y={p.y - 4.5} width={16} height={9} rx={3} fill="#1e293b" stroke={ACCENT_BLUE} strokeWidth={1.5} />
    </g>
  );

const Head: React.FC<{ p: Pt; r?: number }> = ({ p, r = 10.5 }) => (
  <circle cx={p.x} cy={p.y} r={r} fill={SKIN} fillOpacity={0.9} stroke="#0f172a" strokeWidth={1.5} />
);

export const ExerciseAnimationCanvas: React.FC<ExerciseAnimationCanvasProps> = ({
  rig,
  progress,
  className = '',
}) => {
  // Smooth rep wave: 0 (start) -> 1 (peak) -> 0 (finish)
  const t = 0.5 - 0.5 * Math.cos(progress * Math.PI * 2);
  const pulseColor = t > 0.45 ? ACCENT_MINT : ACCENT_BLUE;
  const isPeak = t > 0.5;
  // Signed wave for alternating left/right movements (dead bug, bird dog, russian twist)
  const s = Math.sin(progress * Math.PI * 2);

  const renderRig = () => {
    switch (rig) {
      case 'squat':
      case 'barbell_squat': {
        const foot: Pt = { x: 110, y: 122 };
        const hip = lp({ x: 108, y: 74 }, { x: 82, y: 98 }, t);
        const knee = lp({ x: 111, y: 98 }, { x: 122, y: 98 }, t);
        const shoulder = lp({ x: 109, y: 40 }, { x: 104, y: 60 }, t);
        const head: Pt = { x: shoulder.x + 2, y: shoulder.y - 14 };
        const hand = rig === 'squat' ? lp({ x: 126, y: 46 }, { x: 124, y: 66 }, t) : { x: shoulder.x - 2, y: shoulder.y + 4 };
        const elbow = rig === 'squat' ? { x: shoulder.x + 8, y: shoulder.y + 15 } : { x: shoulder.x - 10, y: shoulder.y + 15 };
        return (
          <g>
            {/* Path guide */}
            <line x1={110} y1={24} x2={110} y2={122} stroke="rgba(47,128,255,0.22)" strokeDasharray="3 3" />
            <Limb a={foot} b={knee} w={9} />
            <Limb a={knee} b={hip} w={11} color={pulseColor} glow={isPeak} />
            <Limb a={hip} b={shoulder} w={13} color={TORSO_BASE} />
            <Limb a={shoulder} b={elbow} w={7.5} />
            <Limb a={elbow} b={hand} w={6.5} />
            <Head p={head} />
            <Joint p={hip} />
            <Joint p={knee} />
            {rig === 'squat' ? (
              <Dumbbell p={hand} vertical r={4.5} />
            ) : (
              <g>
                <circle cx={shoulder.x - 3} cy={shoulder.y + 2} r={8.5} fill="#1e293b" stroke={ACCENT_BLUE} strokeWidth={2} />
                <circle cx={shoulder.x - 3} cy={shoulder.y + 2} r={3} fill="#94a3b8" />
              </g>
            )}
          </g>
        );
      }

      case 'rdl': {
        const foot: Pt = { x: 108, y: 122 };
        const knee = lp({ x: 108, y: 96 }, { x: 104, y: 98 }, t);
        const hip = lp({ x: 108, y: 70 }, { x: 82, y: 72 }, t);
        const shoulder = lp({ x: 108, y: 36 }, { x: 132, y: 58 }, t);
        const head: Pt = { x: shoulder.x + lerp(0, 12, t), y: shoulder.y - lerp(14, 7, t) };
        const hand = lp({ x: 112, y: 74 }, { x: 128, y: 100 }, t);
        return (
          <g>
            <Limb a={foot} b={knee} w={9} />
            <Limb a={knee} b={hip} w={11} color={pulseColor} glow={isPeak} />
            <Limb a={hip} b={shoulder} w={13} color={TORSO_BASE} />
            <Limb a={shoulder} b={hand} w={7} />
            <Head p={head} />
            <Dumbbell p={hand} r={4.5} />
            <Joint p={hip} color={ACCENT_MINT} />
          </g>
        );
      }

      case 'bench_press':
      case 'incline_press': {
        const incline = rig === 'incline_press';
        const benchA: Pt = { x: 64, y: 98 };
        const benchB: Pt = incline ? { x: 124, y: 66 } : { x: 136, y: 98 };
        const hip: Pt = { x: 84, y: 90 };
        const shoulder: Pt = incline ? { x: 112, y: 70 } : { x: 122, y: 88 };
        const head: Pt = incline ? { x: 121, y: 58 } : { x: 136, y: 84 };
        const knee: Pt = { x: 56, y: 96 };
        const foot: Pt = { x: 52, y: 122 };
        const hand = incline
          ? lp({ x: 116, y: 34 }, { x: 120, y: 62 }, t)
          : lp({ x: 122, y: 42 }, { x: 122, y: 78 }, t);
        const elbow = incline
          ? lp({ x: 114, y: 52 }, { x: 102, y: 78 }, t)
          : lp({ x: 122, y: 65 }, { x: 114, y: 92 }, t);
        return (
          <g>
            {/* Bench */}
            <line x1={benchA.x} y1={benchA.y} x2={benchB.x} y2={benchB.y} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
            <line x1={74} y1={98} x2={74} y2={122} stroke="#334155" strokeWidth={5} />
            <line x1={118} y1={incline ? 74 : 98} x2={118} y2={122} stroke="#334155" strokeWidth={5} />
            <Limb a={foot} b={knee} w={8.5} />
            <Limb a={knee} b={hip} w={10} />
            <Limb a={hip} b={shoulder} w={13} color={pulseColor} glow={isPeak} />
            <Limb a={shoulder} b={elbow} w={7.5} />
            <Limb a={elbow} b={hand} w={7} />
            <Head p={head} r={9.5} />
            <Dumbbell p={hand} />
          </g>
        );
      }

      case 'lat_pulldown':
      case 'pull_up': {
        const isBar = rig === 'pull_up';
        const barY = 20;
        const shoulderY = isBar ? lerp(58, 34, t) : 58;
        const hipY = isBar ? lerp(94, 70, t) : 92;
        const barPullY = isBar ? barY : lerp(26, 56, t);
        const handLX = isBar ? 74 : lerp(68, 72, t);
        const handRX = isBar ? 146 : lerp(152, 148, t);
        const elbowY = isBar ? lerp(38, 52, t) : lerp(42, 76, t);
        const elbowLX = isBar ? lerp(68, 60, t) : lerp(74, 62, t);
        const elbowRX = isBar ? lerp(152, 160, t) : lerp(146, 158, t);
        return (
          <g>
            {/* Pulley / Bar */}
            {!isBar && <line x1={110} y1={8} x2={110} y2={barPullY} stroke={CABLE} strokeWidth={2} />}
            <line x1={62} y1={barPullY} x2={158} y2={barPullY} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
            {!isBar && <rect x={88} y={96} width={44} height={7} rx={3} fill="#475569" />}
            {/* Legs */}
            <Limb a={{ x: 100, y: hipY }} b={{ x: isBar ? 96 : 92, y: 120 }} w={8.5} />
            <Limb a={{ x: 120, y: hipY }} b={{ x: isBar ? 124 : 128, y: 120 }} w={8.5} />
            {/* Torso */}
            <polygon
              points={`${90},${shoulderY} ${130},${shoulderY} ${120},${hipY} ${100},${hipY}`}
              fill={pulseColor}
              style={isPeak ? { filter: 'drop-shadow(0 0 6px rgba(16,245,160,0.55))' } : undefined}
            />
            <Head p={{ x: 110, y: shoulderY - 13 }} r={10} />
            {/* Arms */}
            <Limb a={{ x: 92, y: shoulderY + 3 }} b={{ x: elbowLX, y: elbowY }} w={7.5} />
            <Limb a={{ x: elbowLX, y: elbowY }} b={{ x: handLX, y: barPullY }} w={6.5} />
            <Limb a={{ x: 128, y: shoulderY + 3 }} b={{ x: elbowRX, y: elbowY }} w={7.5} />
            <Limb a={{ x: elbowRX, y: elbowY }} b={{ x: handRX, y: barPullY }} w={6.5} />
          </g>
        );
      }

      case 'shoulder_press': {
        const handY = lerp(52, 22, t);
        const elbowY = lerp(70, 38, t);
        const handX = lerp(78, 86, t);
        const elbowX = lerp(68, 78, t);
        return (
          <g>
            <Limb a={{ x: 100, y: 92 }} b={{ x: 96, y: 122 }} w={9} />
            <Limb a={{ x: 120, y: 92 }} b={{ x: 124, y: 122 }} w={9} />
            <polygon points="90,56 130,56 122,92 98,92" fill={TORSO_BASE} />
            <Head p={{ x: 110, y: 42 }} r={10} />
            <Limb a={{ x: 90, y: 58 }} b={{ x: elbowX, y: elbowY }} w={8} color={pulseColor} glow={isPeak} />
            <Limb a={{ x: elbowX, y: elbowY }} b={{ x: handX, y: handY }} w={7} />
            <Limb a={{ x: 130, y: 58 }} b={{ x: 220 - elbowX, y: elbowY }} w={8} color={pulseColor} glow={isPeak} />
            <Limb a={{ x: 220 - elbowX, y: elbowY }} b={{ x: 220 - handX, y: handY }} w={7} />
            <Dumbbell p={{ x: handX, y: handY }} />
            <Dumbbell p={{ x: 220 - handX, y: handY }} />
          </g>
        );
      }

      case 'lateral_raise': {
        const ang = lerp(Math.PI * 0.45, 0.04, t);
        const armLen = 36;
        const shL: Pt = { x: 90, y: 56 };
        const shR: Pt = { x: 130, y: 56 };
        const handL: Pt = { x: shL.x - Math.cos(ang) * armLen, y: shL.y + Math.sin(ang) * armLen };
        const handR: Pt = { x: shR.x + Math.cos(ang) * armLen, y: shR.y + Math.sin(ang) * armLen };
        return (
          <g>
            <Limb a={{ x: 100, y: 92 }} b={{ x: 96, y: 122 }} w={9} />
            <Limb a={{ x: 120, y: 92 }} b={{ x: 124, y: 122 }} w={9} />
            <polygon points="90,54 130,54 122,92 98,92" fill={TORSO_BASE} />
            <Head p={{ x: 110, y: 40 }} r={10} />
            <Limb a={shL} b={handL} w={7.5} color={pulseColor} glow={isPeak} />
            <Limb a={shR} b={handR} w={7.5} color={pulseColor} glow={isPeak} />
            <Dumbbell p={handL} vertical r={4} />
            <Dumbbell p={handR} vertical r={4} />
          </g>
        );
      }

      case 'chest_fly': {
        const handSpread = lerp(48, 8, t);
        const shL: Pt = { x: 92, y: 58 };
        const shR: Pt = { x: 128, y: 58 };
        const handL: Pt = { x: 110 - handSpread, y: lerp(62, 68, t) };
        const handR: Pt = { x: 110 + handSpread, y: lerp(62, 68, t) };
        return (
          <g>
            <line x1={38} y1={62} x2={handL.x} y2={handL.y} stroke={CABLE} strokeWidth={1.8} />
            <line x1={182} y1={62} x2={handR.x} y2={handR.y} stroke={CABLE} strokeWidth={1.8} />
            <Limb a={{ x: 100, y: 92 }} b={{ x: 96, y: 122 }} w={9} />
            <Limb a={{ x: 120, y: 92 }} b={{ x: 124, y: 122 }} w={9} />
            <polygon points="90,54 130,54 122,92 98,92" fill={pulseColor} style={isPeak ? { filter: 'drop-shadow(0 0 6px rgba(16,245,160,0.55))' } : undefined} />
            <Head p={{ x: 110, y: 40 }} r={10} />
            <Limb a={shL} b={handL} w={7.5} />
            <Limb a={shR} b={handR} w={7.5} />
            <Joint p={handL} r={3.5} color={ACCENT_BLUE} />
            <Joint p={handR} r={3.5} color={ACCENT_BLUE} />
          </g>
        );
      }

      case 'leg_press': {
        const sledShift = lerp(18, 0, t);
        const hip: Pt = { x: 64, y: 88 };
        const foot: Pt = { x: 128 + sledShift, y: 58 };
        const knee = lp({ x: 94, y: 78 }, { x: 106, y: 66 }, 1 - t);
        return (
          <g>
            <line x1={48} y1={96} x2={82} y2={96} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
            <line x1={46} y1={52} x2={56} y2={92} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
            {/* Sled */}
            <line x1={134 + sledShift} y1={34} x2={152 + sledShift} y2={78} stroke={ACCENT_BLUE} strokeWidth={7} strokeLinecap="round" />
            <Limb a={{ x: 56, y: 60 }} b={hip} w={13} color={TORSO_BASE} />
            <Head p={{ x: 52, y: 44 }} r={9.5} />
            <Limb a={hip} b={knee} w={11} color={pulseColor} glow={isPeak} />
            <Limb a={knee} b={foot} w={9.5} />
            <Joint p={knee} />
          </g>
        );
      }

      case 'cable_row':
      case 'face_pull': {
        const isFace = rig === 'face_pull';
        const shoulder: Pt = isFace ? { x: 90, y: 54 } : { x: 86, y: 56 };
        const hip: Pt = { x: 86, y: 92 };
        const hand = isFace
          ? lp({ x: 140, y: 48 }, { x: 96, y: 44 }, t)
          : lp({ x: 138, y: 66 }, { x: 96, y: 74 }, t);
        const elbow = isFace
          ? lp({ x: 118, y: 52 }, { x: 76, y: 44 }, t)
          : lp({ x: 112, y: 64 }, { x: 64, y: 74 }, t);
        return (
          <g>
            <line x1={174} y1={isFace ? 46 : 66} x2={hand.x} y2={hand.y} stroke={CABLE} strokeWidth={2} />
            <rect x={170} y={24} width={8} height={96} rx={3} fill="#334155" />
            {isFace ? (
              <Limb a={hip} b={{ x: 86, y: 122 }} w={9} />
            ) : (
              <>
                <rect x={68} y={96} width={38} height={7} rx={3} fill="#475569" />
                <Limb a={hip} b={{ x: 122, y: 96 }} w={9.5} />
                <Limb a={{ x: 122, y: 96 }} b={{ x: 148, y: 108 }} w={8.5} />
              </>
            )}
            <Limb a={hip} b={shoulder} w={13} color={pulseColor} glow={isPeak} />
            <Head p={{ x: shoulder.x + 1, y: shoulder.y - 14 }} r={9.5} />
            <Limb a={shoulder} b={elbow} w={7.5} />
            <Limb a={elbow} b={hand} w={7} />
          </g>
        );
      }

      case 'single_arm_row': {
        const hand = lp({ x: 118, y: 98 }, { x: 102, y: 68 }, t);
        const elbow = lp({ x: 118, y: 78 }, { x: 88, y: 54 }, t);
        return (
          <g>
            <line x1={74} y1={84} x2={144} y2={84} stroke="#475569" strokeWidth={7} strokeLinecap="round" />
            <line x1={82} y1={84} x2={82} y2={122} stroke="#334155" strokeWidth={5} />
            <line x1={134} y1={84} x2={134} y2={122} stroke="#334155" strokeWidth={5} />
            {/* Standing back leg */}
            <Limb a={{ x: 84, y: 62 }} b={{ x: 76, y: 122 }} w={9} />
            {/* Torso horizontal */}
            <Limb a={{ x: 84, y: 62 }} b={{ x: 124, y: 58 }} w={13} color={pulseColor} glow={isPeak} />
            {/* Supporting arm */}
            <Limb a={{ x: 126, y: 60 }} b={{ x: 132, y: 82 }} w={7} />
            <Head p={{ x: 138, y: 52 }} r={9.5} />
            {/* Rowing arm */}
            <Limb a={{ x: 118, y: 60 }} b={elbow} w={7.5} />
            <Limb a={elbow} b={hand} w={7} />
            <Dumbbell p={hand} r={4.5} />
          </g>
        );
      }

      case 'bicep_curl':
      case 'hammer_curl':
      case 'cable_curl': {
        const shoulder: Pt = { x: 102, y: 50 };
        const elbow: Pt = { x: 104, y: 74 };
        const hand = lp({ x: 110, y: 98 }, { x: 120, y: 50 }, t);
        return (
          <g>
            {rig === 'cable_curl' && (
              <>
                <rect x={160} y={24} width={7} height={98} rx={3} fill="#334155" />
                <line x1={160} y1={110} x2={hand.x} y2={hand.y} stroke={CABLE} strokeWidth={2} />
              </>
            )}
            <Limb a={{ x: 102, y: 86 }} b={{ x: 102, y: 122 }} w={9.5} />
            <Limb a={{ x: 102, y: 86 }} b={shoulder} w={13} color={TORSO_BASE} />
            <Head p={{ x: 103, y: 36 }} r={10} />
            <Limb a={shoulder} b={elbow} w={8.5} color={pulseColor} glow={isPeak} />
            <Limb a={elbow} b={hand} w={7} />
            <Joint p={elbow} />
            <Dumbbell p={hand} vertical={rig === 'hammer_curl'} r={4.5} />
          </g>
        );
      }

      case 'triceps_pushdown': {
        const shoulder: Pt = { x: 96, y: 50 };
        const elbow: Pt = { x: 104, y: 72 };
        const hand = lp({ x: 124, y: 66 }, { x: 118, y: 96 }, t);
        return (
          <g>
            <rect x={144} y={14} width={7} height={108} rx={3} fill="#334155" />
            <line x1={144} y1={18} x2={hand.x} y2={hand.y} stroke={CABLE} strokeWidth={2} />
            <Limb a={{ x: 94, y: 86 }} b={{ x: 92, y: 122 }} w={9.5} />
            <Limb a={{ x: 94, y: 86 }} b={shoulder} w={13} color={TORSO_BASE} />
            <Head p={{ x: 97, y: 36 }} r={10} />
            <Limb a={shoulder} b={elbow} w={8.5} color={pulseColor} glow={isPeak} />
            <Limb a={elbow} b={hand} w={7} />
            <Joint p={elbow} />
            <circle cx={hand.x} cy={hand.y} r={4} fill={ACCENT_BLUE} />
          </g>
        );
      }

      case 'overhead_triceps': {
        const shoulder: Pt = { x: 106, y: 52 };
        const elbow: Pt = { x: 106, y: 30 };
        const hand = lp({ x: 108, y: 14 }, { x: 90, y: 40 }, t);
        return (
          <g>
            <Limb a={{ x: 106, y: 88 }} b={{ x: 106, y: 122 }} w={9.5} />
            <Limb a={{ x: 106, y: 88 }} b={shoulder} w={13} color={TORSO_BASE} />
            <Head p={{ x: 108, y: 40 }} r={9.5} />
            <Limb a={shoulder} b={elbow} w={8.5} color={pulseColor} glow={isPeak} />
            <Limb a={elbow} b={hand} w={7} />
            <Dumbbell p={hand} r={4.5} />
          </g>
        );
      }

      case 'triceps_dips': {
        const hip = lp({ x: 108, y: 84 }, { x: 108, y: 102 }, t);
        const shoulder = lp({ x: 96, y: 54 }, { x: 96, y: 74 }, t);
        const elbow = lp({ x: 86, y: 68 }, { x: 74, y: 76 }, t);
        return (
          <g>
            <rect x={44} y={84} width={44} height={8} rx={3} fill="#475569" />
            <line x1={50} y1={92} x2={50} y2={122} stroke="#334155" strokeWidth={5} />
            <Limb a={hip} b={{ x: 144, y: 102 }} w={9} />
            <Limb a={{ x: 144, y: 102 }} b={{ x: 158, y: 122 }} w={8} />
            <Limb a={hip} b={shoulder} w={12} color={TORSO_BASE} />
            <Head p={{ x: shoulder.x + 2, y: shoulder.y - 13 }} r={9.5} />
            <Limb a={shoulder} b={elbow} w={8} color={pulseColor} glow={isPeak} />
            <Limb a={elbow} b={{ x: 84, y: 82 }} w={7} />
          </g>
        );
      }

      case 'calf_raise': {
        const lift = lerp(0, 12, t);
        return (
          <g>
            <line x1={70} y1={122} x2={150} y2={122} stroke="#334155" strokeWidth={2} />
            <Limb a={{ x: 100, y: 120 }} b={{ x: 100, y: 92 - lift }} w={9} color={pulseColor} glow={isPeak} />
            <Limb a={{ x: 120, y: 120 }} b={{ x: 120, y: 92 - lift }} w={9} color={pulseColor} glow={isPeak} />
            <polygon points={`94,${50 - lift} 126,${50 - lift} 122,${92 - lift} 98,${92 - lift}`} fill={TORSO_BASE} />
            <Head p={{ x: 110, y: 36 - lift }} r={10} />
          </g>
        );
      }

      case 'plank': {
        const breath = Math.sin(progress * Math.PI * 2) * 1.4;
        return (
          <g>
            <line x1={40} y1={110} x2={180} y2={110} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
            <Limb a={{ x: 56, y: 106 }} b={{ x: 108, y: 88 + breath }} w={9.5} />
            <Limb a={{ x: 108, y: 88 + breath }} b={{ x: 152, y: 84 + breath }} w={12.5} color={ACCENT_MINT} glow />
            <Limb a={{ x: 152, y: 84 + breath }} b={{ x: 154, y: 106 }} w={7.5} />
            <Limb a={{ x: 154, y: 106 }} b={{ x: 170, y: 106 }} w={7} />
            <Head p={{ x: 168, y: 78 + breath }} r={9} />
          </g>
        );
      }

      case 'side_plank': {
        const lift = Math.sin(progress * Math.PI * 2) * 1.5;
        return (
          <g>
            <line x1={40} y1={114} x2={180} y2={114} stroke="#334155" strokeWidth={3} />
            <Limb a={{ x: 60, y: 110 }} b={{ x: 108, y: 84 + lift }} w={9.5} />
            <Limb a={{ x: 108, y: 84 + lift }} b={{ x: 150, y: 60 + lift }} w={12} color={ACCENT_MINT} glow />
            <Limb a={{ x: 148, y: 64 + lift }} b={{ x: 148, y: 110 }} w={7.5} />
            <Limb a={{ x: 150, y: 60 + lift }} b={{ x: 150, y: 36 + lift }} w={6} />
            <Head p={{ x: 164, y: 52 + lift }} r={9} />
          </g>
        );
      }

      case 'dead_bug': {
        const ext = Math.max(0, s);
        const legEnd = lp({ x: 100, y: 68 }, { x: 46, y: 102 }, ext);
        const knee = lp({ x: 86, y: 70 }, { x: 68, y: 98 }, ext);
        const armEnd = lp({ x: 132, y: 56 }, { x: 172, y: 98 }, ext);
        return (
          <g>
            <line x1={38} y1={112} x2={182} y2={112} stroke="#334155" strokeWidth={3} />
            <Limb a={{ x: 92, y: 102 }} b={{ x: 138, y: 102 }} w={12} color={pulseColor} glow={isPeak} />
            <Head p={{ x: 154, y: 98 }} r={9} />
            {/* Moving leg */}
            <Limb a={{ x: 94, y: 100 }} b={knee} w={8.5} />
            <Limb a={knee} b={legEnd} w={7.5} />
            {/* Moving arm */}
            <Limb a={{ x: 134, y: 100 }} b={armEnd} w={6.5} />
          </g>
        );
      }

      case 'bird_dog': {
        const ext = Math.max(0, s);
        const legEnd = lp({ x: 80, y: 112 }, { x: 34, y: 76 }, ext);
        const armEnd = lp({ x: 132, y: 112 }, { x: 178, y: 74 }, ext);
        return (
          <g>
            <line x1={34} y1={116} x2={184} y2={116} stroke="#334155" strokeWidth={3} />
            {/* Static supporting limbs */}
            <Limb a={{ x: 86, y: 78 }} b={{ x: 86, y: 112 }} w={8} color="#283852" />
            <Limb a={{ x: 128, y: 78 }} b={{ x: 128, y: 112 }} w={7} color="#283852" />
            {/* Torso */}
            <Limb a={{ x: 84, y: 78 }} b={{ x: 132, y: 76 }} w={12} color={pulseColor} glow={isPeak} />
            <Head p={{ x: 146, y: 72 }} r={9} />
            {/* Extending opposite arm + leg */}
            <Limb a={{ x: 84, y: 78 }} b={legEnd} w={8} color={ACCENT_BLUE} />
            <Limb a={{ x: 132, y: 76 }} b={armEnd} w={6.5} color={ACCENT_BLUE} />
          </g>
        );
      }

      case 'hip_thrust': {
        const hip = lp({ x: 102, y: 104 }, { x: 102, y: 76 }, t);
        const shoulder: Pt = { x: 70, y: 78 };
        const knee = lp({ x: 132, y: 84 }, { x: 136, y: 76 }, t);
        const foot: Pt = { x: 138, y: 118 };
        return (
          <g>
            <rect x={44} y={82} width={34} height={38} rx={4} fill="#334155" />
            <Limb a={foot} b={knee} w={9} />
            <Limb a={knee} b={hip} w={11} color={pulseColor} glow={isPeak} />
            <Limb a={hip} b={shoulder} w={12} color={TORSO_BASE} />
            <Head p={{ x: 58, y: 66 }} r={9} />
            <Dumbbell p={{ x: hip.x, y: hip.y - 4 }} r={4.5} />
          </g>
        );
      }

      case 'split_squat':
      case 'lunges': {
        const isSplit = rig === 'split_squat';
        const hip = lp({ x: 108, y: 68 }, { x: 106, y: 94 }, t);
        const frontKnee = lp({ x: 120, y: 94 }, { x: 134, y: 94 }, t);
        const frontFoot: Pt = { x: 134, y: 122 };
        const backKnee = lp({ x: 92, y: 94 }, { x: 94, y: 116 }, t);
        const backFoot: Pt = isSplit ? { x: 64, y: 94 } : { x: 74, y: 122 };
        const shoulder = lp({ x: 109, y: 36 }, { x: 109, y: 62 }, t);
        return (
          <g>
            {isSplit && <rect x={48} y={96} width={28} height={26} rx={4} fill="#334155" />}
            <Limb a={backFoot} b={backKnee} w={8.5} />
            <Limb a={backKnee} b={hip} w={9.5} />
            <Limb a={frontFoot} b={frontKnee} w={9} />
            <Limb a={frontKnee} b={hip} w={11} color={pulseColor} glow={isPeak} />
            <Limb a={hip} b={shoulder} w={12} color={TORSO_BASE} />
            <Head p={{ x: shoulder.x, y: shoulder.y - 13 }} r={9.5} />
            <Dumbbell p={{ x: shoulder.x + 2, y: hip.y + 4 }} r={4} />
          </g>
        );
      }

      case 'leg_curl':
      case 'leg_extension': {
        const isExt = rig === 'leg_extension';
        const hip: Pt = { x: 86, y: 84 };
        const knee: Pt = { x: 120, y: 84 };
        const foot = isExt
          ? lp({ x: 120, y: 116 }, { x: 152, y: 86 }, t)
          : lp({ x: 152, y: 86 }, { x: 122, y: 118 }, t);
        return (
          <g>
            <rect x={68} y={90} width={52} height={8} rx={3} fill="#475569" />
            <rect x={68} y={48} width={8} height={48} rx={3} fill="#475569" />
            <Limb a={{ x: 84, y: 52 }} b={hip} w={12} color={TORSO_BASE} />
            <Head p={{ x: 84, y: 38 }} r={9.5} />
            <Limb a={hip} b={knee} w={10.5} color={isExt && isPeak ? ACCENT_MINT : LIMB_BASE} glow={isExt && isPeak} />
            <Limb a={knee} b={foot} w={9} color={!isExt && isPeak ? ACCENT_MINT : LIMB_BASE} glow={!isExt && isPeak} />
            <circle cx={foot.x} cy={foot.y} r={5} fill={ACCENT_BLUE} />
          </g>
        );
      }

      case 'hanging_knee_raise': {
        const knee = lp({ x: 108, y: 94 }, { x: 132, y: 74 }, t);
        const foot = lp({ x: 108, y: 120 }, { x: 124, y: 98 }, t);
        return (
          <g>
            <line x1={82} y1={14} x2={138} y2={14} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />
            <Limb a={{ x: 108, y: 16 }} b={{ x: 108, y: 42 }} w={6.5} />
            <Limb a={{ x: 108, y: 42 }} b={{ x: 108, y: 72 }} w={12} color={pulseColor} glow={isPeak} />
            <Head p={{ x: 108, y: 30 }} r={9} />
            <Limb a={{ x: 108, y: 72 }} b={knee} w={9} />
            <Limb a={knee} b={foot} w={8} />
          </g>
        );
      }

      case 'wrist_curl': {
        const wristEnd = lp({ x: 142, y: 84 }, { x: 138, y: 66 }, t);
        return (
          <g>
            <rect x={54} y={96} width={38} height={8} rx={3} fill="#475569" />
            <Limb a={{ x: 74, y: 88 }} b={{ x: 120, y: 82 }} w={11} />
            <Limb a={{ x: 120, y: 82 }} b={{ x: 120, y: 120 }} w={9} />
            <Limb a={{ x: 84, y: 78 }} b={{ x: 122, y: 76 }} w={8} color={pulseColor} glow={isPeak} />
            <Limb a={{ x: 122, y: 76 }} b={wristEnd} w={6.5} />
            <Dumbbell p={wristEnd} r={4.5} />
          </g>
        );
      }

      case 'russian_twist': {
        const twistX = s * 28;
        return (
          <g>
            <line x1={50} y1={116} x2={170} y2={116} stroke="#334155" strokeWidth={3} />
            <Limb a={{ x: 96, y: 108 }} b={{ x: 124, y: 82 }} w={9} />
            <Limb a={{ x: 124, y: 82 }} b={{ x: 142, y: 112 }} w={8} />
            <polygon points={`92,66 128,66 120,104 100,104`} fill={pulseColor} style={Math.abs(s) > 0.4 ? { filter: 'drop-shadow(0 0 6px rgba(16,245,160,0.55))' } : undefined} />
            <Head p={{ x: 110, y: 52 }} r={9.5} />
            <Limb a={{ x: 110, y: 72 }} b={{ x: 110 + twistX, y: 84 }} w={7} />
            <circle cx={110 + twistX} cy={84} r={5.5} fill={ACCENT_BLUE} />
          </g>
        );
      }

      default:
        return (
          <g>
            <circle cx={110} cy={66} r={22} fill="none" stroke={ACCENT_BLUE} strokeWidth={3} />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 220 132"
      className={`h-full w-full select-none ${className}`}
      role="img"
      aria-label={`Animated exercise demonstration: ${rig.replace(/_/g, ' ')}`}
    >
      {/* Subtle dark sports-tech studio floor & grid */}
      <defs>
        <pattern id={`grid-${rig}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(148,179,232,0.06)" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="220" height="132" fill={`url(#grid-${rig})`} />
      <line x1="16" y1="123" x2="204" y2="123" stroke="rgba(148,179,232,0.22)" strokeWidth="1.5" />
      {renderRig()}
    </svg>
  );
};
