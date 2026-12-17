// Tema claro/escuro: roda antes da página aparecer, para não piscar.
/* O tema do site fica em data-modo. O data-theme pode ser escrito pelo Claude (quem mostra a página) e é só a sugestão inicial. */
(function(){var h=document.documentElement,t=null;try{t=localStorage.getItem("fundao-estudos:tema");}catch(e){}
function base(){var v=h.getAttribute("data-theme");return v==="dark"||v==="light"?v:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}
h.setAttribute("data-modo",t==="dark"||t==="light"?t:base());
new MutationObserver(function(){var e=null;try{e=localStorage.getItem("fundao-estudos:tema");}catch(x){}if(e!=="dark"&&e!=="light")h.setAttribute("data-modo",base());}).observe(h,{attributes:true,attributeFilter:["data-theme"]});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",function(){var e=null;try{e=localStorage.getItem("fundao-estudos:tema");}catch(x){}if(e!=="dark"&&e!=="light")h.setAttribute("data-modo",base());});})();
