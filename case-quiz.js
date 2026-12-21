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
  questions.forEach((q,i)=>{const field=make("fieldset");field.append(make("legend",(i+1)+". "+q.q));q.a.forEach((answer,j)=>{const label=make("label"),input=make("input");input.type="radio";input.name="q"+i;input.value=String(j);input.required=true;label.append(input," "+answer);field.append(label);});container.append(field);});
  form.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(form);let score=0;const list=make("ol");questions.forEach((q,i)=>{const correct=Number(data.get("q"+i))===q.correct;if(correct)score++;list.append(make("li",(correct?"Correct. ":"Review: ")+q.why));});result.replaceChildren(make("h2","Score: "+score+" / "+questions.length),list);result.hidden=false;result.scrollIntoView({block:"nearest"});});
  form.addEventListener("reset",()=>{result.hidden=true;result.replaceChildren();});
})();