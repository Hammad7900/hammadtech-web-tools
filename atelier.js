const projects=[['Courtyard','A terracotta wall catches the light behind a shaded bench.','#c68964'],['Reading room','A long oak shelf separates two reading corners.','#94a799'],['Gallery','High openings bring daylight above the picture rail.','#8b95ac']]
let selected
document.querySelectorAll('.grid button').forEach((b,i)=>b.onclick=()=>{
 selected=projects[i]
 document.querySelector('#space').style.background='linear-gradient(125deg,#fff7dc 0 25%, transparent 25% 65%,#2223 65%),linear-gradient(0deg,#493d34 20%, '+selected[2]+' 20%)'
 document.querySelector('output').textContent=selected[1]
})
document.querySelector('#draft').onclick=()=>document.querySelector('output').textContent='Draft · I would like to discuss a space inspired by '+selected[0]+'.'
document.querySelector('.grid button').click()
