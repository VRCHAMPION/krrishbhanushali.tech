
    (function () {
      // clock
      var clk = document.getElementById("clock");
      function tick() {
        var d = new Date();
        clk.textContent = d.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      }
      tick();
      setInterval(tick, 1000);

      // mobile menu
      var mb = document.getElementById("menuBtn"),
        nav = document.getElementById("nav");
      mb.addEventListener("click", function () {
        var o = nav.classList.toggle("open");
        mb.setAttribute("aria-expanded", o);
        mb.textContent = o ? "CLOSE" : "MENU";
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          nav.classList.remove("open");
          mb.setAttribute("aria-expanded", "false");
          mb.textContent = "MENU";
        }
      });

      // active nav
      var links = nav.querySelectorAll("a");
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(
          function (es) {
            es.forEach(function (e) {
              if (e.isIntersecting) {
                links.forEach(function (a) {
                  a.classList.toggle(
                    "on",
                    a.getAttribute("href") === "#" + e.target.id,
                  );
                });
              }
            });
          },
          { rootMargin: "-40% 0px -55% 0px" },
        );
        ["projects", "security", "skills", "awards", "contact"].forEach(
          function (id) {
            io.observe(document.getElementById(id));
          },
        );
      }

      // segmented bars
      function seg(id, n) {
        var el = document.getElementById(id),
          h = "";
        for (var i = 0; i < 20; i++)
          h += '<i class="' + (i < n ? "f" : "") + '"></i>';
        el.innerHTML = h;
      }
      seg("seg1", 20);
      // No unverified percentage is rendered for the in-progress path.

      // toast + copy
      var toast = document.getElementById("toast"),
        tt;
      function say(m) {
        toast.textContent = m;
        toast.classList.add("show");
        clearTimeout(tt);
        tt = setTimeout(function () {
          toast.classList.remove("show");
        }, 1800);
      }
      document.querySelectorAll("[data-copy]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-copy");
          if (navigator.clipboard) {
            navigator.clipboard.writeText(v).then(
              function () {
                b.textContent = "[copied]";
                say("Email copied");
                setTimeout(function () {
                  b.textContent = "[copy]";
                }, 1600);
              },
              function () {
                say(v);
              },
            );
          } else say(v);
        });
      });

      // terminal
      var out = document.getElementById("out"),
        inp = document.getElementById("cmd"),
        hist = [],
        hi = 0;
      var C = {
        help: "commands:\n  whoami    who this is\n  ls        list files\n  projects  what I have built\n  thm       TryHackMe stats\n  awards    competition results\n  skills    tech stack\n  contact   how to reach me\n  resume    open my résumé\n  sudo hire-me\n  clear     clear the screen\ntip: Ctrl+K opens the command palette",
        whoami:
          "Krrish Bhanushali: 3rd-year B.Tech Computer Engineering at K.J. Somaiya College of Engineering, Mumbai. Honours in Cyber Security & Forensics. CGPA 8.2/10, class of 2028.",
        projects:
          "[1] FileForensics file triage + forensic report (complete)\n[2] GST Scanner  AI invoice compliance checker (live)\n[3] HoneyLens    SSH honeypot + threat intel (complete)\n[4] Cineverse    movie discovery over TMDB (live)\nnext: ShadowAPI  API attack-surface discovery (building)",
        thm: "TryHackMe: previously recorded top 9% globally (not live)\nPre Security       ████████████████████ 100%\nCyber Security 101 In progress — preparing for SEC1\nCurrent focus: cryptography and password security\nProfile: https://tryhackme.com/p/krrishbhanushali26",
        awards:
          "SWOC   Season 7 contributor, Social Winter of Code\n1st    FTC Algo Trade Competition 2026\nGold   WorldQuant Brain (10,000+ alpha points, Oct 2026)\nTop9% TryHackMe, global (previously recorded)\n429th  TJCTF 2026 of 1,000+, Team VRCHAMPION\nCert   AWS Intro to IAM (Sep 2026)\nCert   TryHackMe Pre Security (Oct 2026)\nSim    Mastercard Cybersecurity, Forage (Oct 2026)\nSim    Deloitte Australia Cyber, Forage (Oct 2026)",
        skills:
          "lang:  C++, Python, JavaScript, TypeScript, Node.js, FastAPI, Express, Next.js, React\ndb:    PostgreSQL, Supabase, Neon\nsec:   Burp Suite, Nmap, Wireshark, NetworkMiner, Autopsy, FTK Imager, Cowrie\ntools: Linux, Git, Docker, AWS, Vercel, Netlify, Grafana, Power BI",
        ls: "projects/  security/  skills/  awards/  contact.txt  resume.pdf  motto.txt",
        "ls projects": "shadowapi/  honeylens/  fileforensics/  gst-invoice-scanner/  cineverse/",
        "cat motto.txt": '"I build backend systems, then try to break them."',
        "cat resume": "opening resume.pdf…",
        "sudo hire-me": "[sudo] password for recruiter: ********\naccess granted.\n> email krrishbhanushali26@gmail.com  (or type: contact)",
        sudo: "usage: sudo hire-me",
        uptime: "",
        contact:
          "email     krrishbhanushali26@gmail.com\nlinkedin  linkedin.com/in/krrish-bhanushali-8470a0321\ngithub    github.com/VRCHAMPION",
      };
      // TryHackMe: read only publicly available metrics; never send login cookies.
      // A blocked/CORS-limited endpoint is treated as unavailable, not bypassed.
      (function () {
        var status = document.getElementById("thm-status");
        var rankTag = document.getElementById("thm-rank-tag");
        if (!status || !rankTag) return;
        var cacheKey = "kb_thm_public_v1";
        var profile = "https://tryhackme.com/p/krrishbhanushali26";
        var endpoint = "https://tryhackme.com/api/v2/public-profile?username=krrishbhanushali26";
        var labels = {rank: "Global rank", rooms: "Completed rooms", badges: "Badges", streak: "Current streak", points: "Points"};
        function number(v, min, max) {
          if (typeof v === "string" && /^\d+(\.\d+)?$/.test(v)) v = Number(v);
          return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;
        }
        function metric(v, min) {
          var n = number(v, min, Number.MAX_SAFE_INTEGER);
          return Number.isSafeInteger(n) ? n : null;
        }
        function normalize(payload) {
          if (!payload || typeof payload !== "object" || payload.success === false) throw Error("Invalid public profile");
          var d = payload.data;
          if (!d || typeof d !== "object" || Array.isArray(d)) throw Error("Missing public profile");
          if (typeof d.username === "string" && d.username.toLowerCase() !== "krrishbhanushali26") throw Error("Profile mismatch");
          var stats = {
            rank: metric(d.rank, 1),
            rooms: metric(d.completedRoomsNumber, 0),
            badges: metric(d.badgesNumber, 0),
            streak: metric(d.currentStreak ?? d.streakDays ?? (typeof d.streak === "object" ? d.streak?.current : d.streak), 0),
            points: metric(d.totalPoints, 0),
            top: number(d.topPercentage, 0.000001, 100)
          };
          if (Object.keys(labels).every(function(k) { return stats[k] === null; })) throw Error("No public metrics");
          return stats;
        }
        function render(snapshot, fresh) {
          var stats = snapshot.stats;
          var lines = [];
          Object.keys(labels).forEach(function(k) {
            var el = document.querySelector('[data-thm-stat="' + k + '"]');
            var val = metric(stats[k], k === "rank" ? 1 : 0);
            var text = val === null ? "—" : (k === "rank" ? "#" : "") + val.toLocaleString("en-US") + (k === "streak" ? " days" : "");
            if (el) el.textContent = text;
            lines.push(labels[k] + ": " + (val === null ? "Not provided" : text));
          });
          var top = number(stats.top, 0.000001, 100);
          rankTag.textContent = top === null ? "PROFILE ↗" : "TOP " + top.toLocaleString("en-US", {maximumFractionDigits: 3}) + "% ↗";
          var checked = new Date(snapshot.checkedAt).toLocaleString();
          var note = (fresh ? "Public profile checked " : "Last successful check ") + checked + (fresh ? "" : " · cached");
          status.textContent = note;
          C.thm = "TryHackMe public profile\n" + lines.join("\n") + "\n" + note + "\nPre Security: complete\nCyber Security 101: in progress — preparing for SEC1\nProfile: " + profile;
        }
        var cached = null;
        try {
          var candidate = JSON.parse(localStorage.getItem(cacheKey) || "null");
          if (candidate && candidate.stats && typeof candidate.checkedAt === "string" && Number.isFinite(Date.parse(candidate.checkedAt)) && Date.parse(candidate.checkedAt) <= Date.now()) {
            cached = candidate;
            render(cached, false);
          }
        } catch (_) { cached = null; }
        // Cache successful fetches for 15 minutes to avoid excessive requests.
        if (cached && Date.now() - Date.parse(cached.checkedAt) < 15 * 60 * 1000) return;
        var controller = new AbortController();
        var timeout = setTimeout(function () { controller.abort(); }, 7000);
        fetch(endpoint, {credentials: "omit", cache: "no-store", signal: controller.signal, referrerPolicy: "no-referrer", headers: {"Accept": "application/json"}})
          .then(function (response) {
            if (!response.ok || !/json/i.test(response.headers.get("content-type") || "")) throw Error("Public API unavailable");
            return response.json();
          })
          .then(function (payload) {
            var snapshot = {stats: normalize(payload), checkedAt: new Date().toISOString()};
            render(snapshot, true);
            try { localStorage.setItem(cacheKey, JSON.stringify(snapshot)); } catch (_) {}
          })
          .catch(function () {
            if (cached) {
              status.textContent += " · live refresh unavailable";
              C.thm += "\nLive refresh unavailable; displaying cached values.";
            } else {
              status.textContent = "Live stats unavailable. Open the public profile for current figures.";
              C.thm = "TryHackMe: live stats unavailable\nPreviously recorded: top 9% (14 Nov 2026)\nPre Security: complete\nCyber Security 101: in progress — preparing for SEC1\nProfile: " + profile;
            }
          })
          .finally(function () { clearTimeout(timeout); });
      })();
      var JUMP = {
        projects: "projects",
        thm: "security",
        awards: "awards",
        skills: "skills",
        contact: "contact",
      };
      function line(cls, txt, tag) {
        var e = document.createElement(tag || "p");
        if (cls) e.className = cls;
        e.textContent = txt;
        out.appendChild(e);
      }
      function run(raw) {
        var t = raw.trim(),
          full = t.toLowerCase().replace(/\s+/g, " "),
          w = Object.prototype.hasOwnProperty.call(C, full) ? full : t.split(/\s+/)[0].toLowerCase();
        if (w === "clear") {
          out.innerHTML = "";
          return;
        }
        line("", "$ " + raw);
        if (!t) return;
        hist.push(t);
        hi = hist.length;
        if (w === "uptime") {
          line("", "up " + upStr() + " · load avg 0.42 0.37 0.31");
        } else if (w === "resume" || w === "cat resume") {
          line("dim", "opening resume.pdf…");
          window.open("resume.pdf", "_blank", "noopener");
        } else if (Object.prototype.hasOwnProperty.call(C, w)) {
          line("", C[w], "pre");
        } else line("dim", w + ': command not found. try "help"');
        out.scrollTop = out.scrollHeight;
      }
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          run(inp.value);
          inp.value = "";
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (hi > 0) inp.value = hist[--hi];
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          hi = Math.min(hi + 1, hist.length);
          inp.value = hist[hi] || "";
        } else if (e.key === "Tab" && inp.value) {
          var m = Object.keys(C)
            .concat(["clear", "resume"])
            .filter(function (k) {
              return k.indexOf(inp.value.toLowerCase()) === 0;
            });
          if (m.length === 1) {
            e.preventDefault();
            inp.value = m[0];
          }
        }
      });
      document.querySelectorAll("[data-cmd]").forEach(function (b) {
        b.addEventListener("click", function () {
          run(b.getAttribute("data-cmd"));
        });
      });
      // ---- uptime (since site launch)
      var LAUNCH = new Date("2026-10-08T00:00:00+05:30");
      function upStr() {
        var ms = Date.now() - LAUNCH, d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
        return d + "d " + h + "h " + m + "m";
      }
      var upEl = document.getElementById("uptime");
      function upd() { upEl.textContent = "uptime " + upStr(); }
      upd(); setInterval(upd, 60000);

      // ---- visitor counter (once per browser session)
      var vEl = document.getElementById("visits");
      var vKey = "kb_counted", vUrl = "https://abacus.jasoncameron.dev/" + (sessionStorage.getItem(vKey) ? "get" : "hit") + "/krrishbhanushali-tech/visits";
      fetch(vUrl).then(function (r) { return r.json(); }).then(function (j) {
        if (typeof j.value === "number") { vEl.textContent = "visitors " + j.value.toLocaleString(); sessionStorage.setItem(vKey, "1"); }
      }).catch(function () { vEl.textContent = "visitors n/a"; });

      // ---- command palette (Ctrl/Cmd+K)
      var pal = document.getElementById("pal"), pin = document.getElementById("palIn"), pl = document.getElementById("palList"), sel = 0, cur = [];
      function go(id) { return function () { document.getElementById(id).scrollIntoView({ behavior: "smooth" }); }; }
      function op(u) { return function () { window.open(u, "_blank", "noopener"); }; }
      var ITEMS = [
        ["projects", "jump", go("projects")], ["security / thm", "jump", go("security")], ["skills", "jump", go("skills")],
        ["awards", "jump", go("awards")], ["contact", "jump", go("contact")], ["resume.pdf", "open", op("resume.pdf")],
        ["github", "open", op("https://github.com/VRCHAMPION")], ["linkedin", "open", op("https://www.linkedin.com/in/krrish-bhanushali-8470a0321")],
        ["gst invoice scanner", "live", op("https://gst-invoice-scanner.vercel.app")], ["honeylens repo", "open", op("https://github.com/VRCHAMPION/honeylens")], ["fileforensics repo", "open", op("https://github.com/VRCHAMPION/Fileforensics-")],
        ["email me", "mail", function () { location.href = "mailto:krrishbhanushali26@gmail.com"; }],
        ["sudo hire-me", "run", function () { go("top")(); run("sudo hire-me"); }]
      ];
      function draw() {
        var q = pin.value.trim().toLowerCase();
        cur = ITEMS.filter(function (i) { return !q || i[0].indexOf(q) > -1; });
        sel = Math.min(sel, Math.max(cur.length - 1, 0));
        pl.innerHTML = cur.length ? "" : '<li><span>no match</span></li>';
        cur.forEach(function (i, k) {
          var li = document.createElement("li"); li.setAttribute("role", "option");
          li.id = "pal-option-" + k;
          li.setAttribute("aria-selected", String(k === sel));
          if (k === sel) li.className = "sel";
          li.innerHTML = "<span></span><small></small>"; li.firstChild.textContent = i[0]; li.lastChild.textContent = i[1];
          li.addEventListener("click", function () { closeP(); i[2](); });
          pl.appendChild(li);
        });
        if (cur.length) pin.setAttribute("aria-activedescendant", "pal-option-" + sel);
        else pin.removeAttribute("aria-activedescendant");
      }
      var paletteOpener;
      var paletteClose = document.getElementById("palClose");
      function openP() {
        paletteOpener = document.activeElement;
        pal.hidden = false;
        pin.value = "";
        sel = 0;
        draw();
        pin.focus();
      }
      function closeP() {
        pal.hidden = true;
        if (paletteOpener) paletteOpener.focus();
      }
      paletteClose.addEventListener("click", closeP);
      document.getElementById("palBtn").addEventListener("click", openP);
      pal.addEventListener("click", function (e) { if (e.target === pal) closeP(); });
      pin.addEventListener("input", function () { sel = 0; draw(); });
      document.addEventListener("keydown", function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? openP() : closeP(); return; }
        if (pal.hidden) return;
        if (e.key === "Tab") {
          e.preventDefault();
          (document.activeElement === pin ? paletteClose : pin).focus();
        }
        else if (e.key === "Escape") { e.preventDefault(); closeP(); }
        else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % (cur.length || 1); draw(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + cur.length) % (cur.length || 1); draw(); }
        else if (e.key === "Enter" && document.activeElement === pin && cur[sel]) { e.preventDefault(); var f = cur[sel][2]; closeP(); f(); }
      });

      document.querySelectorAll("[popover]").forEach(function (popup) {
        popup.addEventListener("toggle", function (event) {
          if (event.newState === "open") popup.querySelector("button").focus();
        });
      });

      // ---- boot sequence (first visit per session, skippable)
      var boot = document.getElementById("boot"), bt = document.getElementById("bootTxt");
      var rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!rm && !sessionStorage.getItem("kb_booted")) {
        sessionStorage.setItem("kb_booted", "1");
        var L = ["KB-OS 2.4 (tty1)", "[ OK ] mounted /home/krrish", "[ OK ] started shadowapi.service (dev)", "[ OK ] reached target portfolio.target", "", "krrish@kb login: guest"];
        boot.classList.add("on"); var k = 0, done = false;
        function end() { if (done) return; done = true; boot.classList.add("off"); setTimeout(function () { boot.classList.remove("on", "off"); }, 260); }
        (function nx() { if (done) return; if (k < L.length) { bt.textContent += L[k++] + "\n"; setTimeout(nx, 130); } else setTimeout(end, 250); })();
        ["keydown", "click", "touchstart"].forEach(function (ev) { boot.addEventListener(ev, end); document.addEventListener(ev, end, { once: true }); });
      }
    })();
