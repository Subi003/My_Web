(() => {
  "use strict";
  const form=document.getElementById("contactForm");
  if(!form)return;
  const fields={name:document.getElementById("contactName"),email:document.getElementById("contactEmail"),message:document.getElementById("contactMessage")};
  const errors={name:document.getElementById("nameError"),email:document.getElementById("emailError"),message:document.getElementById("messageError")};
  const status=document.getElementById("formStatus"),count=document.getElementById("messageCount");
  const setError=(key,text)=>{errors[key].textContent=text;fields[key].setAttribute("aria-invalid",String(Boolean(text)));};
  fields.message.addEventListener("input",()=>{count.textContent=`${fields.message.value.length} / 3000`;});
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(document.getElementById("companyWebsite").value)return;
    const name=fields.name.value.trim(),email=fields.email.value.trim(),message=fields.message.value.trim();
    setError("name",name.length<2?"Enter at least 2 characters.":"");
    setError("email",!fields.email.validity.valid?"Enter a valid email address.":"");
    setError("message",message.length<10?"Add at least 10 characters about the project.":"");
    if(Object.values(errors).some(item=>item.textContent)){status.textContent="Please fix the highlighted fields.";return;}
    const type=document.getElementById("projectType").value;
    const subject=encodeURIComponent(`Portfolio inquiry: ${type||"Project"}`);
    const budget=document.getElementById("projectBudget").value,timeline=document.getElementById("projectTimeline").value;
    const body=encodeURIComponent(["Name: "+name,"Email: "+email,"Project type: "+(type||"Not selected"),"Budget: "+(budget||"Not specified"),"Timeline: "+(timeline||"Not specified"),"",message].join("\n"));
    status.textContent="Your email app is opening with the message prepared.";
    window.location.href=`mailto:programmer.cs03@gmail.com?subject=${subject}&body=${body}`;
  });
  const fallback=document.querySelector(".contact-fallback");
  const copy=document.createElement("button");copy.type="button";copy.className="copy-email";copy.textContent="Copy email";
  copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText("programmer.cs03@gmail.com");copy.textContent="Email copied";setTimeout(()=>copy.textContent="Copy email",1800)}catch{status.textContent="Copy is unavailable; use the Email link instead."}});
  fallback?.append(" ",copy);
})();