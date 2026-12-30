/* Copies the email address or short brief, and guides every #write CTA smoothly to the contact area without a dead-end mailto. */
(function(){
  var end=document.getElementById('write'),addr=end&&end.querySelector('.addr');
  if(!end||!addr)return;
  var mail=addr.querySelector('.mail'),say=addr.querySelector('[role=status]'),details=addr.querySelector('.brief'),briefEl=addr.querySelector('.brief-text');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)'),timers={addr:0,brief:0},arriveTimer=0,waitTimer=0;

  function select(el){var r=document.createRange(),s=getSelection();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r)}
  function announce(msg){if(!say)return;say.textContent='';setTimeout(function(){say.textContent=msg},60)}
  function done(b,kind,yes){
    b.dataset.now=yes?'yes':'no';
    announce(say.dataset[kind+(yes?'Yes':'No')]||'');
    clearTimeout(timers[kind]);
    timers[kind]=setTimeout(function(){delete b.dataset.now;if(say)say.textContent=''},4000);
  }
  function fallbackCopy(b,kind){
    if(kind==='brief'&&details&&briefEl){
      var wasOpen=details.open;
      details.open=true;
      select(briefEl);
      var ok=false;try{ok=document.execCommand('copy')}catch(e){}
      if(ok){getSelection().removeAllRanges();if(!wasOpen)details.open=false}
      done(b,kind,ok);
      return;
    }
    select(mail);
    var y=false;try{y=document.execCommand('copy')}catch(e){}
    if(y)getSelection().removeAllRanges();
    done(b,kind,y);
  }
  function copy(b){
    var kind=b.dataset.copy||'addr';
    var text=kind==='brief'?(briefEl?briefEl.textContent:''):mail.textContent;
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){done(b,kind,true)},function(){fallbackCopy(b,kind)});
    }else{fallbackCopy(b,kind)}
  }
  [].slice.call(addr.querySelectorAll('.copy')).forEach(function(b){
    b.addEventListener('click',function(){copy(b)});
  });

  function highlight(){
    delete addr.dataset.arrived;
    void addr.offsetWidth;
    addr.dataset.arrived='1';
    clearTimeout(arriveTimer);
    arriveTimer=setTimeout(function(){delete addr.dataset.arrived},1600);
  }
  function arrive(focusEl){
    if(focusEl&&mail)mail.focus({preventScroll:true});
    var top=Math.abs(end.getBoundingClientRect().top);
    if(reduce.matches||top<innerHeight*.6){highlight();return}
    clearInterval(waitTimer);
    var tries=0;
    waitTimer=setInterval(function(){
      tries++;
      if(Math.abs(end.getBoundingClientRect().top)<innerHeight*.5||tries>18){
        clearInterval(waitTimer);
        highlight();
      }
    },70);
  }
  [].slice.call(document.querySelectorAll('a[href="#write"]')).forEach(function(a){
    a.addEventListener('click',function(e){
      if(!a.closest('[data-nav]')){
        e.preventDefault();
        end.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
        history.replaceState(null,'','#write');
      }
      arrive(true);
    });
  });
  if(location.hash==='#write')setTimeout(function(){arrive(false)},250);

  if(details){
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&details.open){
        details.open=false;
        var sum=details.querySelector('summary');if(sum)sum.focus();
      }
    });
    document.addEventListener('click',function(e){
      if(details.open&&!details.contains(e.target)&&!e.target.closest('[data-copy="brief"]'))details.open=false;
    });
  }
})();
