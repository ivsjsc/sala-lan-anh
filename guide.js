// Keep the selected scenario when the visitor switches languages.
let selectedScenario=0
function guide(title,options,extra=''){
 return `<section class="block guide" id="guide">
  <div class="guideText"><span class="kicker">Sala Lan Anh</span><h2>${title}</h2>
   <div class="scenarios">${options.map(([label],i)=>`<button type="button" aria-controls="scenario-${i}" aria-pressed="${selectedScenario===i}">${label}</button>`).join('')}</div>
   <div aria-live="polite">${options.map(([,heading,body],i)=>`<div id="scenario-${i}" ${selectedScenario===i?'':'hidden'}><h3>${heading}</h3><p>${body}</p></div>`).join('')}</div>
   ${extra}
  </div>
  <img loading="lazy" src="${options[selectedScenario][3]}" alt="">
 </section>`
}
function bindGuide(options){
 const buttons=all('.scenarios button')
 buttons.forEach((button,i)=>button.onclick=()=>{
  selectedScenario=i
  buttons.forEach((item,j)=>{
   item.setAttribute('aria-pressed',i===j)
   $('#scenario-'+j).hidden=i!==j
  })
  $('.guide img').src=options[i][3]
 })
}
