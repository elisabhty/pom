// Une seule famille d'icônes, trait fin, bouts ronds. Dessinées pour Pom.
import { useId, type SVGProps } from 'react'
const I = ({ children, size = 24, ...p }: SVGProps<SVGSVGElement> & { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>{children}</svg>
type P = { size?: number; className?: string; on?: boolean; style?: React.CSSProperties }
export const Leafy = ({ on, ...p }: P) => <I {...p}><path d="M6 20.7h12" /><path d="M12 20.500V11.200" /><path d="M12 14.700c-4.700.1-7.300-2.300-7.500-7 4.900 0 7.500 2.500 7.500 7Z" fill={on ? 'currentColor' : 'none'} /><path d="M12 11.400c-.1-4.400 2.400-7.100 7.500-7.400 0 4.900-2.500 7.500-7.500 7.400Z" fill={on ? 'currentColor' : 'none'} /></I>
/** Pom : un rond duveteux et deux yeux. */
export function Frimousse({ on, ...p }: P) { const id = useId(); const face = <><ellipse cx="8.900" cy="12.400" rx="1.250" ry="1.700" /><ellipse cx="15.100" cy="12.400" rx="1.250" ry="1.700" /></>; const rire = 'M10.300 15.700c1 .9 2.400.9 3.400 0'
  return <I {...p}><circle cx="12" cy="12" r="8.900" strokeWidth="3" strokeDasharray=".01 3.996" />{on ? <><mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none" /><g fill="#000" stroke="none">{face}</g><path d={rire} stroke="#000" strokeWidth="1.5" /></mask><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" mask={`url(#${id})`} /></> : <><g fill="currentColor" stroke="none">{face}</g><path d={rire} strokeWidth="1.5" /></>}</I> }
export const Ear = ({ on, ...p }: P) => <I {...p}><path d="M4 14.5v-2a8 8 0 0 1 16 0v2" /><rect x="2.8" y="13.6" width="4.6" height="6.9" rx="2.2" fill={on ? 'currentColor' : 'none'} /><rect x="16.6" y="13.6" width="4.6" height="6.9" rx="2.2" fill={on ? 'currentColor' : 'none'} /></I>
export const Pen = (p: P) => <I {...p}><path d="M4.2 19.800l.9-4L15.700 5.200a2.200 2.200 0 0 1 3.100 3.100L8.200 18.900Z" /><path d="m13.800 7.100 3.100 3.100" /></I>
export const X = (p: P) => <I {...p}><path d="m6 6 12 12M18 6 6 18" /></I>
export const Chev = (p: P) => <I {...p}><path d="m9 5 7 7-7 7" /></I>
export const Back = (p: P) => <I {...p}><path d="m15 5-7 7 7 7" /></I>
export const Check = (p: P) => <I strokeWidth="2.3" {...p}><path d="m5 12.5 4.8 4.8L19.5 7" /></I>
export const Plus = (p: P) => <I strokeWidth="2" {...p}><path d="M12 5v14M5 12h14" /></I>
export const Mic = (p: P) => <I {...p}><rect x="8.7" y="2.5" width="6.6" height="11.5" rx="3.3" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" /></I>
export const Play = (p: P) => <I {...p}><path d="M7.5 4.9v14.2c0 .9 1 1.5 1.8 1l11-7.1c.7-.5.7-1.5 0-2l-11-7.1c-.8-.5-1.8.1-1.8 1Z" fill="currentColor" stroke="none" /></I>
export const Pause = (p: P) => <I {...p}><rect x="6" y="4.5" width="4.2" height="15" rx="1.5" fill="currentColor" stroke="none" /><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.5" fill="currentColor" stroke="none" /></I>
export const Stop = (p: P) => <I {...p}><rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor" stroke="none" /></I>
export const Wind = (p: P) => <I {...p}><path d="M3 9h10.5a2.750 2.750 0 1 0-2.6-3.6" /><path d="M3 13.5h15a2.750 2.750 0 1 1-2.6 3.6" /><path d="M3 18h7" /></I>
export const Step = (p: P) => <I {...p}><path d="M4 19.5h5v-5h5v-5h5v-5" /></I>
export const Share = (p: P) => <I {...p}><path d="M12 15V3.5M8 7l4-3.8L16 7" /><path d="M7 11H6a2 2 0 0 0-2 2v6.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2h-1" /></I>
export const Again = (p: P) => <I {...p}><path d="M20 11.5A8 8 0 1 0 18 17.3" /><path d="M20.5 5.5v6h-6" /></I>
export const Person = ({ on, ...p }: P) => <I {...p}><circle cx="12" cy="8" r="4.2" fill={on ? 'currentColor' : 'none'} /><path d="M4 21c.8-4 4-6.2 8-6.2s7.2 2.2 8 6.2" /></I>
export const Lock = (p: P) => <I {...p}><rect x="5" y="10.5" width="14" height="10.5" rx="3" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></I>
export const Note = ({ on, ...p }: P) => <I {...p}><path d="M9.5 17.5V5.8l10-2.3v11.5" /><circle cx="6.8" cy="17.8" r="2.7" fill={on ? 'currentColor' : 'none'} /><circle cx="16.8" cy="15.3" r="2.7" fill={on ? 'currentColor' : 'none'} /></I>
export const Lines = (p: P) => <I {...p}><path d="M4 6.5h16M4 12h16M4 17.5h9" /></I>
export const Trash = (p: P) => <I {...p}><path d="M4 6.5h16M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6M6.5 6.5l.9 12.7A2 2 0 0 0 9.4 21h5.2a2 2 0 0 0 2-1.8l.9-12.7" /></I>

export const Sky = ({ on, ...p }: P) => <I {...p}><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />{[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => <g key={a} transform={`rotate(${a} 12 12)`}><path d="M12 8.2V5.4" strokeWidth="1.7" /><circle cx="12" cy="3.4" r={on ? 1.9 : 1.35} fill="currentColor" stroke="none" /></g>)}</I>
export const Cloud = ({ on, ...p }: P) => <I {...p}><path d="M7 18.5h10.2a4.1 4.1 0 0 0 .6-8.150A6.1 6.1 0 0 0 6.2 9.2 4.7 4.7 0 0 0 7 18.500Z" fill={on ? 'currentColor' : 'none'} /></I>
export const Phone = (p: P) => <I {...p}><path d="M6.2 3.500h2.500c.5 0 .9.3 1 .8l.8 3.300c.1.4 0 .8-.3 1.100L8.6 10.300a13 13 0 0 0 5.1 5.100l1.6-1.600c.3-.3.7-.4 1.1-.3l3.3.8c.5.1.8.5.8 1v2.500c0 1.2-1 2.2-2.2 2.200C10.9 20 4 13.1 4 5.700c0-1.2 1-2.2 2.2-2.200Z" fill="currentColor" stroke="none" /></I>
export const Eye = (p: P) => <I {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /></I>
export const Moon = ({ on, ...p }: P) => <I {...p}><path d="M20 14.300A8.3 8.3 0 0 1 9.7 4a8.3 8.3 0 1 0 10.3 10.300Z" fill={on ? 'currentColor' : 'none'} /></I>
export const Camera = (p: P) => <I {...p}><path d="M4.5 7.500h3l1.6-2.500h5.800l1.6 2.500h3A1.5 1.5 0 0 1 21 9v9.500a1.5 1.5 0 0 1-1.5 1.500h-15A1.5 1.5 0 0 1 3 18.500V9a1.5 1.5 0 0 1 1.5-1.500Z" /><circle cx="12" cy="13.3" r="3.6" /></I>
export const Next = (p: P) => <I {...p}><path d="M5.5 5.200v13.600c0 .8.9 1.3 1.6.8l9.2-6.800c.5-.4.5-1.2 0-1.600L7.1 4.400c-.7-.5-1.6 0-1.6.8Z" fill="currentColor" stroke="none" /><path d="M19 5v14" strokeWidth="2.6" /></I>
export const Gear = (p: P) => <I {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.800v2.700M12 18.500v2.700M21.2 12h-2.700M5.5 12H2.800M18.5 5.500l-1.9 1.900M7.4 16.600l-1.9 1.900M18.5 18.500l-1.9-1.900M7.4 7.4 5.5 5.5" /></I>
export const Heart = ({ on, ...p }: P) => <I {...p}><path d="M12 20S3.5 15 3.5 9A4.7 4.7 0 0 1 12 6.2 4.7 4.7 0 0 1 20.5 9c0 6-8.5 11-8.5 11Z" fill={on ? 'currentColor' : 'none'} /></I>
