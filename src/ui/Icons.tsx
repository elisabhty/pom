// Une seule famille d'icônes, trait 2, bouts ronds. Dessinées pour Pom.
import type { SVGProps } from 'react'
const I = ({ children, size = 24, ...p }: SVGProps<SVGSVGElement> & { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>{children}</svg>
type P = { size?: number; className?: string; on?: boolean }
export const Puff = ({ on, ...p }: P) => <I {...p}><circle cx="12" cy="9.5" r={on ? 8 : 1.9} fill="currentColor" stroke="none" opacity={on ? 0.28 : 1} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 5.3V2" transform={`rotate(${a} 12 9.5)`} strokeWidth={on ? 2.6 : 1.9} />)}{on && <circle cx="12" cy="9.5" r="2.8" fill="currentColor" stroke="none" />}<path d="M12 17v5.5" /></I>
export const Leafy = ({ on, ...p }: P) => <I {...p}><path d="M2.5 20.5h19" /><path d="M7.5 20.5v-6" /><path d="M7.5 14.6c-3 0-4.4-1.7-4.4-4.3 2.9 0 4.4 1.5 4.4 4.3Z" fill={on ? 'currentColor' : 'none'} /><path d="M16 20.5V11" /><circle cx="16" cy="7" r="3.9" fill={on ? 'currentColor' : 'none'} /></I>
export const Ear = ({ on, ...p }: P) => <I {...p}><path d="M4 14.5v-2a8 8 0 0 1 16 0v2" /><rect x="2.8" y="13.6" width="4.6" height="6.9" rx="2.2" fill={on ? 'currentColor' : 'none'} /><rect x="16.6" y="13.6" width="4.6" height="6.9" rx="2.2" fill={on ? 'currentColor' : 'none'} /></I>
export const Book = ({ on, ...p }: P) => <I {...p}><path d="M5.8 3h11.4A1.8 1.8 0 0 1 19 4.8v14.4A1.8 1.8 0 0 1 17.2 21H5.8A1.8 1.8 0 0 1 4 19.2V4.8A1.8 1.8 0 0 1 5.8 3Z" fill={on ? 'currentColor' : 'none'} /><path d="M8.2 8.3h6.6M8.2 12h4" stroke={on ? 'var(--card)' : 'currentColor'} /></I>
export const X = (p: P) => <I {...p}><path d="m6 6 12 12M18 6 6 18" /></I>
export const Chev = (p: P) => <I {...p}><path d="m9 5 7 7-7 7" /></I>
export const Back = (p: P) => <I {...p}><path d="m15 5-7 7 7 7" /></I>
export const Check = (p: P) => <I strokeWidth="2.8" {...p}><path d="m5 12.5 4.8 4.8L19.5 7" /></I>
export const Plus = (p: P) => <I strokeWidth="2.4" {...p}><path d="M12 5v14M5 12h14" /></I>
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
export const Bell = (p: P) => <I {...p}><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10Z" /><path d="M10 20.2a2.3 2.3 0 0 0 4 0" /></I>
export const Skip10 = ({ fwd, size = 30 }: { fwd?: boolean; size?: number }) => <svg width={size} height={size} viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><g transform={fwd ? undefined : 'translate(30 0) scale(-1 1)'}><path d="M24.5 15.5A9.7 9.7 0 1 1 19 7.2" /><path d="m18.2 2.8 1.6 4.7-4.7 1.6" /></g><text x="14.8" y="19.3" fontSize="9" fontWeight="800" textAnchor="middle" fill="currentColor" stroke="none">10</text></svg>
