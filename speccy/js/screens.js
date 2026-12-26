// The markup of every screen.
document.body.insertAdjacentHTML(
  'afterbegin',
  `<div id="stage">
<section class="scr on" id="menu"><div class="mscene"><h1 class="vh">Speccy Legends</h1>` +
    `<svg class="mbg" aria-hidden="true" width="844" height="390" viewBox="0 0 844 390">` +
    `<rect x="-100" y="-60" width="1050" height="520" fill="#8CCBEE"/><g fill="#fff" class="m-cl">` +
    `<path d="M600 70 q10 -26 40 -18 q18 -24 46 -6 q34 -6 36 24 Z"/><path d="M740 134 q8 -18 28 -12 q14 -16 32 -4 q26 -2 26 16 Z"/>` +
    `</g><path d="M560 344 Q700 326 850 340 L960 344 V480 H560Z" fill="#3FA34A" stroke="#111" stroke-width="5" stroke-linejoin="round" ` +
    `stroke-linecap="round"/><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M22 84 L22 396 M556 84 V396" stroke-width="20"/></g><path d="M-100 362Q300 354 600 366V480H-100Z" fill="#3FA34A"/>` +
    `<path d="M-100 362Q300 354 600 366" fill="none" stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M6 66 L290 14 L574 66 V84 H6Z" fill="#D8352A"/><rect x="16" y="84" width="546" height="272" fill="#1D3B2E"/></g>` +
    `<circle cx="290" cy="48" r="17" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" ` +
    `stroke-width="4"/><path d="M290 48V37M290 48L299 52" stroke="#111" stroke-width="5" stroke-linejoin="round" ` +
    `stroke-linecap="round" stroke-width="3.5"/>` +
    `<text x="289" y="130" font-size="42" font-family="'Alfa Slab One',Impact,` +
    `serif" font-weight="400" fill="#F4E9C8" text-anchor="middle" >SPECCY LEGENDS</text></svg>
<nav aria-label="Main menu"><button class="mi sel" data-go="teams" aria-label="Quick match" style="left:28px;top:144px;` +
    `width:522px;height:41px"><svg aria-hidden="true" width="522" height="41" viewBox="0 0 522 41">` +
    `<rect class="m-f m-row" x="0" y="2" width="522" height="37" stroke="#111" stroke-width="3"/><g class="m-tl" style="--i:0">` +
    `<rect x="5.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="19.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >Q</text>` +
    `<path d="M5.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:1">` +
    `<rect x="37.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="52.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >U</text>` +
    `<path d="M37.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:2">` +
    `<rect x="69.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="84.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >I</text>` +
    `<path d="M69.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:3">` +
    `<rect x="101.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="116.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >C</text>` +
    `<path d="M101.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:4">` +
    `<rect x="133.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="148.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >K</text>` +
    `<path d="M133.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="166.0" y="5" width="29.6" height="31"/><g class="m-tl" style="--i:6">` +
    `<rect x="198.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="213.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >M</text>` +
    `<path d="M198.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:7">` +
    `<rect x="230.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="245.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M230.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:8">` +
    `<rect x="262.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="277.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >T</text>` +
    `<path d="M262.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:9">` +
    `<rect x="294.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="309.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >C</text>` +
    `<path d="M294.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:10">` +
    `<rect x="327.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="341.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >H</text>` +
    `<path d="M327.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="359.2" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="391.4" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="423.6" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="455.8" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="488.0" y="5" width="29.6" height="31"/></svg></button>` +
    `<button class="mi" data-career="team" aria-label="Team career" style="left:28px;top:185px;width:522px;height:41px">` +
    `<svg aria-hidden="true" width="522" height="41" viewBox="0 0 522 41">` +
    `<rect class="m-f m-row" x="0" y="2" width="522" height="37" stroke="#111" stroke-width="3"/><g class="m-tl" style="--i:0">` +
    `<rect x="5.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="19.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >T</text>` +
    `<path d="M5.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:1">` +
    `<rect x="37.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="52.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M37.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:2">` +
    `<rect x="69.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="84.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M69.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:3">` +
    `<rect x="101.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="116.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >M</text>` +
    `<path d="M101.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="133.8" y="5" width="29.6" height="31"/><g class="m-tl" style="--i:5">` +
    `<rect x="166.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="180.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >C</text>` +
    `<path d="M166.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:6">` +
    `<rect x="198.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="213.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M198.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:7">` +
    `<rect x="230.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="245.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M230.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:8">` +
    `<rect x="262.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="277.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M262.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:9">` +
    `<rect x="294.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="309.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M294.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:10">` +
    `<rect x="327.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="341.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M327.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="359.2" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="391.4" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="423.6" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="455.8" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="488.0" y="5" width="29.6" height="31"/></svg></button>` +
    `<button class="mi" data-career="player" aria-label="Player career" style="left:28px;top:226px;width:522px;height:41px">` +
    `<svg aria-hidden="true" width="522" height="41" viewBox="0 0 522 41">` +
    `<rect class="m-f m-row" x="0" y="2" width="522" height="37" stroke="#111" stroke-width="3"/><g class="m-tl" style="--i:0">` +
    `<rect x="5.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="19.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >P</text>` +
    `<path d="M5.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:1">` +
    `<rect x="37.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="52.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >L</text>` +
    `<path d="M37.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:2">` +
    `<rect x="69.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="84.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M69.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:3">` +
    `<rect x="101.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="116.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >Y</text>` +
    `<path d="M101.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:4">` +
    `<rect x="133.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="148.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M133.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:5">` +
    `<rect x="166.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="180.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M166.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="198.2" y="5" width="29.6" height="31"/><g class="m-tl" style="--i:7">` +
    `<rect x="230.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="245.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >C</text>` +
    `<path d="M230.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:8">` +
    `<rect x="262.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="277.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M262.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:9">` +
    `<rect x="294.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="309.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M294.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:10">` +
    `<rect x="327.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="341.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M327.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:11">` +
    `<rect x="359.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="374.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M359.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:12">` +
    `<rect x="391.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="406.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M391.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="423.6" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="455.8" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="488.0" y="5" width="29.6" height="31"/></svg></button>` +
    `<button class="mi" data-origin="1" aria-label="State of origin" style="left:28px;top:267px;width:522px;height:41px">` +
    `<svg aria-hidden="true" width="522" height="41" viewBox="0 0 522 41">` +
    `<rect class="m-f m-row" x="0" y="2" width="522" height="37" stroke="#111" stroke-width="3"/><g class="m-tl" style="--i:0">` +
    `<rect x="5.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="19.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >S</text>` +
    `<path d="M5.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:1">` +
    `<rect x="37.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="52.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >T</text>` +
    `<path d="M37.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:2">` +
    `<rect x="69.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="84.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >A</text>` +
    `<path d="M69.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:3">` +
    `<rect x="101.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="116.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >T</text>` +
    `<path d="M101.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:4">` +
    `<rect x="133.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="148.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >E</text>` +
    `<path d="M133.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="166.0" y="5" width="29.6" height="31"/><g class="m-tl" style="--i:6">` +
    `<rect x="198.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="213.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >O</text>` +
    `<path d="M198.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:7">` +
    `<rect x="230.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="245.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >F</text>` +
    `<path d="M230.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="262.6" y="5" width="29.6" height="31"/><g class="m-tl" style="--i:9">` +
    `<rect x="294.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="309.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >O</text>` +
    `<path d="M294.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:10">` +
    `<rect x="327.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="341.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >R</text>` +
    `<path d="M327.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:11">` +
    `<rect x="359.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="374.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >I</text>` +
    `<path d="M359.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:12">` +
    `<rect x="391.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="406.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >G</text>` +
    `<path d="M391.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:13">` +
    `<rect x="423.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="438.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >I</text>` +
    `<path d="M423.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:14">` +
    `<rect x="455.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="470.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >N</text>` +
    `<path d="M455.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="488.0" y="5" width="29.6" height="31"/></svg></button>` +
    `<button class="mi" data-go="opts" aria-label="Options" style="left:28px;top:308px;width:522px;height:41px">` +
    `<svg aria-hidden="true" width="522" height="41" viewBox="0 0 522 41">` +
    `<rect class="m-f m-row" x="0" y="2" width="522" height="37" stroke="#111" stroke-width="3"/><g class="m-tl" style="--i:0">` +
    `<rect x="5.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="19.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >O</text>` +
    `<path d="M5.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:1">` +
    `<rect x="37.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="52.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >P</text>` +
    `<path d="M37.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:2">` +
    `<rect x="69.4" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="84.2" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >T</text>` +
    `<path d="M69.4 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:3">` +
    `<rect x="101.6" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="116.4" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >I</text>` +
    `<path d="M101.6 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:4">` +
    `<rect x="133.8" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="148.6" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >O</text>` +
    `<path d="M133.8 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:5">` +
    `<rect x="166.0" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="180.8" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >N</text>` +
    `<path d="M166.0 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g><g class="m-tl" style="--i:6">` +
    `<rect x="198.2" y="5" width="29.6" height="31" fill="#111"/>` +
    `<text x="213.0" y="31" font-size="29" font-family="'Saira Extra Condensed','Arial Narrow',Impact,` +
    `sans-serif" font-weight="800" class="m-f m-let" text-anchor="middle" >S</text>` +
    `<path d="M198.2 20.500h29.6" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/></g>` +
    `<rect class="m-f m-gap" x="230.4" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="262.6" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="294.8" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="327.0" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="359.2" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="391.4" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="423.6" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="455.8" y="5" width="29.6" height="31"/>` +
    `<rect class="m-f m-gap" x="488.0" y="5" width="29.6" height="31"/></svg></button></nav>` +
    `<svg class="mfr" aria-hidden="true" width="844" height="390" viewBox="0 0 844 390"><g transform="translate(470 40) scale(.9)">` +
    `<g class="bob">
<g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<path d="M236 110 C226 34 366 28 364 110 L378 206 C382 236 360 242 350 224 L248 224 C236 244 214 234 220 206 Z" fill="#6B3A1C"></path>
<path d="M166 396 C164 322 172 276 220 250 L268 232 L330 232 L380 250 C432 274 446 322 450 396 Z" fill="#14305E"></path>
<path d="M212 254 L252 238 L432 396 L352 396 Z" fill="#D8352A" stroke-width="5"></path>
<path d="M266 190 L266 236 Q300 268 332 236 L332 190 Z" fill="#D98F5F"></path>
<ellipse cx="248" cy="144" rx="13" ry="18" fill="#E9A878"></ellipse>
<ellipse cx="352" cy="144" rx="13" ry="18" fill="#E9A878"></ellipse>
<path d="M250 112 C248 62 350 60 350 112 L348 166 C344 202 320 218 300 218 C278 218 256 202 252 166 Z" fill="#F0B283"></path>
<path d="M246 122 C236 62 280 40 306 44 C352 48 366 88 354 124 C346 104 322 98 298 102 C278 106 262 100 256 126 Z" fill="#8A4B24"></path>
<path d="M249 118 C280 108 322 108 351 118 L351 134 C322 124 280 124 249 134 Z" fill="#fff" stroke-width="5"></path>
</g>
<path d="M270 60 Q300 50 330 66" fill="none" stroke="#B66B38" stroke-width="6" stroke-linecap="round"></path>
<g stroke="#111" stroke-linecap="round" stroke-linejoin="round">
<g class="eye"><ellipse cx="279" cy="153" rx="12" ry="10" fill="#fff" stroke-width="4"></ellipse>
<ellipse cx="322" cy="153" rx="12" ry="10" fill="#fff" stroke-width="4"></ellipse>
<circle cx="276" cy="154" r="4" fill="#111" stroke="none"></circle>
<circle cx="318" cy="154" r="4" fill="#111" stroke="none"></circle></g>
<path d="M263 140 L292 148 M338 140 L310 148" fill="none" stroke-width="8"></path>
<path d="M300 158 L293 174 L305 176" fill="none" stroke-width="4"></path>
<path d="M276 186 Q300 180 326 186 L320 202 Q300 208 282 202 Z" fill="#fff" stroke-width="4.5"></path>
<path d="M291 184 L292 204 M303 183 L303 205 M314 184 L312 204 M279 194 L323 194" fill="none" stroke-width="2.5"></path>
</g>
<g class="fend"><g fill="none" stroke-linecap="round">
<path d="M196 300 L116 244" stroke="#111" stroke-width="72"></path>
<path d="M196 300 L116 244" stroke="#F0B283" stroke-width="60"></path>
<path d="M214 310 L184 290" stroke="#111" stroke-width="92"></path>
<path d="M214 310 L184 290" stroke="#F0B283" stroke-width="80"></path><path d="M236 276 Q206 300 222 372" stroke="#111" stroke-width="6"></path>
<path d="M88 190 L46 116 M94 184 L82 92 M106 184 L122 96 M116 192 L156 124 M110 214 L170 196" stroke="#111" stroke-width="40"></path>
<circle cx="98" cy="204" r="48" fill="#F0B283" stroke="#111" stroke-width="6"></circle>
<path d="M88 190 L46 116 M94 184 L82 92 M106 184 L122 96 M116 192 L156 124 M110 214 L170 196" stroke="#F0B283" stroke-width="28"></path>
<circle cx="98" cy="204" r="42" fill="#F0B283"></circle>
<path d="M70 196 Q100 176 128 200 M72 216 Q94 200 106 240" stroke="#C77D4C" stroke-width="5"></path>
</g></g>
<g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(-42 398 312)">
<path d="M322 312 Q360 256 398 256 Q436 256 474 312 Q436 368 398 368 Q360 368 322 312 Z" fill="#D8352A"></path>
<path d="M340 300 Q366 272 400 270" fill="none" stroke="#F58A7C" stroke-width="8"></path>
<path d="M370 312 L426 312 M380 302 L380 322 M392 302 L392 322 M404 302 L404 322 M416 302 L416 322" fill="none" stroke="#fff" ` +
    `stroke-width="5"></path>
</g>
<path d="M470 372 L398 368" fill="none" stroke-width="62"></path>
<path d="M470 372 L398 368" fill="none" stroke="#F0B283" stroke-width="50"></path>
<path d="M398 350 L366 338 M394 366 L356 360 M396 382 L362 382" fill="none" stroke-width="26"></path>
<path d="M400 351 L366 338 M400 366 L356 360 M400 382 L362 382" fill="none" stroke="#F0B283" stroke-width="15"></path>
</g>
</g></g></svg></div></section>
<section class="scr" id="teams"><button class="back bx" data-go="menu" aria-label="Back">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl">PICK YOUR TEAMS</h1><button class="bx" id="ly" data-ly="1"></button>
<div class="side" id="home" style="left:28px" aria-label="Your team"></div>` +
    `<div class="side" id="away" style="right:28px" aria-label="Opponent"></div>
<svg role="img" aria-label="versus" width="96" height="96" viewBox="0 0 96 96" style="position:absolute;left:50%;` +
    `margin-left:-48px;top:122px"><path d="M48 3 L58 20 L76 12 L76 32 L93 38 L80 52 L90 70 L70 70 L64 90 L48 78 L32 90 L26 70 L6 70 ` +
    `L16 52 L3 38 L20 32 L20 12 L38 20 Z" fill="#D8352A" stroke="#111" stroke-width="5" stroke-linejoin="round"/>` +
    `<text x="48" y="58" text-anchor="middle" font-family="Bowlby One, Impact, sans-serif" font-size="26" fill="#fff">VS</text></svg>
<p id="rec" style="position:absolute;left:28px;top:320px;width:226px;margin:0;font-size:16px;line-height:1.25"></p>
<button class="cta" id="go" style="position:absolute;left:50%;margin-left:-125px;top:320px;width:250px;height:54px">PLAY</button>
<button class="bx" data-go="lineup" style="position:absolute;right:28px;top:323px;height:48px;padding:0 18px;` +
    `font-size:19px">Edit line-up</button></section>
<section class="scr" id="lineup"><button class="back bx" data-go="teams" aria-label="Back">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl" id="lt"></h1>` +
    `<p id="lh" style="position:absolute;left:28px;top:69px;margin:0;font-size:18px"></p>
<div style="position:absolute;right:28px;top:14px;display:flex;gap:10px">` +
    `<button class="bx" id="lside" style="height:46px;padding:0 16px">Other team</button>` +
    `<button class="bx" id="lreset" style="height:46px;padding:0 16px">Reset</button></div><div class="cols" id="cols"></div>` +
    `</section>
<section class="scr" id="opts"><button class="back bx" data-go="menu" aria-label="Back">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl" id="opt"></h1><nav id="tabs" aria-label="Option groups"></nav>` +
    `<div id="pane"></div></section>
<section class="scr" id="career"><button class="back bx" id="chome" aria-label="Main menu">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl" id="ct"></h1><p id="cs"></p><nav id="ctabs" aria-label="Career"></nav>` +
    `<div id="cp"></div></section>
<section class="scr" id="setup"><button class="back bx" data-go="menu" aria-label="Back">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl" id="st"></h1><div id="sp"></div></section>
<section class="scr" id="match"><div id="cv"></div><div id="hud">
<div id="zone"></div>
<svg id="stk" aria-hidden="true" viewBox="0 0 31 31" shape-rendering="crispEdges">` +
    `<path d="M10 0h11v2h4v2h2v2h2v4h2v11h-2v4h-2v2h-2v2h-4v2H10v-2H6v-2H4v-2H2v-4H0V10h2V6h2V4h2V2h4z" fill="#14121C" opacity=".5"/>` +
    `<g id="knob"><path d="M12 10h7v1h2v2h1v7h-1v2h-2v1h-7v-1h-2v-2H9v-7h1v-2h2z" fill="#14121C"/>` +
    `<path d="M12 11h7v2h2v7h-2v2h-7v-2h-2v-7h2z" fill="#fff"/><path d="M12 20h7v2h-7z" fill="#C9C9D6"/></g></svg>
<div id="tk" class="sk"><span>PRIOR</span><div><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
<div id="board" class="px"><div id="n0"><span></span><b>0</b><em id="x0"></em></div><p><span id="clk">2:00</span>` +
    `<small id="hf">Q1</small></p><div id="n1"><b>0</b><span></span><em id="x1"></em></div></div>
<button id="pz" aria-label="Pause"><i></i><i></i></button>
<div id="who" class="sk"><div><span id="nm"></span><b id="onf">HEAT</b></div><u><i id="sta"></i></u><u><i id="fir"></i></u></div>
<div id="pads" class="px"><button class="pb" id="b1">HAND</button><button class="pb" id="b2">HAND</button>` +
    `<button class="pb" id="b3"><i></i><span>KICK</span></button><button class="pb" id="b4">FEND</button></div>
<button id="fgb" class="px"><svg aria-hidden="true" width="26" height="24" viewBox="0 0 13 12" shape-rendering="crispEdges">` +
    `<path d="M0 5h1v7H0zM4 0h1v12H4zM8 0h1v12H8zM12 5h1v7h-1z" fill="currentColor"/></svg><span></span><small></small><u><i></i></u>` +
    `</button><button id="fgx" class="px pb">CANCEL</button>
<div id="msg" class="px" role="status"></div><div id="ban" class="px"></div><div id="sub" class="px"></div>
<button id="cvt" class="px" aria-label="Kick"><u><i></i><b></b></u><span></span><span id="wind"></span></button></div>
<div class="ov" id="pause"><div class="card"><h2>PAUSED</h2><button class="cta" id="pres">Resume</button>` +
    `<button class="bx" id="prest">Restart match</button><button class="bx" id="pset">Settings</button>` +
    `<button class="bx" id="phelp">How to play</button><button class="bx" id="pquit">Quit match</button></div>` +
    `<div class="card rc" role="alertdialog" aria-labelledby="rt" aria-describedby="rd"><h2 id="rt">RESTART?</h2>` +
    `<p id="rd">Everything in this match so far will be lost.</p><button class="bx" id="rno">No, go back</button>` +
    `<button class="cta" id="ryes">Yes, restart</button></div></div>
<div class="ov" id="help"><div class="card"><h2>HOW TO PLAY</h2><div class="how"><div><h3>With the ball</h3>` +
    `<p>You run by yourself, the stick steers. Tap KICK to find the man in the blue ring,` +
    ` hold it to aim. HAND is a handball: tap for the white arrow, hold for the yellow. FEND just before contact.</p></div><div>` +
    `<h3>Marks</h3><p>Press MARK when the ring is in the green. Hit the gold centre in a pack for a SPECCY. After a mark nobody can ` +
    `touch you. On their kicks, SPOIL is easier.</p></div><div><h3>Goals</h3>` +
    `<p>Goal 6, behind 1. SET SHOT after a mark: tap direction,` +
    ` then power past the white line. SHOT on the run: tap with the arrow between the big posts.</p></div><div><h3>Tackles and ` +
    `ruck</h3><p>Hold TACKLE for a big bump, but it can go high. Caught with PRIOR full is holding the ball,` +
    ` so get rid of it. In the ruck, aim the stick and hit TAP. Keys: WASD, Q, E, I, Space, O.</p></div></div>` +
    `<button class="cta" id="hgo">PLAY</button></div></div></section>
<section class="scr" id="end"><div class="sc"><h1 id="eh"></h1><div class="num" id="en"></div></div><div id="stats"></div>` +
    `<div class="bt" id="eq"><button class="bx" data-go="menu">Menu</button><button class="cta" id="again">REMATCH</button>` +
    `<button class="bx" data-go="teams">Change teams</button></div><div class="bt" id="ec"><button class="cta" ` +
    `id="econt">CONTINUE</button></div></section>
<section class="scr" id="origin"><button class="back bx" data-oa="back" aria-label="Back">` +
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">` +
    `<path d="M21 12 L4 12 M11 4 L3 12 L11 20" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></button><h1 class="ttl" id="ot"></h1><div id="os"></div><div id="ob"></div></section>
<div id="intro"><canvas></canvas><div><small></small><b></b><span></span></div></div>
<div id="toast" role="status"></div>
</div>`
);
