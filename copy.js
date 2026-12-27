/* Copies the email address. If the browser refuses, the address is selected, ready to be copied by hand. */
(function(){
  var b=document.querySelector('.copy');if(!b)return;
  var mail=document.querySelector('.addr .mail'),say=document.querySelector('.addr [role=status]'),t=0;
  function select(){var r=document.createRange(),s=getSelection();r.selectNodeContents(mail);s.removeAllRanges();s.addRange(r)}
  function done(yes){if(!yes)select();b.dataset.now=yes?'yes':'no';say.textContent='';setTimeout(function(){say.textContent=say.dataset[yes?'yes':'no']},60);clearTimeout(t);t=setTimeout(function(){delete b.dataset.now;say.textContent=''},4000)}
  function old(){select();var y=false;try{y=document.execCommand('copy')}catch(e){}if(y)getSelection().removeAllRanges();done(y)}
  b.addEventListener('click',function(){navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(mail.textContent).then(function(){done(true)},old):old()});
})();
