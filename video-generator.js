(() => {
  "use strict";
  const width = 1280;
  const height = 720;
  const colors = ["#07111f", "#101844", "#153054", "#101844"];

  function plain(text) {
    return String(text || "").replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\s{0,3}#{1,6}\s*/gm, "").replace(/^\s*[-*+]\s*/gm, "").replace(/[`*_>#]/g, "").replace(/\s+/g, " ").trim();
  }

  function scenes(repo) {
    const blocks = String(repo.readme || "").split(/\n\s*\n/).map((part) => plain(part)).filter((part) => part.length > 45);
    const summary = repo.summary || repo.description || blocks[0] || "A project by Sudhanshu Bhardwaj.";
    const details = blocks.filter((part) => part !== summary).slice(0, 2);
    const skills = [repo.language, ...(repo.topics || [])].filter(Boolean).join(" · ");
    return [
      { label: "PROJECT OVERVIEW", title: repo.name, body: summary },
      { label: "WHAT IT DOES", title: "Built for real workflows", body: details[0] || "Explore the code, product decisions, and project notes in the repository." },
      { label: "TOOLS & IDEAS", title: skills || "Thoughtful product craft", body: details[1] || "Designed and developed by Sudhanshu Bhardwaj." },
      { label: "EXPLORE THE PROJECT", title: repo.name, body: `Find the source and more details at ${repo.html_url || repo.full_name}.` }
    ];
  }

  function wrap(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && line) { lines.push(line); line = word; }
      else line = candidate;
    }
    if (line) lines.push(line);
    return lines;
  }

  function draw(canvas, repo, sceneIndex, progress = 0) {
    const ctx = canvas.getContext("2d");
    const sceneList = scenes(repo);
    const scene = sceneList[sceneIndex % sceneList.length];
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, colors[sceneIndex % colors.length]);
    gradient.addColorStop(1, "#050a18");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * .78, height * .25, 20, width * .78, height * .25, 500);
    glow.addColorStop(0, "rgba(88,228,255,.25)"); glow.addColorStop(1, "rgba(88,228,255,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(88,228,255,.8)"; ctx.fillRect(88, 90, 58, 5);
    ctx.fillStyle = "#a9b8d2"; ctx.font = "700 18px Arial"; ctx.letterSpacing = "4px"; ctx.fillText(scene.label, 88, 140);
    const fontSize = scene.title.length > 28 ? 58 : 76;
    ctx.fillStyle = "#f1f6ff"; ctx.font = `800 ${fontSize}px Arial`; ctx.letterSpacing = "-2px";
    const titleLines = wrap(ctx, scene.title, 1030).slice(0, 2);
    titleLines.forEach((line, index) => ctx.fillText(line, 88, 260 + index * 88));
    ctx.fillStyle = "#c1cde2"; ctx.font = "30px Arial"; ctx.letterSpacing = "0px";
    const bodyLines = wrap(ctx, scene.body, 1000).slice(0, 5);
    bodyLines.forEach((line, index) => ctx.fillText(line, 92, 390 + index * 44));
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(88, 638, 1104, 3);
    ctx.fillStyle = "#58e4ff"; ctx.fillRect(88, 638, Math.max(18, 1104 * progress), 3);
    ctx.fillStyle = "#8394b3"; ctx.font = "18px Arial"; ctx.fillText("SUDHANSHU BHARDWAJ  ·  PROJECT STORIES", 88, 680);
    ctx.fillStyle = "#dbe6fb"; ctx.textAlign = "right"; ctx.fillText(`${String(sceneIndex + 1).padStart(2, "0")} / ${sceneList.length}`, 1192, 680); ctx.textAlign = "left";
  }

  function preview(canvas, repo) { draw(canvas, repo, 0, .25); }

  function create(canvas, repo) {
    if (!canvas.captureStream || typeof MediaRecorder === "undefined") return Promise.reject(new Error("This browser cannot export animated WebM video."));
    const supported = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((type) => MediaRecorder.isTypeSupported(type));
    if (!supported) return Promise.reject(new Error("WebM recording is not supported in this browser."));
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType: supported, videoBitsPerSecond: 2500000 });
    const chunks = [];
    const sceneList = scenes(repo);
    return new Promise((resolve, reject) => {
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => reject(new Error("The browser could not create this video."));
      recorder.onstop = () => { stream.getTracks().forEach((track) => track.stop()); resolve(new Blob(chunks, { type: supported })); };
      const started = performance.now();
      const sceneDuration = 2400;
      const render = (now) => {
        const elapsed = now - started;
        const index = Math.min(sceneList.length - 1, Math.floor(elapsed / sceneDuration));
        draw(canvas, repo, index, Math.min(1, elapsed / (sceneDuration * sceneList.length)));
        if (elapsed < sceneDuration * sceneList.length) requestAnimationFrame(render);
        else recorder.stop();
      };
      recorder.start();
      requestAnimationFrame(render);
    });
  }

  window.ProjectVideo = { preview, create };
})();
