    (() => {
      const TOTAL = 5;
      const phases = [
        { name: 'Inspire', detail: 'suavemente pelo nariz', duration: 4000, className: 'is-inhaling', frequency: 523.25 },
        { name: 'Expire', detail: 'devagar pela boca, sem esforço', duration: 6000, className: 'is-exhaling', frequency: 392 }
      ];
      const visual = document.querySelector('#visual');
      const startButton = document.querySelector('#start');
      const orbButton = document.querySelector('#orb-start');
      const soundButton = document.querySelector('#sound');
      const soundLabel = document.querySelector('#sound-label');
      const phaseName = document.querySelector('#phase-name');
      const phaseDetail = document.querySelector('#phase-detail');
      const countLabel = document.querySelector('#cycle-count');
      const announcement = document.querySelector('#announcement');
      const progress = document.querySelector('#progress');
      let running = false;
      let soundOn = true;
      let cycle = 0;
      let timer;
      let audio;

      function drawProgress() {
        progress.replaceChildren(...Array.from({ length: TOTAL }, (_, index) => {
          const segment = document.createElement('i');
          if (!running && cycle >= TOTAL || index < cycle - 1) segment.className = 'done';
          else if (index === cycle - 1 && running) segment.className = 'current';
          return segment;
        }));
      }

      function tone(frequency) {
        if (!soundOn) return;
        try {
          audio ||= new (window.AudioContext || window.webkitAudioContext)();
          if (audio.state === 'suspended') audio.resume();
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(0.0001, audio.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.075, audio.currentTime + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.85);
          oscillator.connect(gain);
          gain.connect(audio.destination);
          oscillator.start();
          oscillator.stop(audio.currentTime + 0.9);
        } catch (_) { /* O exercício continua mesmo se o navegador não oferecer áudio. */ }
      }

      function show(phase, withTone = true) {
        visual.style.setProperty('--phase-duration', `${phase.duration}ms`);
        visual.classList.remove('is-idle', 'is-inhaling', 'is-exhaling');
        visual.classList.add(phase.className);
        phaseName.textContent = phase.name;
        phaseDetail.textContent = phase.detail;
        announcement.textContent = `${phase.name}, ${phase.duration / 1000} segundos. ${phase.detail}.`;
        if (withTone) tone(phase.frequency);
      }

      function finish() {
        running = false;
        clearTimeout(timer);
        cycle = TOTAL;
        visual.classList.remove('is-inhaling', 'is-exhaling');
        visual.classList.add('is-idle');
        phaseName.textContent = 'Muito bem.';
        phaseDetail.textContent = 'Volte ao seu ritmo natural';
        announcement.textContent = 'Exercício concluído. Volte ao seu ritmo natural.';
        startButton.textContent = 'Fazer novamente';
        orbButton.disabled = false;
        orbButton.setAttribute('aria-label', 'Fazer novamente');
        countLabel.textContent = '5 ciclos concluídos';
        drawProgress();
      }

      function runPhase(index) {
        if (!running) return;
        if (index === 0 && cycle >= TOTAL) return finish();
        if (index === 0) cycle++;
        drawProgress();
        const phase = phases[index];
        show(phase);
        timer = setTimeout(() => runPhase(index === 0 ? 1 : 0), phase.duration);
      }

      startButton.addEventListener('click', () => {
        if (running) {
          running = false;
          clearTimeout(timer);
          cycle = 0;
          visual.classList.remove('is-inhaling', 'is-exhaling');
          visual.classList.add('is-idle');
          phaseName.textContent = 'Tudo bem.';
          phaseDetail.textContent = 'Respire no seu ritmo';
          announcement.textContent = 'Exercício interrompido. Você pode começar novamente quando quiser.';
          startButton.textContent = 'Começar exercício';
          orbButton.disabled = false;
          orbButton.setAttribute('aria-label', 'Começar exercício');
          countLabel.textContent = `${TOTAL} ciclos · cerca de 50 s`;
          drawProgress();
          return;
        }
        if (cycle >= TOTAL) cycle = 0;
        running = true;
        countLabel.textContent = `${TOTAL} ciclos · cerca de 50 s`;
        startButton.textContent = 'Encerrar exercício';
        orbButton.disabled = true;
        orbButton.setAttribute('aria-label', 'Exercício em andamento');
        runPhase(0);
      });

      orbButton.addEventListener('click', () => startButton.click());

      soundButton.addEventListener('click', () => {
        soundOn = !soundOn;
        soundButton.setAttribute('aria-pressed', String(soundOn));
        soundButton.setAttribute('aria-label', soundOn ? 'Som ligado' : 'Som desligado');
        soundLabel.textContent = soundOn ? 'Som ligado' : 'Som desligado';
        soundButton.querySelector('.sound-icon').textContent = soundOn ? '♫' : '♪̸';
        if (soundOn && running) tone(523.25);
      });

      drawProgress();
    })();
