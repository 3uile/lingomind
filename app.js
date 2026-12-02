const $=id=>document.getElementById(id), S="lm_saved",H="lm_history";let suggestion="";
function read(k){try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return []}}function write(k,v){localStorage.setItem(k,JSON.stringify(v))}
function chinese(t){return /[\\u3400-\\u9fff]/.test(t)}
function meta(){$("chars").textContent=`${$("source").value.length} / 8000`;$("direction").textContent=$("source").value.trim()?(chinese($("source").value)?"检测方向：中文 → 英文":"检测方向：英文 → 中文"):"自动识别语言方向"}
$("source").addEventListener("input",meta);
$("sample").onclick=()=>{$("source").value="Our intelligence bootstrapped itself out of a soup of self-replicating molecules over four billion years through a process that had no intention, no goal and no central planner. Just selection pressure and time.";meta();prepare()};
$("clear").onclick=()=>{$("source").value="";$("question").value="";$("result").classList.add("hidden");meta()};
function prepare(){let t=$("source").value.trim();if(!t){alert("请先输入文字。");return}$("result").classList.remove("hidden");let h=read(H);h.unshift(t);write(H,h.slice(0,30));render()}
$("prepare").onclick=prepare;
$("translate").onclick=()=>{let t=$("source").value.trim(),sl=chinese(t)?"zh-CN":"en",tl=sl==="zh-CN"?"en":"zh-CN";window.open(`https://translate.google.com/?sl=${sl}&tl=${tl}&text=${encodeURIComponent(t)}&op=translate`,"_blank")};
async function copy(t){try{await navigator.clipboard.writeText(t)}catch{let x=document.createElement("textarea");x.value=t;document.body.append(x);x.select();document.execCommand("copy");x.remove()}}
$("copy").onclick=()=>copy($("source").value);
document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{$("question").value=b.dataset.q;suggestion=b.dataset.q});
function promptText(){return `请帮助我理解以下内容。自动判断中英翻译方向，并根据内容难度调整解释深度；必要时解释关键词、语法、语气、隐含含义和背景。不要编造事实。\n\n原文：\n${$("source").value.trim()}\n\n我的问题：\n${$("question").value.trim()||suggestion||"请翻译并解释这段文字。"}`}
$("copyPrompt").onclick=async()=>{if(!$("source").value.trim())return alert("请先输入原文。");await copy(promptText());$("feedback").textContent="已复制提问内容。打开 ChatGPT 后粘贴即可。"};
$("chatgpt").onclick=()=>window.open("https://chatgpt.com/","_blank");
$("save").onclick=()=>{if(!$("source").value.trim())return;let a=read(S);a.unshift($("source").value.trim());write(S,a.slice(0,100));render();$("feedback").textContent="已保存到本机收藏。"};
function list(id,items,key){let el=$(id);el.innerHTML="";el.className="list"+(items.length?"":" empty");if(!items.length){el.textContent=key==="saved"?"还没有收藏内容。":"还没有阅读记录。";return}items.forEach((t,i)=>{let d=document.createElement("div");d.className="entry";let p=document.createElement("div");p.textContent=t;let open=document.createElement("button");open.textContent="重新打开";open.onclick=()=>{$("source").value=t;meta();prepare();tab("main")};d.append(p,open);if(key==="saved"){let del=document.createElement("button");del.textContent="删除";del.onclick=()=>{let a=read(S);a.splice(i,1);write(S,a);render()};d.append(del)}el.append(d)})}
function render(){let a=read(S);$("count").textContent=a.length;list("savedList",a,"saved");list("historyList",read(H),"history")}
function tab(id){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));["main","saved","history"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>tab(b.dataset.tab));render();meta();if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
