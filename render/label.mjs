// label art, redrawn at high resolution from the photo of the real bottle
import {createRequire} from 'module';const sharp=createRequire('/Users/vansh/Studio V/4/')('sharp');import {launch} from '../pw.mjs';import {readFileSync,writeFileSync} from 'fs'
const W=4096,H=3072; // wraps 360 deg; front is centred at x=W*.5, back at x=0/W
const logo=readFileSync('../sm/img/logo.png').toString('base64');
const og=await sharp('../sm/img/og.png').trim().resize(1990).png().toBuffer();
const sea=await sharp('../sm/img/IMG-20260207-WA0021.jpg').extract({left:463,top:1140,width:255,height:158}).toBuffer();
const own=(await import('fs')).existsSync('out/strip/0.png');const strip=own?await sharp('out/strip/0.png').resize(2048,836,{fit:'cover',position:'bottom'}).modulate({brightness:1.15}).toBuffer():await sharp(sea).resize(1350,836,{kernel:'lanczos3'}).toBuffer();const flop=await sharp(strip).flop().toBuffer();
const F=n=>`url(data:font/woff2;base64,${readFileSync('../sm/img/inter.woff2').toString('base64')})`;
const back=(x,h)=>`<div style="position:absolute;left:${x}px;top:560px;width:1060px;font:500 38px/1.42 Montserrat,Avenir Next,sans-serif;color:#222">${h}</div>`;
const A=`<b>DESCRIPTION:</b><br>A true Himalayan sea salt hair spray designed to add effortless texture, lift, and natural volume - without turning your hair stiff, greasy, or waxy. Spraymax enhances hair's natural movement, giving you a matte, lightweight finish that looks styled but feels untouched.<br><br><b>INGREDIENT:</b><br>Aqua (Distilled Water), Aloe Barbadensis Leaf Juice, Sodium Chloride, Magnesium Sulfate, Glycerin, Pullulan, Hydrolyzed Rice Protein, Coco-Glucoside, Xanthan Gum, Benzyl Alcohol (and) Salicylic Acid (and) Glycerin (and) Sorbic Acid, Parfum (Gooseberry/Amla), Citric Acid.<br><br><b>DIRECTIONS FOR USE:</b><br>• Shake well before use.<br>• Spray evenly onto dry or slightly wet hair.<br>• Style with fingers for texture and volume.<br>• Wait for 10 minutes, and feel the volume and texture for yourself.`;
const html=`<body style="margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:transparent">
<div style="position:absolute;left:0;top:${H-836}px;display:flex"><img src="data:image/png;base64,${flop.toString('base64')}"><img src="data:image/png;base64,${strip.toString('base64')}" style="margin-left:0">${own?'':`<img src="data:image/png;base64,${flop.toString('base64')}">`}</div>
<img src="data:image/png;base64,${og.toString('base64')}" style="position:absolute;left:${W/2-995}px;top:848px;width:1990px;transform:rotate(90deg)">
<div style="position:absolute;left:${W/2-800}px;width:1600px;top:${H-836-112}px;text-align:center;font:600 66px 'Avenir Next Rounded','SF Pro Rounded',ui-rounded,sans-serif;color:#16161d">Instant Hair Volume &amp; Texture</div>
<div style="position:absolute;left:${W/2-800}px;width:1600px;top:${H-400}px;text-align:center;font:700 74px 'Avenir Next',sans-serif;color:#dfe7ee">FOR ALL HAIR TYPES<div style="font-weight:500;font-size:60px;margin-top:22px;opacity:.85">100ml/3.38fl.oz.</div></div>
${back(-500,A)}${back(W-500,A)}</body>`;
const b=await launch();const p=await(await b.newContext({viewport:{width:W,height:H}})).newPage();await p.setContent(html);await p.waitForTimeout(500);await p.screenshot({path:'label.png',omitBackground:true});await b.close();
await sharp('label.png').flatten({background:'#ddd'}).resize(1024).jpeg().toFile('label.jpg')
