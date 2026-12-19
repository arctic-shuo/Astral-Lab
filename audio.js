'use strict'
const song=$('song'),music=$('player'),playlist=$('soundtrack'),personal=song.dataset.private==='1'
const tracks={auto:'跟随场景',...(personal?{'we-never':'We Never'}:{}),afterglow:'余晖 · Afterglow',divine:'上帝 · Divine',freedom:'自由 · Freedom',fate:'命运 · Fate'}
let trackURL='',modeMusic='auto',currentSong='',sceneSong='',fadeID=0,armed=readSetting('sound','yes')!=='no'
const bookmarks=new Map()
for(let [k,v] of Object.entries(tracks))playlist.add(new Option(v,k))
function volumeLevel(){return Number($('vol').value)/100}
function resumeScore(){
 if(!armed||!song.paused||!currentSong||song.error)return
 song.play().catch(e=>{
   if(e.name==='NotAllowedError')$('sound').dataset.waiting='true'
   else if(e.name!=='AbortError')note('音频无法播放，请选择浏览器支持的本地音乐。')
 })
}
function toggleSong(){
 armed=song.paused
 if(!armed&&transitionKey){
  cancelAnimationFrame(transitionFrame);transitionKey='';song.pause();song.volume=volumeLevel()
  playScene(true)
 }
 remember('sound',armed?'yes':'no')
 if(armed)resumeScore();else song.pause()
 soundState()
}
function soundState(){
 $('sound').dataset.waiting=String(armed&&song.paused)
 put('pp',song.paused?'播放':'暂停');$('sound').setAttribute('aria-pressed',!song.paused)
 $('sound').title=T(song.paused?'播放':'暂停')+' · '+T(tracks[currentSong]||'')+'   M'
}
let transitionKey='',transitionFrame=0
function playScene(ready=false){
 const k=modeMusic==='auto'?sceneSong:modeMusic
 if(transitionKey&&k===transitionKey&&!ready)return
 if(transitionKey){cancelAnimationFrame(transitionFrame);transitionKey=''}
 if(!k||k===currentSong){song.volume=volumeLevel();resumeScore();return}
 if(!ready&&modeMusic==='auto'&&armed&&!song.paused&&song.volume>0&&!document.hidden){
  cancelAnimationFrame(fadeID)
  transitionKey=k
  const start=performance.now(),from=song.volume
  function lower(now){
   if(transitionKey!==k)return
   const f=Math.min(1,Math.max(0,(now-start)/460))
   song.volume=Math.min(volumeLevel(),from)*(1-f*f)
   if(f<1)transitionFrame=requestAnimationFrame(lower)
   else playScene(true)
  }
  transitionFrame=requestAnimationFrame(lower)
  return
 }
 const fade=!song.paused&&armed
 cancelAnimationFrame(fadeID)
 if(currentSong&&isFinite(song.duration))bookmarks.set(currentSong,song.currentTime)
 song.pause();currentSong=k
 song.src=k==='file'?trackURL:asset('media/'+k+'.mp3')
 $('songName').setAttribute('translate',k==='file'?'no':'yes')
 put('songName',tracks[k]);put('time','–:––');setRange('progress',0)
 song.onloadedmetadata=()=>{let pos=bookmarks.get(k);if(pos&&pos<song.duration)song.currentTime=pos}
 if(fade){
  const begin=performance.now()
  function up(){let t=Math.min(1,(performance.now()-begin)/1150);song.volume=volumeLevel()*(.04+.96*t);if(t<1)fadeID=requestAnimationFrame(up)}
  up()
 }else song.volume=volumeLevel()
 soundState();resumeScore()
}
function scoreFor(r,id){
 // Keep the current score alive in every non-thematic lab.
 const k=r==='solar'||r==='orbitlab'?({0:'divine',3:'freedom',6:'fate',8:'freedom'})[id]:
  r==='gravity'||r==='star'?'fate':r==='view'?({pillars:'divine',crab:'fate',deep:'divine',cart:'freedom',horse:'freedom'})[id]:
  r==='atlas'?({nebula:'divine',cosmos:'divine',local:'freedom',galaxy:'fate',orbits:'freedom'})[id]:null
 sceneSong=k||(r==='gallery'||r==='home'||!sceneSong?(personal?'we-never':'afterglow'):sceneSong)
 playScene()
}
song.onplay=song.onpause=soundState
window.addEventListener('languagechange',soundState)
click('pp',toggleSong);click('sound',toggleSong);click('musicMenu',()=>music.hidden=!music.hidden)
click('hideMusic',()=>music.hidden=true)
for(let ev of ['pointerdown','click','keydown','touchend'])document.addEventListener(ev,e=>{
 if(e.target.closest?.('#sound,#pp,#soundtrack,#customSong,#original')||e.key?.toLowerCase()==='m')return
 if(ev==='pointerdown'&&!e.target.closest('#player,.music'))music.hidden=true
 if(armed&&song.paused)resumeScore()
},{capture:true,passive:true})
for(let k of ['progress','vol'])for(let attr of ['min','max','step'])$('num_'+k)[attr]=$(k)[attr]||'1'
setRange('vol',readSetting('volume',36));setRange('progress',0)
$('vol').oninput=e=>{setRange('vol',e.target.value);song.volume=volumeLevel();remember('volume',e.target.value)}
function timeCode(v){return Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')}
song.ontimeupdate=()=>{if(song.duration){setRange('progress',100*song.currentTime/song.duration);put('time',timeCode(song.currentTime)+' / '+timeCode(Math.round(song.duration)))}}
$('progress').oninput=e=>{if(song.duration){song.currentTime=song.duration*e.target.value/100;setRange('progress',e.target.value)}}
function chooseMusic(k){modeMusic=k;playlist.value=k;armed=true;remember('sound','yes');playScene()}
playlist.onchange=()=>chooseMusic(playlist.value)
click('customSong',()=>$('pick').click());$('pick').onchange=e=>{
 const f=e.target.files[0];if(!f)return
 if(trackURL)URL.revokeObjectURL(trackURL)
 trackURL=URL.createObjectURL(f);tracks.file=f.name;bookmarks.delete('file')
 if(currentSong==='file')currentSong=''
 if(!playlist.querySelector('[value="file"]'))playlist.add(new Option('本地音乐','file'))
 chooseMusic('file');e.target.value=''
}
click('original',()=>chooseMusic('auto'))

