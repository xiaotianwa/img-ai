// Built-in artwork. All coordinates use the original background dimensions.
const svgURL=(w,h,s)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)
const heart=`<path d="M0 27C-74 -9 -21 -51 0 -23C23 -51 72 -9 0 27Z" fill="#ff879e" stroke="#e96c84" stroke-width="3"/><ellipse cx="-18" cy="-15" rx="7" ry="5" fill="#ffccd5"/>`
function mascot(b){
 const coat=b?'#edb681':'#fffcf4',shade=b?'#ffdaaa':'#ffbbcc',line=b?'#85503c':'#9c6052'
 return `<g fill="${coat}" stroke="${line}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
 <rect x="-112" y="60" width="224" height="206" rx="99"/>
 <ellipse cy="194" rx="72" ry="60" fill="#fff6e7" stroke="none"/>
 ${[-1,1].map(s=>`<g transform="scale(${s},1)"><ellipse cx="75" cy="228" rx="54" ry="42" transform="rotate(-24 75 228)"/>
 ${b?`<circle cx="98" cy="-89" r="48"/><circle cx="98" cy="-89" r="26" fill="${shade}" stroke="none"/>`:`<rect x="25" y="-238" width="84" height="200" rx="42" transform="rotate(8 67 -38)"/><rect x="48" y="-209" width="38" height="142" rx="19" fill="${shade}" stroke="none" transform="rotate(8 67 -38)"/>`}</g>`).join('')}
 <path d="M-143 12Q-144 -117 0 -117Q144 -117 143 12C164 152 -164 152 -143 12Z"/>
 ${b?'<ellipse cy="44" rx="49" ry="37" fill="#ffe2bd" stroke="none"/>':''}
 ${[-1,1].map(s=>`<g transform="scale(${s},1)"><ellipse cx="90" cy="44" rx="27" ry="15" fill="#ff9c9e" stroke="none"/><ellipse cx="56" cy="10" rx="12" ry="17" fill="#573830" stroke="none"/><circle cx="52" cy="4" r="4.8" fill="white" stroke="none"/></g>`).join('')}
 <path d="M-20 43 Q-13 57 0 41 Q13 57 20 43M0 41V32" fill="none" stroke-width="6"/>
 <path d="M-9 26Q0 22 9 26L0 32Z" stroke-width="6" fill="${line}"/>
 ${!b?`<g transform="translate(-84 -104) rotate(-14)" stroke="#cd536f" fill="#ff8098" stroke-width="6"><path d="M0 0 Q-63 -64 -60 -5 T0 0 Q63 64 60 5 T0 0"/><circle r="17" fill="#ffaabb"/></g>`:''}
 <g transform="translate(-60 154) rotate(25)"><rect x="-55" y="-27" width="114" height="58" rx="29"/></g>
 </g>`
}
const duo=svgURL(630,580,`<ellipse cx="310" cy="536" rx="249" ry="26" fill="#bb5564" opacity=".14"/>
 <g transform="translate(190 272) rotate(8)">${mascot(false)}</g>
 <g transform="translate(444 275) rotate(-9) scale(-1 1)">${mascot(true)}</g>
 <g transform="translate(312 430) scale(2.35)">${heart}</g>
 <g transform="translate(365 70) rotate(12) scale(1.32)">${heart}</g>`)
const avatars=[0,1].map(i=>svgURL(360,400,`<rect width="360" height="400" fill="${i?'#ffedcf':'#ffdee6'}"/><g transform="translate(180 250)">${mascot(i)}</g>`))
function certificate(){
 const star=(x,y,size)=>`<path transform="translate(${x} ${y}) scale(${size})" d="M0 -25Q3 -3 20 0Q3 3 0 25Q-3 3 -20 0Q-3 -3 0 -25" fill="#ffd271" stroke="#df994b" stroke-width="2"/>`
 const deco=[0,1].map(i=>`<g transform="${i?'translate(1600 0) scale(-1 1)':''}">
 <path d="M0 826 Q78 747 159 830 Q220 773 272 856 Q360 777 452 893 Q552 820 624 915 Q733 834 804 921 V1200 H0Z" fill="#fff7f0" opacity=".82"/>
 <g transform="translate(119 116) rotate(-30)" fill="#ff91a4" stroke="#d95976" stroke-width="5" stroke-linejoin="round">
 <path d="M-20 5 Q-37 62 -93 89L-48 95 -39 129 Q1 83 5 7 Q12 77 70 99L69 63 104 50 Q49 52 24 -8"/>
 <path d="M0 0 Q-120 -108 -99 -2 Q-94 62 0 0 Q110 72 105 -5 Q100 -96 0 0"/><circle r="26" fill="#ffc0bf"/></g>
 <g transform="translate(111 1092) rotate(-20)">${heart}</g>
 <g transform="translate(257 310) rotate(-22) scale(.8)">${heart}</g>
 ${star(109,375,1.15)}${star(186,233,.7)}${star(375,108,.92)}${star(103,799,.8)}${star(249,1089,.7)}
 </g>`).join('')
 return svgURL(1600,1200,`<defs><linearGradient id="p" x2="0" y2="1"><stop stop-color="#fff6e5"/><stop offset=".65" stop-color="#ffe1e5"/><stop offset="1" stop-color="#ffc6d0"/></linearGradient><pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="4" fill="#fff" opacity=".58"/></pattern></defs>
 <rect width="1600" height="1200" fill="url(#p)"/><rect width="1600" height="1200" fill="url(#dots)"/>
 <rect x="37" y="37" width="1526" height="1126" rx="68" stroke="#fffaf1" stroke-width="36" fill="none"/>
 ${deco}
 <rect x="38" y="38" width="1524" height="1124" rx="64" stroke="#dfaa59" stroke-width="5" fill="none"/>
 <rect x="54" y="54" width="1492" height="1092" rx="51" stroke="#eaae72" stroke-width="3" stroke-dasharray="11 9" fill="none"/>
 <g stroke="#c9556c" stroke-width="5" fill="#ff8fa2" stroke-linejoin="round">
 <path d="M360 184L171 219L221 275L197 345L420 305L389 221L1211 221L1180 305L1403 345L1379 275L1429 219L1240 184Z"/>
 <path d="M310 148Q800 66 1290 148L1250 302Q800 238 350 302Z" fill="#ffadba"/>
 <path d="M325 161Q800 82 1275 161M365 284Q800 228 1235 284" fill="none" stroke="#ffe3db"/>
 </g>
 <g transform="translate(800 94)" fill="#ffcf65" stroke="#ce8137" stroke-width="5"><path d="M-58 28L-79 -35L-26 -4L0 -55L26 -4L79 -35L58 28Z"/><circle r="13" fill="#fc8092"/></g>
 <rect x="139" y="439" width="554" height="324" rx="44" fill="#fffcf5" stroke="#e6ae64" stroke-width="6"/>
 <rect x="153" y="453" width="526" height="296" rx="32" fill="none" stroke="#f6c292" stroke-width="3" stroke-dasharray="9 8"/>
 <g transform="translate(416 449) scale(.98)">${heart}</g>
 <rect x="176" y="930" width="1248" height="124" rx="62" fill="#fffaf0" stroke="#e8aa59" stroke-width="6"/>
 ${star(246,992,1.15)}${star(1354,992,1.15)}${star(792,407,1.32)}${star(742,729,.8)}${star(1463,525,1.2)}
 <g transform="translate(1426 782) rotate(18)">${heart}</g><g transform="translate(782 590) rotate(-18) scale(.82)">${heart}</g>
 <g font-family="Microsoft YaHei" text-anchor="middle" font-weight="bold">
 <text x="800" y="226" font-size="96" fill="#fff" stroke="#fff" stroke-width="18" stroke-linejoin="round">超级真爱粉证书</text>
 <text x="800" y="226" font-size="96" fill="#b73759">超级真爱粉证书</text>
 <text x="416" y="697" font-size="26" letter-spacing="8" fill="#c98570">专 属 纪 念</text>
 <text x="800" y="1009" font-size="46" fill="#945336">感谢一路相伴，愿每一份喜欢都闪闪发光</text>
 <text x="800" y="1119" font-size="24" letter-spacing="9" fill="#cc8381">WITH   LOVE</text></g>`)
}
