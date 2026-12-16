const paths={
  install:'<path d="M12 2v12m-5-5 5 5 5-5M4 13v6q0 2 2 2h12q2 0 2-2v-6"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  shrink:'<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
  phone:'<rect x="5.6" y="2" width="12.8" height="20" rx="2.8"/><path d="M11 18.5h2"/>',
  save:'<path d="M3 5q0-2 2-2h11l5 5v11q0 2-2 2H5q-2 0-2-2ZM7 3v6h9V3M7 21v-8h10v8"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  pause:'<rect x="4" y="3" width="6" height="18" rx="1.5" stroke="none" fill="currentColor"/><rect x="14" y="3" width="6" height="18" rx="1.5" stroke="none" fill="currentColor"/>',
  play:'<path d="M5 4c0-1.6 1-2.2 2.5-1.4l14 8.1q1.9 1.3 0 2.6l-14 8.1C6 22 5 21.5 5 20Z" fill="currentColor" stroke="none"/>',
  sound:'<path fill="currentColor" stroke="none" d="M1 9q0-1 1-1h4l5-4q1.5-1 1.5.8v14.4q0 1.8-1.5.8l-5-4H2q-1 0-1-1z"/><path d="M16 8a6 6 0 010 8M19 4a11 11 0 010 16"/>',
  mute:'<path fill="currentColor" stroke="none" d="M1 9q0-1 1-1h4l5-4q1.5-1 1.5.8v14.4q0 1.8-1.5.8l-5-4H2q-1 0-1-1z"/><path d="m17 10 5 5m0-5-5 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
  center:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  restart:'<path d="M3 11a9 9 0 1 1 2.7 7M3 4v7h7"/>',
  flag:'<path d="M3 3v18"/><path fill="#f43142" stroke-width="1" d="M3 4h18v13H3z"/><path stroke-width="2.4" d="M10 5v11M4 10.5h16"/>',
  fast:'<path d="m3 5 7 7-7 7M13 5l7 7-7 7"/>',
  star:'<path fill="currentColor" d="m12 2 3.2 6.4 7 1-5.1 5 1.2 7L12 18l-6.3 3.4 1.2-7-5.1-5 7-1z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 7-4 6 0-.5 2-3 2-3 4m0 3v.1"/>',
  map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15"/>'
}
export const svg=name=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'
export const art=id=>'<span class="art a'+id+'" aria-hidden="true"></span>'
