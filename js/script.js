// Starfield
const canvas = document.getElementById('starfield');
const ctx = canvas && canvas.getContext('2d');
let stars = [];
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
function initStars() {
    stars = [];
    const n = Math.floor(canvas.width * canvas.height / 5000);
    for (let i = 0; i < n; i++) stars.push({
        x: Math.random()*canvas.width, y: Math.random()*canvas.height,
        r: Math.random()*1.0+0.2, a: Math.random()*0.45+0.06,
        sp: Math.random()*0.003+0.001, ph: Math.random()*Math.PI*2
    });
}
function draw(t) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (const s of stars) {
        const a = s.a*(0.5+0.5*Math.sin(t*s.sp+s.ph));
        ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(240,214,214,${a})`; ctx.fill();
    }
    requestAnimationFrame(draw);
}
if(canvas){
    resize(); initStars(); requestAnimationFrame(draw);
    window.addEventListener('resize',()=>{resize();initStars();});
}

// Smooth scroll — eased momentum via Lenis (falls back to native if unavailable)
function smoothTo(el, offset){
    if(!el) return;
    if(window.__lenis) window.__lenis.scrollTo(el, { offset: offset || 0, duration: 1 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
(function(){
    if(typeof Lenis === 'undefined') return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
        duration: 1.05,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
    });
    window.__lenis = lenis;
    document.documentElement.style.scrollBehavior = 'auto'; // let Lenis own scrolling
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);

    // route in-page anchor links through Lenis, clearing the fixed top bar
    document.addEventListener('click', e=>{
        const a = e.target.closest('a[href^="#"]');
        if(!a) return;
        const id = a.getAttribute('href').slice(1);
        const el = id && document.getElementById(id);
        if(!el) return;
        e.preventDefault();
        smoothTo(el, -64);
        history.pushState(null, '', '#' + id);
    });
})();

// Whimsy cursor — a cartoon bee that hatches from the hive, then becomes the cursor
(function(){
    if(!window.matchMedia('(pointer: fine)').matches) return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cur = document.createElement('div');
    cur.id = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML =
        '<svg viewBox="0 0 64 68"><g class="bob">' +
        '<path class="scruff" d="M25 8 Q32 2 39 8"/>' +
        '<path class="ant" d="M25 18 Q19 7 15 4"/>' +
        '<path class="ant" d="M39 18 Q45 7 49 4"/>' +
        '<circle class="tip" cx="15" cy="4" r="2.4"/>' +
        '<circle class="tip" cx="49" cy="4" r="2.4"/>' +
        '<ellipse class="wing wl" cx="17" cy="21" rx="10" ry="8.5"/>' +
        '<ellipse class="wing wr" cx="47" cy="21" rx="10" ry="8.5"/>' +
        '<path class="leg" d="M20 50 L14 57"/>' +
        '<path class="leg" d="M27 53 L23 60"/>' +
        '<path class="leg" d="M37 53 L41 60"/>' +
        '<path class="leg" d="M44 50 L50 57"/>' +
        '<path class="sting" d="M32 53 L32 60"/>' +
        '<ellipse class="body" cx="32" cy="37" rx="18" ry="17"/>' +
        '<path class="stripe" d="M16 25 Q32 29 48 25"/>' +
        '<path class="stripe" d="M14 31 Q32 35 50 31"/>' +
        '<ellipse class="body-rim" cx="32" cy="37" rx="18" ry="17"/>' +
        '<circle class="blush" cx="21" cy="42" r="3"/>' +
        '<circle class="blush" cx="43" cy="42" r="3"/>' +
        '<g class="eyes e-open"><ellipse class="eye" cx="26" cy="37.5" rx="3" ry="4.3"/><ellipse class="eye" cx="38" cy="37.5" rx="3" ry="4.3"/><circle class="glint" cx="27.3" cy="35.8" r="1.1"/><circle class="glint" cx="39.3" cy="35.8" r="1.1"/></g>' +
        '<g class="eyes e-happy"><path d="M22 38.5 Q26 33.5 30 38.5"/><path d="M34 38.5 Q38 33.5 42 38.5"/></g>' +
        '<g class="eyes e-wide"><circle class="eye" cx="26" cy="37.5" r="4.4"/><circle class="eye" cx="38" cy="37.5" r="4.4"/><circle class="glint" cx="27.7" cy="35.6" r="1.4"/><circle class="glint" cx="39.7" cy="35.6" r="1.4"/></g>' +
        '<g class="eyes e-closed"><path d="M22 36.5 Q26 40.5 30 36.5"/><path d="M34 36.5 Q38 40.5 42 36.5"/></g>' +
        '<g class="eyes e-flat"><path d="M23 37.5 L29 37.5"/><path d="M35 37.5 L41 37.5"/></g>' +
        '<path class="mouth m-smile" d="M28 45 Q32 49 36 45"/>' +
        '<path class="mouth m-grin"  d="M27 44 Q32 51 37 44"/>' +
        '<ellipse class="mouth m-o" cx="32" cy="47" rx="2.7" ry="3.2"/>' +
        '<path class="mouth m-flat" d="M28 46 L36 46"/>' +
        '<path class="arm" d="M50 39 L59 43"/>' +
        '<circle class="hand" cx="59" cy="43" r="2.5"/>' +
        '<text class="zzz" x="48" y="15">z</text>' +
        '</g></svg>';

    document.body.appendChild(cur);

    // a little honeycomb cell in the hero for the bee to hatch from
    const hero = document.getElementById('hero');
    let hivePt = null;
    if(hero){
        const hive = document.createElement('div');
        hive.className = 'beehive'; hive.setAttribute('aria-hidden', 'true');
        hive.innerHTML =
            '<svg viewBox="0 0 60 66">' +
            '<polygon class="hx hx-l" points="4,40 12,35 12,25 4,20"/>' +
            '<polygon class="hx hx-r" points="56,40 48,35 48,25 56,20"/>' +
            '<polygon class="hx hx-c" points="30,3 54,17 54,49 30,63 6,49 6,17"/>' +
            '</svg>';
        hero.appendChild(hive);
        const r = hive.getBoundingClientRect();
        hivePt = { x: r.left + r.width * 0.5, y: r.top + r.height * 0.42, el: hive };
    }

    let mx = innerWidth / 2, my = innerHeight / 2;
    let x = hivePt ? hivePt.x : mx, y = hivePt ? hivePt.y : my, px = x;
    let ang = 0, angV = 0;
    let lastActive = performance.now();
    let clickT, scrollT;
    let mode = hivePt ? 'intro' : 'follow';
    let userMoved = false;
    const start = performance.now();
    const INTRO_MS = 2000;
    const SEL = 'a,button,input,textarea,select,[role="button"],.case-head,.sw-card,.cbtn';

    if(mode === 'follow') document.documentElement.classList.add('has-cursor');
    else cur.style.opacity = '0';

    addEventListener('mousemove', e=>{
        mx = e.clientX; my = e.clientY; lastActive = performance.now();
        userMoved = true;
        if(mode === 'follow'){
            cur.style.opacity = '';
            const el = e.target.closest && e.target.closest(SEL);
            const isText = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
            cur.classList.toggle('text', isText);
            cur.classList.toggle('hover', !!el && !isText);
        }
    }, { passive: true });
    addEventListener('mousedown', ()=>{
        if(mode !== 'follow') return;
        cur.classList.add('click');
        clearTimeout(clickT);
        clickT = setTimeout(()=> cur.classList.remove('click'), 300);
    });
    addEventListener('mouseup', ()=> setTimeout(()=> cur.classList.remove('click'), 70));
    document.addEventListener('mouseleave', ()=>{ if(mode === 'follow') cur.style.opacity = '0'; });
    addEventListener('scroll', ()=>{
        if(mode !== 'follow') return;
        cur.classList.add('scrolling');
        clearTimeout(scrollT);
        scrollT = setTimeout(()=> cur.classList.remove('scrolling'), 220);
        lastActive = performance.now();
    }, { passive: true });

    const smooth = p => p * p * (3 - 2 * p);
    function place(cx, cy, rot, scl){
        cur.style.transform =
            'translate3d(' + (cx - 32) + 'px,' + (cy - 37) + 'px,0) rotate(' + rot + 'deg) scale(' + scl + ')';
    }

    (function loop(now){
        if(mode === 'intro'){
            const t = (now - start) / INTRO_MS;
            if(t >= 1 || (userMoved && t > 0.55)){
                mode = 'follow';
                x = px = hivePt.x; y = hivePt.y;
                if(hivePt.el) hivePt.el.classList.add('emptied');
                document.documentElement.classList.add('has-cursor');
                requestAnimationFrame(loop); return;
            }
            cur.style.opacity = '1';
            const scl = 0.18 + 0.82 * smooth(Math.min(1, t / 0.16));         // pop out of the cell
            const dest = userMoved ? { x: mx, y: my } : { x: innerWidth * 0.5, y: innerHeight * 0.44 };
            const p = smooth(Math.min(1, Math.max(0, (t - 0.16) / 0.84)));
            let bx = hivePt.x + (dest.x - hivePt.x) * p;
            let by = hivePt.y + (dest.y - hivePt.y) * p - Math.sin(p * Math.PI) * 48;  // arc up over the page
            const loopR = 22 * Math.sin(Math.min(1, t * 1.5) * Math.PI);              // a quick loop early on
            bx += Math.cos(p * Math.PI * 3) * loopR;
            by += Math.sin(p * Math.PI * 3) * loopR * 0.7;
            const rot = Math.cos(p * Math.PI * 3) * 15;
            place(bx, by, rot, scl);
            x = px = bx; y = by;
            requestAnimationFrame(loop); return;
        }

        // follow mode — the bee is the cursor, centred on the pointer with a light lean
        x += (mx - x) * 0.32;
        y += (my - y) * 0.32;
        const vx = x - px; px = x;
        angV += (-0.16 * ang) - (0.3 * angV) - (vx * 0.5);
        ang += angV;
        if(ang > 24) ang = 24; else if(ang < -24) ang = -24;
        const sway = Math.sin(now * 0.0024) * 1.3;
        place(x, y, ang + sway, 1);
        cur.classList.toggle('rush', Math.abs(vx) > 12);
        cur.classList.toggle('sleep', now - lastActive > 3400);
        requestAnimationFrame(loop);
    })(performance.now());
})();

// Hero — terminal boot: kicker types first, then the headline, then the rest reveals
(function(){
    const hero   = document.getElementById('hero');
    const kicker = document.getElementById('heroKicker');
    const kType  = document.getElementById('heroKickerType');
    const hType  = document.getElementById('heroType');
    const caret  = document.getElementById('heroCaret');
    if(!hero || !kicker || !kType || !hType || !caret) return;

    const KICKER = '> rania_jarral.sys';
    // headline tokens: strings type char-by-char, {br:1} is a hard line break
    const HEAD = [
        'I build things that break,',
        { br: 1 },
        "then I fix them until they don't."
    ];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveal = () => hero.classList.add('revealed');

    if(reduce){
        kType.textContent = KICKER;
        kicker.classList.add('lined');
        caret.remove();
        hType.innerHTML = HEAD.map(t => t.br ? '<br>' : t).join('');
        reveal();
        return;
    }

    // 1 — type the kicker (fast)
    let ki = 0;
    (function typeKicker(){
        if(ki < KICKER.length){
            kType.insertAdjacentText('beforeend', KICKER[ki++]);
            setTimeout(typeKicker, 30);
            return;
        }
        kicker.classList.add('lined');       // draw the underline under the name
        hType.appendChild(caret);            // 2 — relocate the caret into the headline
        setTimeout(typeHead, 260);
    })();

    // 3 — type the headline, caret always trailing
    let ti = 0, ci = 0;
    function typeHead(){
        if(ti >= HEAD.length){
            caret.classList.add('blinking');
            setTimeout(reveal, 500);         // 4 — sub / CTAs / status slide up; caret retires
            return;
        }
        const tok = HEAD[ti];
        if(tok.br){ caret.insertAdjacentHTML('beforebegin', '<br>'); ti++; ci = 0; setTimeout(typeHead, 240); return; }
        caret.insertAdjacentText('beforebegin', tok[ci++]);
        if(ci >= tok.length){ ti++; ci = 0; }
        setTimeout(typeHead, 40);
    }
})();

// Projects — expandable "problem → decision → outcome" case rows (single-open)
(function(){
    const cases = Array.from(document.querySelectorAll('.case'));
    if(!cases.length) return;

    const setH = item => {
        const body = item.querySelector('.case-body');
        if(!item.classList.contains('open')){ body.style.height = '0px'; return; }
        // measure the inner card incl. its own vertical margins (scrollHeight can miss them)
        const inner = body.firstElementChild;
        const cs = getComputedStyle(inner);
        const h = inner.offsetHeight
                + (parseFloat(cs.marginTop)  || 0)
                + (parseFloat(cs.marginBottom) || 0);
        body.style.height = h + 'px';
    };
    const close = item => {
        item.classList.remove('open');
        item.querySelector('.case-head').setAttribute('aria-expanded','false');
        setH(item);
    };
    const open = item => {
        item.classList.add('open');
        item.querySelector('.case-head').setAttribute('aria-expanded','true');
        setH(item);
    };

    cases.forEach(item=>{
        item.querySelector('.case-head').addEventListener('click', ()=>{
            const isOpen = item.classList.contains('open');
            cases.forEach(o=>{ if(o !== item) close(o); });
            isOpen ? close(item) : open(item);
        });
    });

    window.addEventListener('resize', ()=>{
        const item = document.querySelector('.case.open');
        if(item) setH(item);
    });

    // deep link — /projects.html#slug opens that case study and scrolls to it
    const slug = decodeURIComponent(location.hash.slice(1));
    if(slug){
        const target = document.getElementById(slug);
        if(target && target.classList.contains('case')){
            target.classList.add('in');
            setTimeout(()=>{
                open(target);
                smoothTo(target, -70);
            }, 90);
        }
    }
})();

// Scroll-reveal — project rows fade + slide up as they enter, lightly staggered
(function(){
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if(!items.length) return;
    const show = el => el.classList.add('in');

    if(!('IntersectionObserver' in window) ||
       window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        items.forEach(show);
        return;
    }

    let n = 0;
    const obs = new IntersectionObserver(entries=>{
        entries.forEach(e=>{
            if(!e.isIntersecting) return;
            obs.unobserve(e.target);
            const delay = Math.min(n++, 6) * 60;
            setTimeout(()=> show(e.target), delay);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(el => obs.observe(el));

    // safety net — anything still hidden after 2.5s just appears
    setTimeout(()=> items.forEach(el => { if(!el.classList.contains('in')) show(el); }), 2500);
})();

// Scroll progress bar
(function(){
    const bar = document.getElementById('scroll-progress');
    if(!bar) return;
    const update = ()=>{
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
})();

// Top-bar search — type to jump to a section / project
(function(){
    const box = document.getElementById('search');
    if(!box) return;
    const input = document.getElementById('searchInput');
    const out = document.getElementById('searchResults');

    const items = [];
    document.querySelectorAll('[data-search]').forEach(el=>{
        if(el.id) items.push({ label: el.dataset.search, href: '#' + el.id });
    });
    if(/projects\.html$/.test(location.pathname)) items.unshift({ label: 'Home', href: 'index.html' });
    else items.push({ label: 'All projects', href: 'projects.html' });

    function render(){
        const q = input.value.trim().toLowerCase();
        const list = q ? items.filter(i => i.label.toLowerCase().includes(q)) : items;
        out.innerHTML = list.length
            ? list.map((m, i) => `<a href="${m.href}" role="option"${i === 0 ? ' class="sel"' : ''}>${m.label}</a>`).join('')
            : '<div class="empty">No match</div>';
        out.classList.add('open');
    }
    function move(dir){
        const links = [...out.querySelectorAll('a')];
        if(!links.length) return;
        let i = links.findIndex(a => a.classList.contains('sel'));
        i = Math.max(0, Math.min(links.length - 1, i < 0 ? 0 : i + dir));
        links.forEach(a => a.classList.remove('sel'));
        links[i].classList.add('sel');
        links[i].scrollIntoView({ block: 'nearest' });
    }
    function jump(a){
        const h = a.getAttribute('href');
        out.classList.remove('open'); input.blur();
        if(h && h.charAt(0) === '#'){
            const t = document.getElementById(h.slice(1));
            if(t && t.classList.contains('case')){
                setTimeout(()=>{
                    if(!t.classList.contains('open')) t.querySelector('.case-head').click();
                    smoothTo(t, -70);
                }, 20);
            }
        }
    }

    input.addEventListener('focus', render);
    input.addEventListener('input', render);
    input.addEventListener('keydown', e=>{
        if(e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
        else if(e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
        else if(e.key === 'Enter'){
            e.preventDefault();
            const sel = out.querySelector('a.sel') || out.querySelector('a');
            if(sel){ sel.click(); if(sel.getAttribute('href').charAt(0) === '#') jump(sel); }
        } else if(e.key === 'Escape'){ out.classList.remove('open'); input.blur(); }
    });
    out.addEventListener('click', e=>{
        const a = e.target.closest('a');
        if(a) jump(a);
    });
    document.addEventListener('click', e=>{ if(!box.contains(e.target)) out.classList.remove('open'); });
})();

// About — type the body copy out when it scrolls into view
(function(){
    const wrap = document.getElementById('aboutText');
    if(!wrap || !wrap.hasAttribute('data-typed')) return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const esc = s => s.replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[c]));
    const paras = [...wrap.querySelectorAll('p')].map(p=>{
        const ops = [...p.childNodes].map(n => ({
            text: n.textContent,
            b: n.nodeType === 1 && n.tagName === 'STRONG'
        }));
        return { ops, total: ops.reduce((s, o)=> s + o.text.length, 0) };
    });
    const finalHTML = wrap.innerHTML;
    if(!paras.length) return;

    const paraHTML = (ops, chars)=>{
        let out = '', used = 0;
        for(const o of ops){
            if(used >= chars) break;
            const take = Math.min(o.text.length, chars - used);
            const slice = esc(o.text.slice(0, take));
            out += o.b ? '<strong>' + slice + '</strong>' : slice;
            used += take;
        }
        return out;
    };

    let started = false, done = false, pi = 0, chars = 0, tid = 0;
    function finish(){
        done = true; clearTimeout(tid);
        wrap.classList.remove('typing');
        wrap.innerHTML = finalHTML;
    }
    function tick(){
        if(done) return;
        let html = '';
        for(let k = 0; k < pi; k++) html += '<p>' + paraHTML(paras[k].ops, paras[k].total) + '</p>';
        html += '<p>' + paraHTML(paras[pi].ops, chars) + '<span class="type-caret"></span></p>';
        wrap.innerHTML = html;
        chars++;
        if(chars > paras[pi].total){
            pi++; chars = 0;
            if(pi >= paras.length){ finish(); return; }
            tid = setTimeout(tick, 170);
            return;
        }
        tid = setTimeout(tick, 9);
    }
    function start(){
        if(started) return;
        started = true;
        wrap.classList.add('typing');
        wrap.innerHTML = '';
        tick();
    }

    wrap.addEventListener('click', ()=>{ if(started && !done) finish(); });
    const io = new IntersectionObserver(es=>{
        es.forEach(e=>{ if(e.isIntersecting){ start(); io.disconnect(); } });
    }, { threshold: 0.2 });
    io.observe(wrap);
})();
