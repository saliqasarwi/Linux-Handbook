/* Browser-only learning activities: never run system commands. */
(() => {
  'use strict';
  const q = (w,s) => w.querySelector(s);
  const qa = (w,s) => [...w.querySelectorAll(s)];
  const value = (w,k) => q(w,'[data-field="'+k+'"]').value;
  const display = (w,k,t) => { q(w,'[data-value="'+k+'"]').textContent = t; };
  const result = (w,t) => { q(w,'.pm-result').textContent=t; };
  const controls = (w,handler) => w.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b&&w.contains(b))handler(b.dataset.action);});
  const change = (w,handler) => {w.addEventListener('input',handler); w.addEventListener('change',handler);};
  const setBar = (w,k,p) => {q(w,'[data-bar="'+k+'"]').style.width=Math.max(0,Math.min(100,p))+'%';};
  const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a;};
  const activities = {
    tree(w) {
      const nodes={1:['systemd',0,'Initial user-space process; service manager.'],1459:['crond',1,'Daemon managing calendar schedules.'],1800:['terminal',1,'Illustrative terminal/session parent (intermediate processes omitted).'],2000:['bash',1800,'Interactive shell in this terminal.'],2001:['sleep',2000,'Child command started by Bash.'],2002:['bash',2000,'Nested shell started from the parent Bash.'],1900:['sshd',1,'SSH service.']};
      qa(w,'[data-node]').forEach(b=>b.addEventListener('click',()=>{qa(w,'[data-node]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));const n=nodes[b.dataset.node];result(w,n[0]+' · PID '+b.dataset.node+' · PPID '+n[1]+'. '+n[2]);}));
    },
    cow(w) {
      let step=0;
      const render=()=>{
        const host=q(w,'.pm-cow');host.replaceChildren();
        const row=el('div',undefined,'pm-cow-row'); 
        ['Parent','Child'].forEach((name,i)=>{
          const col=el('div',undefined,'pm-cow-col');col.append(el('strong',name));
          if(i===1&&step===0){col.append(el('p','Not created'));} else for(const p of ['A','B','C']) {
            const mapped=i===1&&step===2&&p==='B'?'B′':p;
            const card=el('span','Virtual '+p+' → '+mapped,'pm-page'+(mapped==='B′'?' copied':''));
            col.append(card);
          } row.append(col);
        });host.append(row,el('div','Physical RAM','pm-cow-caption'));
        const ram=el('div',undefined,'pm-cow-ram');
        for(const p of ['A','B','C','B′']) ram.append(el('span',p==='B′'&&step!==2?'Free':p,'pm-page'+(p==='B′'&&step===2?' copied':p==='B′'?' free':'')));
        host.append(ram);
        result(w,step===0?'Before fork: three physical pages used by the parent.':step===1?'After fork: both processes map the same three physical pages. Private inherited pages are write-protected for COW.':'After the child writes: four physical pages. Parent B is unchanged, child B′ is its private copy.');
        q(w,'[data-action="write"]').disabled=step!==1;
      };
      controls(w,a=>{step=a==='reset'?0:a==='fork'?1:2;render();});render();
    },
    ps(w) {
      const data=[
        {uid:'root',pid:'1',ppid:'0',cpu:'0.1',mem:'0.8',vsz:'40460',rss:'32564',tty:'?',stat:'Ss',start:'08:00',time:'0:01',comm:'systemd',cmd:'systemd'},
        {uid:'student',pid:'2000',ppid:'1800',cpu:'0.0',mem:'0.1',vsz:'12340',rss:'4200',tty:'pts/0',stat:'Ss',start:'08:05',time:'0:00',comm:'bash',cmd:'bash'},
        {uid:'student',pid:'4301',ppid:'2000',cpu:'0.0',mem:'0.0',vsz:'5400',rss:'1600',tty:'pts/0',stat:'S',start:'08:08',time:'0:00',comm:'sleep',cmd:'sleep 300'},
        {uid:'student',pid:'4302',ppid:'2000',cpu:'0.0',mem:'0.1',vsz:'12000',rss:'4000',tty:'pts/0',stat:'T',start:'08:09',time:'0:00',comm:'vim',cmd:'vim report.txt'}];
      const formats={ef:[['UID','uid'],['PID','pid'],['PPID','ppid'],['C',null],['STIME','start'],['TTY','tty'],['TIME','time'],['CMD','cmd']],aux:[['USER','uid'],['PID','pid'],['%CPU','cpu'],['%MEM','mem'],['VSZ','vsz'],['RSS','rss'],['TTY','tty'],['STAT','stat'],['START','start'],['TIME','time'],['COMMAND','cmd']],custom:[['PID','pid'],['PPID','ppid'],['STAT','stat'],['COMMAND','comm']]};
      function render(){const f=value(w,'format'), pid=value(w,'pid'), cols=formats[f];const header=el('tr');cols.forEach(c=>header.append(el('th',c[0])));q(w,'thead').replaceChildren(header);const body=q(w,'tbody');body.replaceChildren();const list=data.filter(d=>pid==='all'||d.pid===pid);
        list.forEach(d=>{const row=el('tr');cols.forEach(c=>row.append(el('td',c[1]?d[c[1]]:'0')));body.append(row);});
        result(w,(pid==='all'?'Four selected sample processes. ':'PID '+pid+' selected. ')+(f==='aux'?'Resource-oriented format: VSZ and RSS are in KiB.':f==='ef'?'Full format: observe the parent IDs.':'Custom format: inspect STAT and the command name.'));
      }change(w,render);render();
    },
    memory(w) {
      function render(){const v=Number(value(w,'virt')),r=Number(value(w,'res')),s=Number(value(w,'shr'));if(!(v>0&&r>=0&&r<=v&&s>=0&&s<=r)){result(w,'Enter valid values: 0 ≤ SHR ≤ RES ≤ VIRT, with VIRT greater than 0.');['virt','res','shr'].forEach(k=>{display(w,k,'—');setBar(w,k,0);});return;}
        [['virt',v],['res',r],['shr',s]].forEach(([k,n])=>{display(w,k,n.toLocaleString('en-US')+' MiB');setBar(w,k,100*n/v);});
        result(w,'Resident portion: '+(100*r/v).toFixed(2)+'% of the virtual address space. SHR can be counted in multiple processes; it is not an additional amount to add to RES.');
      }change(w,render);render();
    },
    args(w) {
      function render(a){const list=a==='star'?['Linux Lab Fedora']:['Linux Lab','Fedora'];q(w,'.pm-args').replaceChildren(...list.map(x=>el('span',x,'pm-page')));result(w,list.length+' loop iteration'+(list.length===1?'':'s')+'. '+(a==='star'?'One joined word when quoted with "$*".':'Separate original words when quoted with "$@".'));}
      controls(w,render);render('at');
    },
    jobs(w) {
      let state='ready';let log=['student@fedora:~$'];let last='Ready. Start an example job.';
      function render(){q(w,'pre').textContent=log.slice(-12).join('\n');result(w,last);const map={fgstart:['ready','end'],bgstart:['ready','end'],stop:['fg'],bg:['stopped'],fg:['stopped','bg'],int:['fg'],list:['ready','bg','stopped','end'],reset:['ready','fg','bg','stopped','end']};qa(w,'[data-action]').forEach(b=>{b.disabled=!map[b.dataset.action].includes(state);});}
      controls(w,a=>{switch(a){case 'fgstart':state='fg';log.push('$ sleep 300');last='Foreground group owns terminal. The shell waits.';break;case 'bgstart':state='bg';log.push('$ sleep 300 &','[1] 4301','$');last='Background job; the shell can accept commands.';break;case 'stop':state='stopped';log.push('^Z','[1]+ Stopped sleep 300','$');last='SIGTSTP suspends the job; process still exists (T).';break;case 'bg':state='bg';log.push('$ bg %1','[1]+ sleep 300 &','$');last='Continued in background. Sleep usually waits (S).';break;case 'fg':state='fg';log.push('$ fg %1','sleep 300');last='The shell gives foreground terminal control to the job.';break;case 'int':state='end';log.push('^C','$');last='SIGINT terminates this example. Bash exit status: 130.';break;case 'list':log.push('$ jobs -l',...(state==='bg'?['[1]+ 4301 Running sleep 300 &']:state==='stopped'?['[1]+ 4301 Stopped sleep 300']:[]),'$');last='jobs lists this shell’s jobs; Running in job control does not imply CPU state R.';break;case 'reset':state='ready';log=['student@fedora:~$'];last='Ready.';break;}render();});render();
    },
    signals(w) {
      let state='active',last='The process is active; it may run or sleep.',pending=null;
      function render(){q(w,'.pm-state-tag').textContent=state==='active'?'Active (R/S)':state==='stopped'?'Stopped (T)':'Terminated';q(w,'.pm-state-tag').dataset.state=state;q(w,'.pm-state-desc').textContent=pending?'Pending '+pending+' while stopped.':'';result(w,last);qa(w,'[data-action]').forEach(b=>b.disabled=state==='end'&&b.dataset.action!=='reset');}
      controls(w,a=>{if(a==='reset'){state='active';pending=null;last='New illustrative process.';}else if(a==='STOP'||a==='TSTP'){state='stopped';last=a+' suspends execution; PID and memory remain.';}else if(a==='CONT'){if(pending){state='end';last='SIGCONT resumes the task; pending '+pending+' is delivered and terminates it.';pending=null;}else {state='active';last='SIGCONT resumes a stopped task; it may become runnable or sleep.';}}else if(a==='KILL'){state='end';pending=null;last='SIGKILL forces termination without application cleanup (kernel still frees resources).';}else if(state==='stopped'){pending=a;last='In this model SIG'+a+' remains pending until the stopped task can act on it; try CONT or KILL.';}else{state='end';last='SIG'+a+' terminates this default-disposition process. A caught or ignored signal can behave differently in a real program.';}render();});render();
    },
    nice(w) {function render(){const n=Number(value(w,'nice'));display(w,'ni',n);display(w,'pr',20+n);result(w,n===0?'Default normal nice value.':n<0?'Higher relative CPU scheduling preference than NI 0.':'Lower relative CPU scheduling preference than NI 0.');display(w,'command','nice -n '+n+' sleep 300');}change(w,render);render();},
    competition(w) {
      const weights=[88761,71755,56483,46273,36291,29154,23254,18705,14949,11916,9548,7620,6100,4904,3906,3121,2501,1991,1586,1277,1024,820,655,526,423,335,272,215,172,137,110,87,70,56,45,36,29,23,18,15];
      function render(){const a=Number(value(w,'a')),b=Number(value(w,'b')),x=weights[a+20],y=weights[b+20],p=100*x/(x+y);display(w,'a','Task A · NI '+a+' · '+p.toFixed(1)+'%');display(w,'b','Task B · NI '+b+' · '+(100-p).toFixed(1)+'%');setBar(w,'a',p);setBar(w,'b',100-p);result(w,'Weight A = '+x+', weight B = '+y+'. Share = task weight / combined weights.');}change(w,render);render();
    },
    service(w) {
      let active=false,enabled=false,last='Example service initially stopped and disabled.';
      function render(){display(w,'active',active?'active (running)':'inactive (dead)');display(w,'enabled',enabled?'enabled':'disabled');result(w,last+' '+(enabled?'Enablement link present in this model.':'Enablement link absent in this model.'));}
      controls(w,a=>{switch(a){case 'start':active=true;last='Started now; enablement unchanged.';break;case 'stop':active=false;last='Stopped now; enablement unchanged.';break;case 'enable':enabled=true;last='Boot relationship configured; current runtime state unchanged.';break;case 'disable':enabled=false;last='Boot relationship removed; current runtime state unchanged.';break;case 'bothon':active=enabled=true;last='Enabled and started.';break;case 'bothoff':active=enabled=false;last='Disabled and stopped.';break;case 'restart':active=true;last='Restarted (or started if inactive); enablement unchanged.';break;case 'reboot':active=enabled;last='Reboot simulated; service starts if enabled and no other conditions prevent it.';break;}render();});render();
    },
    cron(w) {
      const keys=['minute','hour','day','month','week'],bounds=[[0,59],[0,23],[1,31],[1,12],[0,7]];
      // Numeric cron subset. A step must follow a star or range. A leading star
      // is treated as wildcard for the day-field combination rule in Cronie.
      function parse(s,min,max){const set=new Set();if(!s||/\s/.test(s))throw Error('Empty field or whitespace');for(const part of s.split(',')){const m=/^(\*|\d+-\d+|\d+)(?:\/(\d+))?$/.exec(part);if(!m)throw Error('Invalid field: '+s);const step=m[2]?Number(m[2]):1;if(step<1||!Number.isSafeInteger(step))throw Error('Invalid step');let a,b;if(m[1]==='*'){a=min;b=max;}else if(m[1].includes('-')){[a,b]=m[1].split('-').map(Number);}else{a=b=Number(m[1]);if(m[2])throw Error('Step needs a wildcard or range');}if(a<min||b>max||a>b)throw Error('Value out of range '+min+'–'+max);for(let k=a;k<=b;k+=step)set.add(k);}return set;}
      function render(){const raw=keys.map(k=>value(w,k).trim()),cmd=value(w,'command');display(w,'expression',raw.join(' ')+' '+cmd);q(w,'[data-action="copy"]').disabled=true;try{const sets=raw.map((s,i)=>parse(s,...bounds[i]));if(!cmd.trim())throw Error('Enter the command.');const d=new Date(value(w,'date'));if(isNaN(d.getTime()))throw Error('Choose a test date/time.');const m=sets[0].has(d.getMinutes()),h=sets[1].has(d.getHours()),mo=sets[3].has(d.getMonth()+1),dom=sets[2].has(d.getDate()),dow=sets[4].has(d.getDay())||(d.getDay()===0&&sets[4].has(7));const dayRestricted=!raw[2].startsWith('*'), weekRestricted=!raw[4].startsWith('*');const both=dayRestricted&&weekRestricted;const dayMatch=both?dom||dow:dom&&dow;const match=m&&h&&mo&&dayMatch;
        result(w,(match?'MATCH — ': 'NO MATCH — ')+'minute '+(m?'✓':'✗')+', hour '+(h?'✓':'✗')+', month '+(mo?'✓':'✗')+', day-of-month '+(dom?'✓':'✗')+', weekday '+(dow?'✓':'✗')+'. '+(both?'Both day fields restricted: OR.':'Calendar day test: AND when at least one begins with wildcard.'));q(w,'[data-action="copy"]').disabled=false;
      }catch(e){result(w,e.message);}}
      controls(w,a=>{const presets={five:['*/5','*','*','*','*'],weekly:['30','21','*','*','0,4'],or:['3','10','15','2,3','7']};if(a==='copy'){const t=q(w,'[data-value="expression"]').textContent;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(()=>display(w,'copy-status','Copied.')).catch(()=>display(w,'copy-status','Select the entry and copy it manually.'));}else display(w,'copy-status','Select the entry and copy it manually.');return;}keys.forEach((k,i)=>q(w,'[data-field="'+k+'"]').value=presets[a][i]);if(a==='or')q(w,'[data-field="date"]').value='2027-02-07T10:03';if(a==='weekly')q(w,'[data-field="date"]').value='2026-12-27T21:30';if(a==='five')q(w,'[data-field="date"]').value='2026-12-27T21:35';render();});change(w,render);render();
    },
    anacron(w) {
      function render(){const elapsed=Number(value(w,'elapsed')),period=Number(value(w,'period')),base=Number(value(w,'base')),random=Number(value(w,'random')),time=value(w,'time');const [h,m]=time.split(':').map(Number),delay=base+random,total=h*60+m+delay;display(w,'delay',base+' + '+random+' = '+delay+' min');display(w,'start','—');if(!time||!Number.isInteger(elapsed)||elapsed<0||!Number.isInteger(period)||period<1){result(w,'Enter valid whole-day intervals and invocation time.');return;}if(elapsed<period){result(w,'Not due: only '+elapsed+' day(s) elapsed; '+period+' required.');return;}if(h<3||h>22||total>=23*60){result(w,'Due, but the simulated invocation/start falls outside the allowed window. Work may be deferred.');return;}display(w,'start',String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0'));result(w,'Due: run once after '+delay+' minute(s) if other conditions allow. It does not replay '+elapsed+' missed days or restore a previous process.');}change(w,render);render();
    },
    quiz(w) {
      const questions=[
        ['What does a PPID identify?',['A kernel API','The current parent process','The priority'],1,'PPID records parent identity; system calls provide kernel services.'],
        ['What happens to PID after a successful execve()?',['It stays the same','It always doubles','It becomes 1'],0,'execve replaces the execution image in the existing process.'],
        ['After fork, a private inherited page is written by the child. What does COW do?',['Copies every page eagerly','Keeps both processes forced to see the write','Creates a private copy of that page when needed'],2,'The kernel resolves the write fault and preserves isolation.'],
        ['What does STAT = S mean?',['Stopped','Interruptible sleep','Zombie'],1,'S is waiting; T is stopped.'],
        ['A task has existed for 5 minutes and consumed 2 seconds of CPU. Which field is approximately 5 minutes?',['TIME','ETIME','RSS'],1,'ETIME is wall-clock elapsed time; TIME is CPU time.'],
        ['What does pgrep -x bash returning two PIDs indicate?',['Two exact-name matching processes','One process has two PIDs in the same namespace','One PID and its PPID'],0,'Inspect PPID and TTY to learn the relationships.'],
        ['Which action suspends a foreground job by default?',['Ctrl+C','Ctrl+Z','SIGTERM'],1,'Ctrl+Z normally sends SIGTSTP.'],
        ['Which action is generally preferred first for terminating a responsive process?',['SIGKILL','SIGSTOP','SIGTERM'],2,'SIGTERM can allow application cleanup.'],
        ['A normal task moves from NI 0 to NI 10. What happens?',['Higher CPU scheduling weight','Lower CPU scheduling weight','Exactly 10% CPU'],1,'Higher nice generally lowers the relative scheduling weight.'],
        ['Does systemctl enable alone start an inactive service?',['Always','Not necessarily; enable configures boot relationships','It always stops it'],1,'Use --now or start to activate now.'],
        ['What does the enabled crond.service symlink in a .wants directory represent?',['A copy of the process memory','A kernel thread','A target dependency'],2,'The link participates in activation relationships.'],
        ['Cron: 3 10 15 2,3 7. Which days match in February or March?',['Only Sundays on the 15th','The 15th OR Sundays','Every day'],1,'Both restricted day fields are ORed in conventional Cronie.'],
        ['Anacron daily task is overdue by five days. How many instances does it normally run once eligible?',['One','Five','None automatically, even if invoked'],0,'Anacron catches up with one run, not every missed occurrence.'],
        ['What do Anacron timestamp files store?',['CPU registers','Job date information','A backup archive'],1,'They record dates, not process execution state.'],
        ['In the described Cronie integration, what invokes Anacron?',['Cron via hourly wrapper','Anacron starts crond','The terminal must always be opened'],0,'Cron executes the hourly scripts, including 0anacron when configured.']
      ];
      let index=0,score=0,answered=false;
      function render(){const host=q(w,'.pm-quiz-content');host.replaceChildren();if(index===questions.length){host.append(el('h4','Completed: '+score+' / '+questions.length));q(w,'[data-action="check"]').disabled=true;q(w,'[data-action="next"]').disabled=true;result(w,'Review the sections corresponding to any missed questions.');return;}
        const [prompt,opts]=questions[index];host.append(el('div','Question '+(index+1)+' of '+questions.length,'pm-muted'),el('p',prompt,'pm-quiz-prompt'));opts.forEach((op,i)=>{const l=el('label',undefined,'pm-option');const inp=el('input');inp.type='radio';inp.name='pm-quiz-answer';inp.value=i;l.append(inp,document.createTextNode(op));host.append(l);});q(w,'[data-action="check"]').disabled=false;q(w,'[data-action="next"]').disabled=true;result(w,'Choose an answer.');}
      controls(w,a=>{if(a==='reset'){index=score=0;answered=false;render();return;}if(a==='next'&&answered){index++;answered=false;render();return;}if(a==='check'&&!answered){const chosen=q(w,'input[type="radio"]:checked');if(!chosen){result(w,'Choose an answer first.');return;}const question=questions[index],ok=Number(chosen.value)===question[2];if(ok)score++;answered=true;qa(w,'input[type="radio"]').forEach(i=>i.disabled=true);q(w,'[data-action="check"]').disabled=true;q(w,'[data-action="next"]').disabled=false;result(w,(ok?'Correct. ':'Not quite. Correct answer: '+question[1][question[2]]+'. ')+question[3]+' Score: '+score+'/'+(index+1));}});render();
    }
  };
  document.querySelectorAll('[data-pm]').forEach(w=>{const init=activities[w.dataset.pm];if(init)init(w);});
})();
