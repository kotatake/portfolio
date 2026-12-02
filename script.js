document.addEventListener('DOMContentLoaded', () => {
  // 1. ゲージのアニメーション設定
  const progressBars = document.querySelectorAll('.progress-inner');
  const barOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const animateProgress = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const level = bar.getAttribute('data-level');
        bar.style.width = level;
        observer.unobserve(bar);
      }
    });
  };

  const barObserver = new IntersectionObserver(animateProgress, barOptions);
  progressBars.forEach(bar => barObserver.observe(bar));


  // 2. スクロールフェードインのアニメーション設定
  // フェードインさせたい要素を自動でターゲットに指定
  const fadeTargets = document.querySelectorAll('#about > div, .skill-category, .work, .career-item');
  
  fadeTargets.forEach(el => {
    el.classList.add('fade-in-el'); // CSSの初期状態クラスを付与
  });

  const fadeOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px', // 画面の下端より少し手前で発火させる
    threshold: 0.1
  };

  const animateFade = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  };

  const fadeObserver = new IntersectionObserver(animateFade, fadeOptions);
  fadeTargets.forEach(target => fadeObserver.observe(target));


  // 3. 背景動画をスクロール量に合わせてコマ送り
  const bgVideo = document.querySelector('.bg-video');
  if (bgVideo) {
    // SP用の動画が指定されていれば差し替え
    const spSrc = bgVideo.dataset.spSrc;
    if (spSrc && window.matchMedia('(max-width: 768px)').matches) {
      const pcSrc = bgVideo.getAttribute('src');
      bgVideo.addEventListener('error', () => {
        bgVideo.src = pcSrc; // SP用が無ければPC用に戻す
      }, { once: true });
      bgVideo.src = spSrc;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;

    const getProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    };

    const tick = () => {
      if (bgVideo.duration) {
        const target = getProgress() * bgVideo.duration;
        current += (target - current) * 0.12; // 慣性をつけて滑らかに追従
        if (Math.abs(bgVideo.currentTime - current) > 1 / 60) {
          bgVideo.currentTime = current;
        }
      }
      requestAnimationFrame(tick);
    };

    if (!reduceMotion) {
      // iOSでシークを有効にするため一度だけ再生→停止
      bgVideo.addEventListener('loadedmetadata', () => {
        const p = bgVideo.play();
        if (p) p.then(() => bgVideo.pause()).catch(() => {});
      }, { once: true });
      requestAnimationFrame(tick);
    }
  }
});