let progress=0,desired=0,drive=0,tapJob=0,previousText='';
function showTour(){
 const a=$('reveal'),slider=$('scrub'),label=$('partTitle');
 const play=drive!==0;
 const caption=play?'Pauziraj':progress>.999?(index===7?'Zatvori':'Sastavi'):progress>.001?'Nastavi':tours[index][0];
 if(caption!==previousText){a.querySelector('span').textContent=caption;previousText=caption}
 a.setAttribute('aria-label',caption+' · '+prod.name);
 a.dataset.state=play?'pause':progress>.999?'close':'play';
 $('transport').hidden=!(play||progress>0||desired>0);
 label.textContent=tours[index][progress<.32?1:progress<.68?2:3];
 slider.value=Math.round(progress*1000);
 slider.setAttribute('aria-valuetext',label.textContent+' '+Math.round(progress*100)+'%');
}
function clearTour(){
 if(tapJob){clearTimeout(tapJob);tapJob=0}
 progress=desired=drive=0;showTour()
}
function prepareTour(){
 if(index===7)for(const i of parts){wants[i]=false;$(i).setAttribute("aria-pressed","false")}
 autoplay(false);spinning=velocity=0;closeDetail();setMarks(false);goal=1;
}
function playTour(dir){
 prepareTour();
 if(reduce.matches){progress=desired=dir>0?1:0;drive=0}
 else{drive=dir;desired=progress}
 showTour();schedule()
}
function switchTour(){
 if(drive){drive=0;desired=progress;showTour();schedule();return}
 playTour(progress>=.999?-1:1)
}
function seekTour(value,direct=false){
 prepareTour();drive=0;desired=sat(value,0,1);
 if(direct||reduce.matches)progress=desired;
 showTour();schedule()
}
function advanceTour(dt,modal){
 if(modal)return false;
 if(drive){
  const env=.55+.9*Math.sin(PI*sat(progress,.04,.96));
  desired=progress=sat(progress+dt*drive*env/(drive>0?5.4:3.6),0,1);
  if(progress===0||progress===1)drive=0
 }else if(desired!==progress){
  progress+=sat(desired-progress,-dt*.92,dt*.92);
  if(Math.abs(desired-progress)<.00001)progress=desired
 }else return false;
 showTour();return drive!==0||desired!==progress
}
function wireTour(){
$('reveal').onclick=switchTour;
$('rejoin').onclick=()=>playTour(-1);
$('scrub').oninput=e=>seekTour(Number(e.target.value)/1000,true);
}
