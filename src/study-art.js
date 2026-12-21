export function studyArt(type) {
  if(type==='palette') return `<div class="study-art art-palette" aria-label="Abstract color composition preview">
    <div class="palette-sheet"><span>CHROMATIC GRID</span><div class="palette-bars"><i></i><i></i><i></i><i></i><i></i></div><small>COLOR STUDY / 001</small></div>
  </div>`;
  if(type==='notes') return `<div class="study-art art-notes" aria-label="Frame timeline preview">
    <div class="notes-sheet"><span>FRAME NOTES</span><div class="notes-view"><i></i></div><div class="timeline"><b></b></div><small>00:18:24 &nbsp; / &nbsp; REVIEW</small></div>
  </div>`;
  return `<div class="study-art art-weather" aria-label="Atmospheric weather visualization preview">
    <div class="weather-sheet"><span>WEATHER LENS</span><div class="weather-orb"></div><small>MANADO / LIVE DATA</small></div>
  </div>`;
}
