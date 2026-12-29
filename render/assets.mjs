import {createRequire} from 'module';import {existsSync,mkdirSync,copyFileSync} from 'fs';import {execFileSync} from 'child_process'
const P='/Users/vansh/Studio V/4/public';const sharp=createRequire('/Users/vansh/Studio V/4/')('sharp');const only=process.argv[2]?.split(',');const want=k=>!only||only.includes(k)
const FF='../video/node_modules/ffmpeg-static/ffmpeg';mkdirSync(P+'/hair/s',{recursive:true})
if(want('img')){
 for(const [s,d] of [['post','l'],['postp','p']]){await sharp(`out/${s}/109.png`).webp({quality:84}).toFile(`${P}/film/hero-${d}.webp`)}
 for(const [s,d] of [['fg','l'],['fgp','p']]){const a=await sharp(`out/${s}/109.png`).extractChannel(3).negate().toColourspace('b-w').raw().toBuffer({resolveWithObject:true});const {width:w,height:h}=a.info
  await sharp({create:{width:w,height:h,channels:3,background:'#000'}}).joinChannel(a.data,{raw:{width:w,height:h,channels:1}}).webp({quality:60,alphaQuality:90}).toFile(`${P}/film/sky-${d}.webp`)}
 const og=await sharp('../sm/img/og.png').trim().resize(1200,232,{fit:'fill'}).ensureAlpha().toBuffer();const al=await sharp(og).extractChannel(3).raw().toBuffer();
 for(const [n,c] of [['logo','#000'],['logo-white','#fff']]) await sharp({create:{width:1200,height:232,channels:3,background:c}}).joinChannel(al,{raw:{width:1200,height:232,channels:1}}).webp({quality:90}).toFile(`${P}/img/${n}.webp`)
 for(const n of ['up','down']) await sharp(`out/nocap/${n}.png`).webp({quality:86}).toFile(`${P}/img/spray-${n}.webp`)
 await sharp('out/spin/000.png').trim().webp({quality:88}).toFile(`${P}/img/bottle.webp`)
 await sharp('../sm/img/lab-1000084605.jpg').webp({quality:80}).toFile(`${P}/img/lab-1.webp`);await sharp('../sm/img/lab-1000084604.jpg').webp({quality:80}).toFile(`${P}/img/lab-2.webp`)
 for(let i=1;i<7;i++){copyFileSync(`../sm/vid/reel${i}.mp4`,`${P}/reels/${i}.mp4`);await sharp(`../sm/img/reel${i}.jpg`).resize(540).webp({quality:76}).toFile(`${P}/reels/${i}.webp`)}
 await sharp('../sm/img/icon.png').resize(192).png().toFile('/Users/vansh/Studio V/4/app/icon.png')
}
const pad=i=>String(i).padStart(3,'0')
if(want('seq')){await Promise.all(Array.from({length:37},(_,i)=>Promise.all([sharp(`out/hair/${pad(i)}.png`).webp({quality:78,alphaQuality:80}).toFile(`${P}/hair/${i}.webp`),sharp(`out/hair/${pad(i)}.png`).resize(640).webp({quality:74,alphaQuality:76}).toFile(`${P}/hair/s/${i}.webp`)])));await Promise.all(Array.from({length:48},(_,i)=>sharp(`out/spin/${pad(i)}.png`).webp({quality:80}).toFile(`${P}/spin/${i}.webp`)))}
for(const [k,s,o,n] of [['fl','film','film-l',0],['fp','filmp','film-p',0],['ll','loop','loop-l',110],['lp','loopp','loop-p',110]]) if(want(k)) execFileSync(FF,['-y','-loglevel','error','-framerate','24','-start_number',String(n),'-i',`out/${s}/%03d.png`,'-vf','hqdn3d=1.5:1.2:3:3','-c:v','libx264','-preset','slower','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart','-an',`${P}/film/${o}.mp4`])
