(() => {
  "use strict";
  const form=document.getElementById("quiz"),container=document.getElementById("questions"),result=document.getElementById("quizResult");
  if(!form)return;
  const questions=[
    {q:"What input does OpsPilot AI process?",a:["Spreadsheet files","Video recordings","Email inboxes"],correct:0,why:"The case study describes CSV, XLS and XLSX inputs."},
    {q:"What does column mapping help identify?",a:["Page colors","Location, revenue and expense fields","Browser tabs"],correct:1,why:"Mapping connects spreadsheet columns to reporting fields."},
    {q:"How are the report totals organized?",a:["By font size","By file name","By location"],correct:2,why:"The workflow aggregates data by location."},
    {q:"Which format is used for the exported report?",a:["CSV","MP3","PNG"],correct:0,why:"The final report can be exported as CSV."}
  ];
  const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
  const progress=document.getElementById("quizProgress"),count=document.getElementById("quizCount"),retry=document.getElementById("retryMissed");
  let active=questions.map((_,i)=>i),missed=[];
  const shuffle=document.getElementById("shuffleAnswers");
  function order(length){const ids=Array.from({length},(_,i)=>i);if(shuffle.checked){for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}}return ids;}
  function update(){const answered=active.filter(i=>form.querySelector('input[name="q'+i+'"]:checked')).length;progress.max=active.length;progress.value=answered;count.textContent=answered+" of "+active.length+" answered";}
  function render(){
    container.replaceChildren();result.hidden=true;result.replaceChildren();retry.hidden=true;
    active.forEach((i,number)=>{const q=questions[i],field=make("fieldset");field.append(make("legend",(number+1)+". "+q.q));order(q.a.length).forEach(j=>{const answer=q.a[j];const label=make("label"),input=make("input");input.type="radio";input.name="q"+i;input.value=String(j);input.required=true;label.append(input," "+answer);field.append(label);});container.append(field);});update();
  }
  form.addEventListener("change",()=>{update();result.hidden=true;retry.hidden=true;});
  shuffle.addEventListener("change",()=>{form.reset();});
  form.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(form);missed=[];const list=make("ol");active.forEach(i=>{const q=questions[i],correct=Number(data.get("q"+i))===q.correct;if(!correct)missed.push(i);list.append(make("li",(correct?"Correct. ":"Review: ")+q.why));});const download=make("button","Download results");download.type="button";
    const report=["OpsPilot AI quiz: "+(active.length-missed.length)+" / "+active.length,...active.map(i=>{const q=questions[i];return q.q+"\nYour answer: "+q.a[Number(data.get("q"+i))]+"\n"+q.why;})].join("\n\n");
    download.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([report],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="opspilot-quiz-results.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
    result.replaceChildren(make("h2","Score: "+(active.length-missed.length)+" / "+active.length),list,download);result.hidden=false;retry.hidden=!missed.length;result.scrollIntoView({block:"nearest"});});
  retry.addEventListener("click",()=>{active=[...missed];render();container.querySelector("input")?.focus();});
  form.addEventListener("reset",event=>{event.preventDefault();active=questions.map((_,i)=>i);missed=[];render();});
  render();
})();