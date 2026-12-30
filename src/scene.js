'use strict';
// All coordinates below are internal to one workstation.
const Studio = (() => {
 const symbols=[
 'M-9 0h18M0-9v18M-6-6 6 6M6-6-6 6',
 'M4 4l6 6M6-2a8 8 0 1 0-16 0 8 8 0 0 0 16 0',
 'M-5-6l-6 6 6 6M5-6l6 6-6 6M2-9l-4 18',
 'M-10 5 0-10 10 5 0 10zM0-10V2l10 3M0 2l-10 3',
 'M-9 8l3-12 9-6 7 7-6 9zM-9 8 0-1m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 'M-10-4h5l13-6V7L-5 3h-5zM-5 3l2 7h4L-1 4',
 'M-10 8h20M-8 4V0M-2 4V-5M4 4V-2M10 4V-10',
 'M-11-4 0-9 11-4 0 1zM-7 0v6l7 3 7-3V0M11-4v9',
 'M0-10 9-7v7q0 6-9 11-9-5-9-11v-7zM-4 0l3 3 6-7'];
 const glyph=i=>'<path d="'+symbols[i]+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
 const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <linearGradient id="stone" x2=".18" y2="1"><stop stop-color="#555e81"/><stop offset=".45" stop-color="#343e5c"/><stop offset="1" stop-color="#202841"/></linearGradient>
 <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#a4aece"/><stop offset=".1" stop-color="#48506a"/><stop offset=".7" stop-color="#202638"/><stop offset="1" stop-color="#0c1021"/></linearGradient>
 <linearGradient id="visor" x2=".2" y2="1"><stop stop-color="#394365"/><stop offset=".55" stop-color="#111629"/><stop offset="1" stop-color="#192341"/></linearGradient>
 <radialGradient id="porcelain" cx=".27" cy=".1" r=".98"><stop stop-color="#fff"/><stop offset=".52" stop-color="#e3ebff"/><stop offset=".85" stop-color="#929cc6"/><stop offset="1" stop-color="#586581"/></radialGradient>
 <radialGradient id="earth" cx=".31" cy=".18" r=".88"><stop stop-color="#efe5ff"/><stop offset=".25" stop-color="#a8b5ff"/><stop offset=".61" stop-color="#785df6"/><stop offset=".9" stop-color="#4125bb"/><stop offset="1" stop-color="#b494ff"/></radialGradient>
 <radialGradient id="pool"><stop stop-color="#9682ff" stop-opacity=".75"/><stop offset="1" stop-color="#8356ff" stop-opacity="0"/></radialGradient>
 <pattern id="grid" width="50" height="26" patternUnits="userSpaceOnUse"><path d="M0 13 25 0 50 13 25 26Z" fill="none" stroke="#98aaff" stroke-opacity=".085" stroke-width=".8"/></pattern>
 </defs></svg>`;
 function bot(){return `<g transform="translate(51 70)">
 <ellipse cy="42" rx="24" ry="6" fill="#080d1b" opacity=".7"/>
 <rect x="-14" y="15" width="28" height="26" rx="12" fill="url(#porcelain)"/>
 <ellipse cy="27" rx="8" ry="6" fill="#23283d"/><path d="M-4 27h8" stroke="currentColor" stroke-width="3"/>
 <rect x="-21" y="21" width="8" height="14" rx="4" fill="url(#porcelain)" transform="rotate(12 -17 28)"/>
 <rect x="13" y="20" width="8" height="14" rx="4" fill="url(#porcelain)" transform="rotate(-18 17 28)"/>
 <g class="head"><path d="M0-12v-9" stroke="#9caac3" stroke-width="2"/><circle cy="-21" r="3" fill="currentColor"/>
 <rect x="-25" y="-7" width="50" height="18" rx="7" fill="currentColor"/>
 <rect x="-21" y="-15" width="42" height="34" rx="15" fill="url(#porcelain)"/>
 <rect x="-16" y="-10" width="34" height="23" rx="10" fill="url(#visor)" stroke="#fff9"/>
 <path d="M-5 0v4M8 0v4" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>
 <path d="M-11-5q3-3 9-2" stroke="#bccff9" fill="none" opacity=".55"/></g></g>`}
 function desk(i){
 const flip=[3,5,8].includes(i),sign=flip?-1:1;
 return `<svg viewBox="0 0 210 128" aria-hidden="true"><g transform="translate(${flip?210:0} 0) scale(${sign} 1)">
 <ellipse cx="107" cy="100" rx="99" ry="25" fill="#070b17" opacity=".55"/>
 <path d="M18 88 53 71H168L200 89V98L166 117H53L18 99Z" fill="url(#steel)" stroke="#0b1022" stroke-width="2"/>
 <path d="M18 89 53 70H168L200 89 166 109H53Z" fill="url(#stone)" stroke="#7484a8"/>
 <path d="M64 114H151" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
 <path d="M68 58H157V96H68Z" fill="url(#steel)"/><path d="M50 61H177V68L159 78H62L45 68Z" fill="#161d30" stroke="#8192b9"/>
 <path d="M44 60 64 48H158L178 60 158 70H62Z" fill="url(#stone)" stroke="#9fa8c9"/>
 <path d="M76 74H149" stroke="currentColor" opacity=".85"/>
 <path d="M106 42v12h-9l-4 3h33l-5-3h-8V42" fill="url(#steel)"/>
 <g transform="translate(109 28)"><rect x="-41" y="-24" width="82" height="47" rx="6" fill="#101322" stroke="#929cbe" stroke-width="1.6"/>
 <rect x="-37" y="-20" width="74" height="38" rx="3" fill="url(#visor)"/><rect x="-37" y="-20" width="74" height="38" rx="3" fill="currentColor" opacity=".11"/>
 <g transform="translate(-13 -1) scale(${sign} 1)">${glyph(i)}</g>
 <path d="M6-10H28M6-4H20M6 2H26M6 8H16" stroke="currentColor" stroke-width="2.3" opacity=".72"/><circle cy="20.5" r="1" fill="currentColor"/></g>
 <path d="M89 61H128L131 66H85Z" fill="#11162a" stroke="#808db7"/><path d="M90 63h36" stroke="#c4ceea" stroke-width="2" stroke-dasharray="2 1"/>
 <ellipse cx="141" cy="63" rx="5" ry="3" fill="url(#porcelain)"/>
 <g transform="translate(161 50)"><path d="M-6 0H6L4 10H-4Z" fill="url(#porcelain)"/><path d="M0 0Q-15-5-10-12Q-4-10 0 0M0 0Q3-16 10-11Q10-6 0 0" fill="#32b6a4"/><path d="M0 0Q-7-16 0-20Q6-10 0 0" fill="#8eddbc"/></g>
 ${bot()}<path d="M163 81h17m-17 4h10" stroke="#8390aa" stroke-width="2" opacity=".55"/></g></svg>`;
 }
 function hub(){return `<svg viewBox="0 0 260 172" aria-hidden="true">
 <ellipse cx="130" cy="125" rx="126" ry="45" fill="url(#pool)"/>
 <g transform="translate(130 120)"><ellipse rx="102" ry="36" cy="7" fill="#101426" stroke="#767398"/><ellipse rx="98" ry="35" fill="url(#stone)" stroke="#e2b270" stroke-width="2"/>
 <ellipse rx="86" ry="29" fill="#151634" stroke="#101124" stroke-width="4"/><ellipse rx="78" ry="25" fill="none" stroke="#efa36e" stroke-width="3" stroke-dasharray="1 6"/>
 <ellipse rx="63" ry="21" fill="#7062b7" stroke="#b9adff"/><ellipse rx="62" ry="21" cy="-6" fill="url(#visor)" stroke="#e8dcff" stroke-width="2"/><ellipse rx="54" ry="16" cy="-6" fill="url(#pool)"/></g>
 <g class="globe"><g transform="translate(130 60)"><circle r="67" fill="url(#pool)"/><circle r="46" fill="url(#earth)" stroke="#d5c4ff" stroke-width="1.6"/>
 <g fill="none" stroke="#e3dcff" opacity=".5" transform="rotate(-18)"><ellipse rx="20" ry="46"/><ellipse rx="36" ry="46"/><ellipse rx="46" ry="11"/><path d="M-41-21Q0-4 41-21M-40 22Q0 38 40 22M0-46V46"/></g>
 <path fill="#dedbff" opacity=".93" d="M-42-12-30-26-15-31-4-25-14-19-8-14-16-6-12 5-23 2-30-9ZM-11 8 3 6 9 13 2 23 0 38-8 31-7 20-15 16ZM7-34 19-33 37-21 40-14 30-10 25-1 16-3 11 4 4-5 10-12 2-15 13-20ZM26 20 34 15 38 22 29 27Z"/>
 <path d="M-43-17C-116-7-42 39 37 13Q110-13 45-17" fill="none" stroke="#ffcf80" stroke-width="2" transform="rotate(-12)"/><circle cx="-50" cy="20" r="4" fill="#fff4c5"/></g></g></svg>`}
 function map(){
  let roads=['M-20 320H122Q164 320 164 278V152Q164 94 225 94H975Q1036 94 1036 152V278Q1036 320 1080 320H1220','M-20 320H122Q164 320 164 362V488Q164 546 225 546H975Q1036 546 1036 488V362Q1036 320 1080 320H1220','M600-10V660','M164 320H1036','M348 94V185Q348 232 401 232H799Q852 232 852 185V94','M348 546V455Q348 408 401 408H799Q852 408 852 455V546'];
  return `<svg class="floor" viewBox="0 0 1200 640" preserveAspectRatio="none" aria-hidden="true"><rect width="1200" height="640" fill="url(#grid)"/><g fill="none">${['#575369','#13172b','#d6ab71','#20263c'].map((c,i)=>'<path d="'+roads.join(' ')+'" stroke="'+c+'" stroke-width="'+[20,18,13,10][i]+'"/>').join('')}<path d="${roads.join(' ')}" stroke="#e8c696" stroke-width="1" stroke-dasharray="4 13" opacity=".55"/></g>
  ${[[348,94],[852,94],[348,546],[852,546],[600,232],[600,408],[164,320],[1036,320]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="11" fill="#202338" stroke="#e4b384" stroke-width="2"/><circle r="4" fill="#ffd58c"/></g>').join('')}</svg>`
 }
 return {glyph,defs,desk,hub,map};
})();
