/* Each symbol uses the same rounded, double-stitched line as the basket. */
const Stitch=(()=>{
 const marks={
  search:'<circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6"/>',
  book:'<path d="M12 6Q8 3 2.5 5v14q5-2 9.5 1 4.5-3 9.5-1V5Q16 3 12 6v14"/>',
  leaf:'<path d="M6 18C-3 7 12 6 20 3c0 10-1 18-12 16M3 21 15 10m-5 4h5"/>',
  look:'<path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="4"/><circle cx="12.8" cy="11" r=".8" fill="currentColor"/>',
  show:'<path d="M2 10q10 12 20 0M6 14l-2 3m8-1v4m6-6 2 3"/>',
  back:'<path d="M15.5 4 7 12l8.5 8M7 12h14"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  city:'<path d="m2 11 8-7 8 7M5 9v11h10V9M8.5 20v-6h3v6M15 20h6V8l-3-3-2 2M18 12v2"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4.3" cy="10" rx="2.4" ry="3.1" transform="rotate(-25 4 10)"/><ellipse cx="9.1" cy="5.6" rx="2.35" ry="3.3" transform="rotate(-13 9 6)"/><ellipse cx="15.3" cy="5.6" rx="2.35" ry="3.3" transform="rotate(13 15 6)"/><ellipse cx="20" cy="10" rx="2.35" ry="3.15" transform="rotate(22 20 10)"/><path d="M6 20c-4-4.8 2.6-10.2 6-10.2 3.8 0 10.1 5.7 6.1 10.1-1.6 1.8-4.2.1-6.1.1-2.1 0-4.2 1.7-6 0Z"/></g>',
  star:'<path fill="currentColor" stroke-width="1" d="M12 2c1 0 2.5 6 3.4 6.3C16 9 22 8.7 22 10c0 1-4.8 4-4.8 5 0 1 1.7 6.3.8 6.5-1 .4-5-3-6-3-1 0-5.3 3.4-6.2 3-1-.4 1.2-5.8.9-6.6C6.5 14 2 11 2 10c0-1.4 6-1 6.8-1.8C9.4 7.6 11 2 12 2Z"/>',
  rest:'<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/><path d="M17 3v6m-3-3h6m1 4v2m-1-1h2"/>',
  cat:'<path d="M3 9 4 3l5 3q3-1 6 0l5-3 1 6q4 12-9 12T3 9Z"/><path d="M7 12h.2m9.5 0h.3M10 15q2 2 4 0"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2"/>',
  ear:'<path d="M4 9h4l5-5v16l-5-5H4zM16.5 9q2 3 0 6M19.5 6q5 6 0 12"/>',
  mute:'<path d="M4 9h4l5-5v16l-5-5H4zM17 10l5 5m0-5-5 5"/>',
  undo:'<path d="M4 10h10c9 0 9 10 0 10h-4M9 4l-6 6 6 6"/>',
  present:'<path d="M4 12h16v9H4zm-1-5h18v5H3zm9 0v14M12 7c-8 0-7-6-4-5 2 0 4 5 4 5s2-5 4-5c3-1 4 5-4 5Z"/>',
  sea:'<path d="M2 9Q4 6 7 8t5 0q3-2 5 0t5 0M2 15q2-3 5-1t5 0q3-2 5 0t5 0"/>',
  play:'<path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  breath:'<path d="M3 8h10c5 0 4-6 1-5q-2 0-2 2M4 12h14q4 0 3-3M4 16h10q4 0 2 4-2 2-4 0"/>',
  scarf:'<path d="M3 7c4 3 14 3 18 0v6c-4 3-14 3-18 0zm2 7-1 7 6 1 1-7m1 0 1 5 6-1-2-5M4 18l6 1"/>',
  ribbon:'<path d="M2 6q10 10 20 0M5 9v3m7-1v4m7-6v3"/><circle cx="5" cy="14" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="19" cy="14" r="2"/>',
  album:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m5 18 5-5 3 2 4-5 4 6"/>'
 };
 return (k,cls='')=>'<svg aria-hidden="true" focusable="false" class="pic '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round">'+marks[k]+'</svg>'
})();
