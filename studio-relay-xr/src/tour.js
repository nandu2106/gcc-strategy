// The tour clock is intentionally much slower than a broadcast signal.
export const shots=[
 ['Wheel','Studio floor','The wheel spin','The player joins the round. The presenter spins the **physical wheel** as three cameras record.',[0,1.87,5.88],[.06,1.73,-2.17],35,10],
 ['Cameras','Studio floor','Three camera angles','The **wide camera** frames the presenter and the wheel. A tighter angle and a high camera give the director two more views.',[-2.24,2.09,3.63],[-1.32,1.76,1.88],43,11],
 ['SDI','Studio floor','From lens to switcher','Each camera sends its own **uncompressed SDI** signal over coaxial cable. Follow the amber pulses to the production desk.',[-2.64,2.7,4.12],[-3.85,.62,1.63],58,11],
 ['ATEM','Production desk','Selecting the live shot','The **ATEM switcher** sends one camera to the program output. Select a camera to change the shot.',[-5.65,1.72,1.93],[-5.65,1.349,-.12],45,12],
 ['Ultimatte','Production desk','Replacing the backdrop','The selected feed enters **Ultimatte** as the foreground. Compare the green backing on the left with the finished composite on the right.',[-5.65,1.75,1.133],[-5.65,1.67,-.347],36,12],
 ['Encoders','Video rack','Encoding the program','An SDI distribution unit feeds **encoders A and B**. Each sends a compressed IP stream. Try taking encoder A offline.',[-4.13,1.61,.815],[-3.92,1.362,-.053],38,12],
 ['Network','Network rack','Across the studio LAN','The **access switch** receives the encoded packets. Its uplink carries the media VLAN to the core switch and onward to the router.',[-3.11,1.59,.73],[-3.26,1.449,-.042],35,11],
 ['Router','Network rack','Leaving the studio','The **edge router** forwards the encoded stream to the optical patch. Follow the glowing amber fiber across the studio to the carrier handoff.',[-3.385,1.23,.633],[-3.224,1.081,-.039],34,10],
 ['Fiber','Carrier handoff','AWS Direct Connect','Follow the amber fiber from the router to the **Direct Connect location**. A transit virtual interface carries the private traffic. BGP exchanges routes.',[6.91,1.836,5.85],[6.53,1.624,8.54],48,12],
 ['Gateways','AWS network','Direct Connect to Transit Gateway','The **Direct Connect gateway** passes the stream to **AWS Transit Gateway**. Its route table points to the media VPC.',[4.03,1.78,5.76],[3.86,1.627,8.59],47,12],
 ['VPC','AWS network','Into the media VPC','A **VPC attachment** brings the stream into the media network. Two receivers accept the separate video feeds from studio encoders A and B.',[1.26,1.721,5.91],[1.14,1.65,8.54],48,11],
 ['Origin','Media processing','Preparing the live stream','The cloud transcodes the feed into three resolutions. The **origin** serves an HLS playlist and short video segments for adaptive playback.',[-1.33,1.719,5.96],[-1.47,1.675,8.51],47,11],
 ['CDN','Edge delivery','CloudFront edge delivery','The player requests the stream over **HTTPS**. A CloudFront edge serves cached segments and fetches missing ones from the origin.',[-3.94,1.82,5.85],[-4.07,1.612,8.57],47,11],
 ['Player','Player experience','The same spin on screen','The **player app** buffers, decodes and displays the live feed. Watch the result appear as the wheel stops. Replay the round to see it again.',[-5.43,1.649,6.235],[-6.59,1.244,8.165],42,18]
].map(([short,location,title,body,eye,target,fov,seconds],i)=>({short,location,title,body,eye,target,fov,seconds,i,plain:body.replaceAll('**','')}));
export const starts=[0];for(let s of shots)starts.push(starts.at(-1)+s.seconds);
export const duration=starts.at(-1);
// Each of these positions is a standing spot on the same physical floor. Pitch stays under headset control.
export const stations=[[0,4.52],[-2.19,3.52],[-2.97,4],[-5.65,1.67],[-5.65,1.14],[-3.86,.84],[-3.26,.79],[-3.23,.84],[6.53,6.37],[3.86,6.36],[1.14,6.4],[-1.47,6.4],[-4.07,6.4],[-5.47,6.678]];
export const icons={
 logo:'<g stroke-width="2.5" stroke-linecap="round"><path d="M12 2.2 20.6 7v10L12 21.8 3.4 17V7z"/><path d="m3.4 7 8.6 5 8.6-5M12 12v9.8M8 4.5l8.6 5v5.1"/></g>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.7A1.6 1.6 0 0 1 8.45 3.3L21 10.62a1.6 1.6 0 0 1 0 2.76L8.45 20.7A1.6 1.6 0 0 1 6 19.3Z"/>',
 pause:'<path d="M7.5 5v14M16.5 5v14" stroke-width="4.5"/>',
 back:'<path fill="currentColor" d="M18 5 8 12l10 7z"/><path d="M5 5v14" stroke-width="2.5"/>',
 next:'<path fill="currentColor" d="m6 5 10 7-10 7z"/><path d="M19 5v14" stroke-width="2.5"/>',
 loop:'<path d="M3.8 10a8.2 8.2 0 1 1 1.8 7M3 4v6h6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1.35.7-1.5 1.18-1.5 2.4M12 17h.01"/>',
 vr:'<path d="M3 6.5Q4 5 6 5h12q2.5 0 3 2l1 8q0 3.5-3 3.5h-2q-1.4 0-2.4-1.5l-1.2-1.8a1.7 1.7 0 0 0-2.8 0L9.4 17q-.9 1.5-2.4 1.5H5q-3 0-3-3.5z"/><path d="M7 10h.1m9.8 0h.1" stroke-width="3"/>',
 tour:'<circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="6" r="2.5"/><path d="M8 18h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
 move:'<circle cx="12" cy="12" r="9.4"/><path d="m16.6 7.4-2.5 6.7-6.7 2.5 2.5-6.7z"/>',
 mute:'<path d="M11 4 5.8 9H2.5v6h3.3l5.2 5zM16 9l6 6m-6 0 6-6"/>',
 sound:'<path d="M11 4 5.8 9H2.5v6h3.3l5.2 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 fit:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 crop:'<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 signal:'<path d="M2 12h4l3-8 5 16 3-8h5"/>',
 studio:'<rect x="2.5" y="6.5" width="13" height="11" rx="2"/><path d="m15.5 10 6-3v10l-6-3z"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.1M3 12h.1M3 18h.1"/>',
 setting:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>'
};
export const icon=(k,n=20)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
