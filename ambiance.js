$(function () {

    // GUIRLANDE DE NOËL, 1er au 31 décembre seulement
    function ajouterGuirlandeNoel() {
        const maintenant = new Date();
        const jour = maintenant.getDate();
        const mois = maintenant.getMonth() + 1; // janvier = 0

        if (mois === 12 && jour >= 1 && jour <= 31) {
            // Ajoute le style
            $('head').append(`
                <style>
                    .christmas_garland {
                        width: 100%;
                        position: absolute;
                        z-index: 9999;
                        top: 0;
                        left: 0;
                        margin-top: -8px;
                        pointer-events: none;
                        background-image: url("https://i.ibb.co/bF8dR36/pngwing-com-31.png");
                        background-repeat: repeat-x;
                        background-position: center top;
                        background-size: auto 70px;
                        height: 70px !important;
                    }
                </style>
            `);
            // Ajoute la div
            $('body').prepend('<div class="christmas_garland"></div>');
        }
    }

    // EFFETS 
    const planningAmbiances = [
        { ambiance: 'neige', dates: ['01/12','02/12','03/12','04/12','05/12','06/12','07/12','08/12','09/12','10/12','11/12','12/12','13/12','14/12','15/12','16/12','17/12','18/12','19/12','20/12','21/12','22/12','23/12','24/12','25/12','26/12','27/12','28/12','29/12','30/12','31/12'], heureDebut: '', heureFin: '' },
        { ambiance: 'fete',  dates: ['01/01'], heureDebut: '', heureFin: '' }
        // Ajoutez des plannings en dessous,ne pas mettre deux ambiances le même jour
    ];

    const intensite = 'fort'; // leger ou modere ou fort

    let ambiance = null;
    let animationId = null;
    const $body = $('body');
    const canvas = $('<canvas id="ambiance-canvas"></canvas>').css({
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 9998 // juste en dessous de la guirlande (9999)
    }).appendTo($body);
    const ctx = canvas[0].getContext('2d');
    let w, h;

    const configVent = {
        leger:  { nb: 15, speedX: [0.2, 0.5], speedY: [0.5, 1],   interval: 60 },
        modere: { nb: 30, speedX: [0.5, 1.5], speedY: [0.8, 1.5], interval: 40 },
        fort:   { nb: 80, speedX: [1.5, 3],   speedY: [1.2, 2],   interval: 25 }
    };
    const config = configVent[intensite];

    const particles = [];
    let angle = 0;
    let lightningTimer = 0, lightningDuration = 0;
    let vibrationTimer = 0, vibrationIntensity = 0;
    let windOffsetX = 0;

    // Préchargement feuilles automne
    const leafImages = [];
    const leafSources = [
        'https://i.servimg.com/u/f38/11/01/36/00/pngwin83.png',
        'https://i.servimg.com/u/f38/11/01/36/00/pngwin84.png',
        'https://i.servimg.com/u/f38/11/01/36/00/pngwin85.png'
    ];
    leafSources.forEach(src => { const img = new Image(); img.src = src; leafImages.push(img); });

    function estDansPlageHoraire(debut, fin, dates = []) {
        const now = new Date();
        const aujourdHui = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

        if (dates.length && !dates.includes(aujourdHui)) return false;
        if (!debut || !fin) return true;

        const [hD, mD] = debut.split(':').map(Number);
        const [hF, mF] = fin.split(':').map(Number);
        const debutDate = new Date(now); debutDate.setHours(hD, mD, 0, 0);
        const finDate = new Date(now); finDate.setHours(hF, mF, 0, 0);

        return finDate <= debutDate ? now >= debutDate || now <= finDate : now >= debutDate && now <= finDate;
    }

    function getAmbianceActuelle() {
        for (const item of planningAmbiances) {
            if (estDansPlageHoraire(item.heureDebut, item.heureFin, item.dates)) {
                return item.ambiance;
            }
        }
        return null;
    }

    function resizeCanvas() { w = canvas[0].width = window.innerWidth; h = canvas[0].height = window.innerHeight; }

    function initParticles() {
        particles.length = 0;
        if (ambiance === 'neige') {
            for (let i = 0; i < config.nb; i++) particles.push({ x: Math.random()*w, y: Math.random()*h, r: Math.random()*3+1, d: Math.random()*config.nb });
        } else if (ambiance === 'fete') {
            const colors = ['#e91e63','#ffeb3b','#4caf50','#2196f3','#ff5722'];
            for (let i = 0; i < config.nb; i++) particles.push({
                x: Math.random()*w, y: Math.random()*h,
                size: Math.random()*8+4, color: colors[Math.floor(Math.random()*colors.length)],
                speedY: Math.random()*2+1, speedX: (Math.random()-0.5)*1.5,
                rotation: Math.random()*Math.PI*2, rotationSpeed: (Math.random()-0.5)*0.1
            });
        }
    }

    function draw() {
        ctx.clearRect(0,0,w,h);

        if (ambiance === 'neige') {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            particles.forEach(p => { ctx.moveTo(p.x,p.y); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); });
            ctx.fill();

            angle += 0.01;
            particles.forEach(p => {
                p.y += Math.cos(angle + p.d) + config.speedY[0];
                p.x += Math.sin(angle)*config.speedX[1] + windOffsetX;
                if (p.y > h) { p.y = -10; p.x = Math.random()*w; }
            });

        } else if (ambiance === 'fete') {
            particles.forEach(p => {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.4);
                ctx.restore();

                p.y += p.speedY;
                p.x += p.speedX + windOffsetX;
                p.rotation += p.rotationSpeed;
                if (p.y > h) { p.y = -10; p.x = Math.random()*w; p.rotation = Math.random()*Math.PI*2; }
                if (p.x > w) p.x = 0; if (p.x < 0) p.x = w;
            });
        }

        // Vibration pour orage
        if (vibrationTimer > 0) {
            const ox = (Math.random()-0.5)*vibrationIntensity;
            const oy = (Math.random()-0.5)*vibrationIntensity;
            $body.css('transform', `translate(${ox}px, ${oy}px)`);
            vibrationTimer--;
        } else $body.css('transform','');

        animationId = requestAnimationFrame(draw);
    }

    function setupCanvas() {
        $(window).on('resize', resizeCanvas);
        resizeCanvas();
        $(document).on('mousemove', e => {
            windOffsetX = ((e.clientX - window.innerWidth/2) / (window.innerWidth/2)) * 2;
        });
        initParticles();
    }

    function startAmbiance() { setupCanvas(); draw(); }
    function stopAmbiance() {
        if (animationId) cancelAnimationFrame(animationId);
        animationId = null;
        canvas.remove();
        $(window).off('resize', resizeCanvas);
        $(document).off('mousemove');
        $body.css({ transform: '' });
    }

    function checkEtLanceAmbiance() {
        const nouvelle = getAmbianceActuelle();
        if (nouvelle !== ambiance) {
            if (ambiance) stopAmbiance();
            ambiance = nouvelle;
            if (ambiance) startAmbiance();
        }
    }

    ajouterGuirlandeNoel();    
    checkEtLanceAmbiance();   
    setInterval(checkEtLanceAmbiance, 60000);

});
