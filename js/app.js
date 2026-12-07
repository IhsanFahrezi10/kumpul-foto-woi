(() => {
  // =========================================================================
  // KONFIGURASI SUPABASE (Ganti 2 baris di bawah dengan API Key kamu)
  // =========================================================================
  const SUPABASE_URL = "https://iilajbzglznmnjkyjvqi.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlpbGFqYnpnbHpubW5qa3lqdnFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MDgwMzIsImV4cCI6MjExMjE4NDAzMn0.mniMqBQAwCGDSYC2d4rbULZifImUe-NxfPNC6REHMCM";
  const BUCKET_NAME = "cinn-photos";
  const TABLE_NAME = "cinn_drops";
  const ADMIN_PIN = "maklogaming";

  const isConfigured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("MASUKKAN_") && SUPABASE_ANON_KEY.length > 20 && !SUPABASE_ANON_KEY.includes("MASUKKAN_");

  const sb = isConfigured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

  const STAR_LABELS = {
    0: { title: "UNRATED", badge: "bg-[#141618]/90 text-[#9CA3AF] border border-[#363B44]" },
    1: { title: "1⭐ OOF // KENA NERF", badge: "bg-[#E2231A]/25 text-[#FF8A80] border border-[#E2231A]/60" },
    2: { title: "2⭐ NPC VIBE", badge: "bg-orange-500/20 text-orange-300 border border-orange-500/50" },
    3: { title: "3⭐ LAYAK SPAWN", badge: "bg-[#00A2FF]/20 text-[#80D8FF] border border-[#00A2FF]/50" },
    4: { title: "4⭐ PRO PLAYER", badge: "bg-[#00B06F]/20 text-[#69F0AE] border border-[#00B06F]/50" },
    5: { title: "5⭐ MYTHIC LIMITED", badge: "bg-[#F5CD30]/25 text-[#FFE57F] border border-[#F5CD30]/70" },
  };

  const PLATFORM_META = {
    tiktok: {
      label: "TikTok",
      pillClass: "selected-tiktok",
      svg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>',
    },
    ig: {
      label: "Instagram",
      pillClass: "selected-ig",
      svg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
    },
    wa: {
      label: "WhatsApp",
      pillClass: "selected-wa",
      svg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    },
    gatekeep: {
      label: "Simpan Galeri",
      pillClass: "selected-gatekeep",
      svg: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>',
    },
  };

  const QUICK_COMMENTS = ["Fix wajib post IG!", "Cocok buat JJ TikTok", "Lighting-nya menang banyak", "Buat SW WA cakep ini", "Agak blur dikit, skip dulu"];

  const NOOB_LINES = ["Halo Cinn! 👋", "mehh upload cepatt!", "Drop yang paling kece!", "Admin lagi mantau 👀", "Gas setor semua!"];

  const BUDDY_LINES = ["5⭐ = Mythic!", "IG / TikTok / WA?", "Ayo isi Backpack!", "Cakep semua nih ✨", "Noob lagi patroli~"];

  let photos = [];
  let adminUnlocked = false;
  let adminFilter = "all";
  let isUploading = false;
  let noobLineIdx = 0;
  let buddyLineIdx = 0;
  const commentTimers = {};

  const tabCinn = document.getElementById("tab-cinn");
  const tabAdmin = document.getElementById("tab-admin");
  const viewCinn = document.getElementById("view-cinn");
  const viewAdmin = document.getElementById("view-admin");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const cinnGrid = document.getElementById("cinn-grid");
  const cinnEmpty = document.getElementById("cinn-empty");
  const cinnCount = document.getElementById("cinn-count");
  const adminLock = document.getElementById("admin-lock");
  const adminWorkspace = document.getElementById("admin-workspace");
  const adminGrid = document.getElementById("admin-grid");
  const adminEmpty = document.getElementById("admin-empty");

  function setSyncStatus(state, label) {
    const dot = document.getElementById("sync-dot");
    const text = document.getElementById("sync-text");
    const mobile = document.getElementById("mobile-sync-status");

    if (text) text.textContent = label;
    if (mobile) mobile.textContent = `● ${label}`;

    if (state === "live") {
      if (dot) dot.className = "w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse";
      if (mobile) mobile.className = "font-mono text-[10px] sm:text-[11px] text-[#4ADE80]";
    } else if (state === "warn") {
      if (dot) dot.className = "w-1.5 h-1.5 rounded-full bg-[#F5CD30]";
      if (mobile) mobile.className = "font-mono text-[10px] sm:text-[11px] text-[#F5CD30]";
    } else {
      if (dot) dot.className = "w-1.5 h-1.5 rounded-full bg-[#FF6B6B]";
      if (mobile) mobile.className = "font-mono text-[10px] sm:text-[11px] text-[#FF6B6B]";
    }
  }

  function showToast(icon, msg) {
    const toast = document.getElementById("toast");
    document.getElementById("toast-icon").textContent = icon;
    document.getElementById("toast-msg").textContent = msg;
    toast.classList.remove("translate-y-28", "opacity-0");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.add("translate-y-28", "opacity-0");
    }, 2800);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function triggerAvatarJump(el) {
    if (!el) return;
    el.classList.remove("avatar-jumping");
    void el.offsetWidth;
    el.classList.add("avatar-jumping");
  }

  // Compress image into a lightweight JPEG Blob for fast mobile upload
  function compressImageToBlob(file, maxDim = 1280, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) resolve(blob);
              else reject(new Error("Gagal mengompres gambar"));
            },
            "image/jpeg",
            quality,
          );
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function fetchInitialPhotos() {
    if (!sb) {
      setSyncStatus("warn", "SUPABASE KEY BELUM DIISI");
      return;
    }

    const { data, error } = await sb.from(TABLE_NAME).select("*").order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setSyncStatus("err", "DB ERROR");
      showToast("!", "Gagal memuat data dari Supabase. Cek SQL Policy!");
      return;
    }

    photos = data || [];
    renderAll();
  }

  function subscribeRealtime() {
    if (!sb) return;

    sb.channel("cinn-drops-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: TABLE_NAME }, (payload) => {
        if (payload.eventType === "INSERT") {
          const incoming = payload.new;
          if (!photos.some((p) => p.id === incoming.id)) {
            photos.unshift(incoming);
            BloxSFX.pop();
            triggerAvatarJump(document.getElementById("avatar-noob-walker"));
            renderAll();
            showToast("+", `Foto baru masuk: ${incoming.name}`);
          }
        } else if (payload.eventType === "UPDATE") {
          const updated = payload.new;
          const idx = photos.findIndex((p) => p.id === updated.id);
          if (idx !== -1) {
            photos[idx] = updated;
            updateHUD();
            renderCinnGrid();

            // Hindari reset input jika Admin sedang mengetik komentar di kartu ini
            const activeEl = document.activeElement;
            const isTypingHere = activeEl && activeEl.dataset && activeEl.dataset.commentId === updated.id;
            if (!isTypingHere) {
              renderAdminGrid();
            }
          }
        } else if (payload.eventType === "DELETE") {
          const deletedId = payload.old.id;
          if (photos.some((p) => p.id === deletedId)) {
            photos = photos.filter((p) => p.id !== deletedId);
            renderAll();
          }
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setSyncStatus("live", "CLOUD SYNC: LIVE");
        } else if (status === "CHANNEL_ERROR") {
          setSyncStatus("err", "REALTIME DISCONNECTED");
        }
      });
  }

  async function handleFiles(fileList) {
    if (!sb) {
      showToast("!", "Isi SUPABASE_URL & ANON_KEY di js/app.js dulu ya!");
      return;
    }
    if (isUploading) return;

    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!validFiles.length) {
      showToast("!", "Pilih file gambar dulu ya, Cinn!");
      return;
    }

    isUploading = true;
    const dzTitle = document.getElementById("dropzone-title");
    const origTitle = dzTitle.textContent;
    let uploadedCount = 0;

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      dzTitle.textContent = `Uploading ${i + 1} / ${validFiles.length}...`;

      try {
        const blob = await compressImageToBlob(file);
        const id = "p_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        const assetCode = Math.floor(100000 + Math.random() * 900000);
        const storagePath = `drops/${id}.jpg`;

        const { error: uploadErr } = await sb.storage.from(BUCKET_NAME).upload(storagePath, blob, { contentType: "image/jpeg", upsert: false });

        if (uploadErr) throw uploadErr;

        const { data: pubData } = sb.storage.from(BUCKET_NAME).getPublicUrl(storagePath);

        const newRow = {
          id,
          asset_code: assetCode,
          name: file.name,
          image_url: pubData.publicUrl,
          storage_path: storagePath,
          rating: 0,
          platforms: [],
          comment: "",
        };

        const { data: inserted, error: insertErr } = await sb.from(TABLE_NAME).insert(newRow).select().single();

        if (insertErr) throw insertErr;

        if (!photos.some((p) => p.id === inserted.id)) {
          photos.unshift(inserted);
        }
        uploadedCount++;
        renderAll();
      } catch (err) {
        console.error("Upload failed:", err);
        const reason = err?.message || err?.error_description || "Cek Console F12";
        showToast("×", `Gagal: ${reason}`);
      }
    }

    isUploading = false;
    dzTitle.textContent = origTitle;

    if (uploadedCount > 0) {
      BloxSFX.pop();
      triggerAvatarJump(document.getElementById("avatar-noob-walker"));
      triggerAvatarJump(document.getElementById("avatar-cap-buddy"));
      const noobBubble = document.getElementById("noob-bubble");
      if (noobBubble) noobBubble.textContent = `+${uploadedCount} Foto Masuk! 🎉`;
      showToast("✓", `${uploadedCount} foto terkirim ke Admin!`);
    }
  }

  async function deletePhoto(id) {
    const target = photos.find((p) => p.id === id);
    if (!target || !sb) return;

    BloxSFX.oof();
    photos = photos.filter((p) => p.id !== id);
    renderAll();
    showToast("−", "Menghapus foto...");

    if (target.storage_path) {
      await sb.storage.from(BUCKET_NAME).remove([target.storage_path]);
    }
    await sb.from(TABLE_NAME).delete().eq("id", id);
  }

  async function updatePhotoField(id, patch) {
    const idx = photos.findIndex((p) => p.id === id);
    if (idx === -1 || !sb) return;

    photos[idx] = { ...photos[idx], ...patch };
    updateHUD();
    renderCinnGrid();

    const { error } = await sb.from(TABLE_NAME).update(patch).eq("id", id);
    if (error) {
      console.error("Update error:", error);
      showToast("!", "Gagal menyimpan perubahan ke cloud");
    }
  }

  function updateHUD() {
    const total = photos.length;
    const rated = photos.filter((p) => p.rating > 0).length;
    const mythic = photos.filter((p) => p.rating === 5).length;
    const aura = photos.reduce((acc, p) => acc + p.rating * 100 + 25, 0);

    document.getElementById("stat-total").textContent = `${total} Foto`;
    document.getElementById("stat-rated").textContent = `${rated} / ${total}`;
    document.getElementById("stat-mythic").textContent = `${mythic} Foto`;
    document.getElementById("stat-aura").textContent = `${aura} R$`;
    cinnCount.textContent = total;
  }

  function openLightbox(photoId) {
    const item = photos.find((p) => p.id === photoId);
    if (!item) return;
    BloxSFX.click();
    const modal = document.getElementById("lightbox-modal");
    document.getElementById("lb-title").textContent = `rbxassetid://${item.asset_code || "000000"} // ${item.name}`;
    document.getElementById("lb-img").src = item.image_url;

    const meta = STAR_LABELS[item.rating] || STAR_LABELS[0];
    const plats = (item.platforms || []).length ? item.platforms.map((k) => PLATFORM_META[k]?.label || k).join(" • ") : "Belum ada tag sosmed";

    document.getElementById("lb-meta").innerHTML = `
      <span class="px-2.5 py-1 rounded font-roblox text-[11px] font-extrabold ${meta.badge}">${meta.title}</span>
      <span class="font-mono text-[#CED4DA]">Platform: <strong class="text-white">${escapeHTML(plats)}</strong></span>
    `;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function renderCinnGrid() {
    if (!photos.length) {
      cinnEmpty.classList.remove("hidden");
      cinnGrid.innerHTML = "";
      return;
    }
    cinnEmpty.classList.add("hidden");

    cinnGrid.innerHTML = photos
      .map((p, idx) => {
        const meta = STAR_LABELS[p.rating] || STAR_LABELS[0];
        const isMythic = p.rating === 5;
        const slotNumber = photos.length - idx;
        const plats = Array.isArray(p.platforms) ? p.platforms : [];

        const starsHtml = [1, 2, 3, 4, 5].map((n) => `<span class="${n <= p.rating ? "text-[#F5CD30]" : "text-[#495057]"} text-base leading-none">★</span>`).join("");

        const platformsHtml = plats.length
          ? plats
              .map((key) => {
                const pm = PLATFORM_META[key];
                return pm ? `<span class="platform-pill ${pm.pillClass} px-2.5 py-1 rounded-lg text-xs font-roblox font-bold inline-flex items-center gap-1.5">${pm.svg}<span>${pm.label}</span></span>` : "";
              })
              .join("")
          : `<span class="text-xs text-[#9CA3AF] italic">Menunggu pilihan platform dari Admin...</span>`;

        return `
        <article class="brick-card ${isMythic ? "mythic-card" : ""} overflow-hidden flex flex-col animate-pop">
          <div class="relative aspect-[4/3] bg-[#121417] overflow-hidden group cursor-zoom-in" data-preview="${p.id}">
            <img src="${p.image_url}" alt="${escapeHTML(p.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            
            <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#121417]/90 border border-[#454B54] font-mono text-[11px] font-bold text-white shadow">
              [${slotNumber}]
            </span>

            <button data-del="${p.id}" title="Hapus Foto" class="btn-delete absolute top-2.5 right-2.5 w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#E2231A] active:bg-[#FF3B30] border-b-2 border-[#8F110B] text-white font-roblox text-xs font-black flex items-center justify-center opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition shadow">
              ✕
            </button>

            <span class="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-roblox font-extrabold tracking-wide backdrop-blur-md ${meta.badge}">
              ${meta.title}
            </span>
          </div>

          <div class="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
            <div>
              <div class="flex items-center justify-between gap-2">
                <p class="text-xs font-mono text-[#9CA3AF] truncate">${escapeHTML(p.name)}</p>
                <div class="tracking-tight shrink-0">${starsHtml}</div>
              </div>

              <div class="mt-2.5 flex flex-wrap gap-1.5">
                ${platformsHtml}
              </div>
            </div>

            ${
              p.comment
                ? `<div class="roblox-chat-box p-2.5 rounded-lg text-xs text-white">
                     <span class="font-roblox font-extrabold text-[#00A2FF]">[Admin]:</span> "${escapeHTML(p.comment)}"
                   </div>`
                : ""
            }
          </div>
        </article>`;
      })
      .join("");
  }

  function renderAdminGrid() {
    const filtered = photos.filter((p) => {
      const plats = Array.isArray(p.platforms) ? p.platforms : [];
      if (adminFilter === "unrated") return p.rating === 0;
      if (["tiktok", "ig", "wa"].includes(adminFilter)) return plats.includes(adminFilter);
      return true;
    });

    if (!filtered.length) {
      adminEmpty.classList.remove("hidden");
      adminGrid.innerHTML = "";
      return;
    }
    adminEmpty.classList.add("hidden");

    adminGrid.innerHTML = filtered
      .map((p, idx) => {
        const meta = STAR_LABELS[p.rating] || STAR_LABELS[0];
        const isMythic = p.rating === 5;
        const plats = Array.isArray(p.platforms) ? p.platforms : [];

        const starButtons = [1, 2, 3, 4, 5]
          .map(
            (n) => `
            <button data-rate-id="${p.id}" data-rate-val="${n}" class="star-btn p-1 text-3xl sm:text-2xl leading-none ${
              n <= p.rating ? "text-[#F5CD30] drop-shadow-[0_0_6px_rgba(245,205,48,0.55)]" : "text-[#495057] hover:text-[#FFE054]"
            }" title="Kasih ${n} Bintang">★</button>`,
          )
          .join("");

        const platformButtons = Object.entries(PLATFORM_META)
          .map(([key, pm]) => {
            const active = plats.includes(key);
            return `
            <button data-plat-id="${p.id}" data-plat-key="${key}" class="platform-pill ${active ? pm.pillClass : ""} px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-roblox font-bold inline-flex items-center gap-1.5">
              ${pm.svg}
              <span>${pm.label}</span>
            </button>`;
          })
          .join("");

        const quickChips = QUICK_COMMENTS.map(
          (txt) =>
            `<button data-qcomment-id="${p.id}" data-qcomment-text="${escapeHTML(txt)}" class="px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-md bg-[#16181D] active:bg-[#2B2F36] border border-[#363B44] text-[11px] font-semibold text-[#CED4DA] transition">${escapeHTML(txt)}</button>`,
        ).join("");

        return `
        <article class="brick-card ${isMythic ? "mythic-card" : ""} overflow-hidden flex flex-col animate-pop">
          <div class="relative aspect-[4/3] bg-[#121417] overflow-hidden cursor-zoom-in" data-preview="${p.id}">
            <img src="${p.image_url}" alt="${escapeHTML(p.name)}" loading="lazy" class="w-full h-full object-cover" />
            <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#121417]/90 border border-[#454B54] font-mono text-xs font-bold text-white">
              [${idx + 1}] • ID:${p.asset_code || idx + 1}
            </span>
            <span class="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-roblox font-extrabold tracking-wide backdrop-blur-md ${meta.badge}">
              ${meta.title}
            </span>
          </div>

          <div class="p-3.5 sm:p-4 space-y-3.5">
            <div class="flex items-center justify-between bg-[#16181D] px-3 py-2 rounded-xl border border-[#32363E]">
              <span class="text-xs font-roblox font-extrabold uppercase text-[#E5E7EB]">Rating:</span>
              <div class="flex items-center gap-0.5 sm:gap-1">${starButtons}</div>
            </div>

            <div class="space-y-1.5">
              <p class="text-xs font-roblox font-extrabold uppercase text-[#E5E7EB]">Cocok Upload Kemana?</p>
              <div class="flex flex-wrap gap-1.5">${platformButtons}</div>
            </div>

            <div class="space-y-2">
              <input type="text" data-comment-id="${p.id}" value="${escapeHTML(p.comment)}" placeholder="Tulis chat / komentar buat Cinn..." class="w-full bg-[#121417] border-2 border-[#32363E] focus:border-[#00A2FF] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none" />
              <div class="flex flex-wrap gap-1.5">${quickChips}</div>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderAll() {
    updateHUD();
    renderCinnGrid();
    renderAdminGrid();
  }

  function buildReceiptText() {
    if (!photos.length) return "Belum ada foto yang disetor di BLOX-CURATOR!";
    const lines = ["🎮 *BLOX-CURATOR // HASIL KURASI FOTO CINN* 🎮", `Total Foto: ${photos.length} | Mythic (5⭐): ${photos.filter((p) => p.rating === 5).length}`, "----------------------------------------"];

    photos.forEach((p, idx) => {
      const stars = p.rating > 0 ? "⭐".repeat(p.rating) : "Belum dirating";
      const plats = (p.platforms || []).length ? p.platforms.map((k) => PLATFORM_META[k]?.label || k).join(", ") : "Bebas / Belum dipilih";
      lines.push(`*#${idx + 1} (${p.name})*`);
      lines.push(`• Rating: ${stars}`);
      lines.push(`• Upload ke: ${plats}`);
      if (p.comment) lines.push(`• Catatan Admin: "${p.comment}"`);
      lines.push("");
    });

    lines.push("Gas langsung post pilihan terbaiknya, Cinn! 🚀");
    return lines.join("\n");
  }

  function openReceiptModal() {
    BloxSFX.click();
    const modal = document.getElementById("receipt-modal");
    const body = document.getElementById("receipt-body");

    if (!photos.length) {
      body.innerHTML = `<p class="text-center text-[#9CA3AF] py-6">Backpack masih kosong! Minta Cinn upload foto dulu.</p>`;
    } else {
      body.innerHTML = `
        <div class="p-3.5 rounded-xl bg-[#121417] border border-[#32363E] font-mono text-xs text-[#69F0AE] whitespace-pre-wrap leading-relaxed">${escapeHTML(buildReceiptText())}</div>
        <p class="text-xs text-[#ADB5BD]">
          Semua rating & pilihan sosmed otomatis tersinkron real-time ke HP Cinn. Klik tombol hijau di bawah kalau mau kirim rekap teksnya ke chat WA.
        </p>
      `;
    }

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  // Interactive Roblox Avatars
  const noobAvatar = document.getElementById("avatar-noob-walker");
  const noobBubble = document.getElementById("noob-bubble");
  if (noobAvatar && noobBubble) {
    noobAvatar.addEventListener("click", () => {
      BloxSFX.jump();
      triggerAvatarJump(noobAvatar);
      noobLineIdx = (noobLineIdx + 1) % NOOB_LINES.length;
      noobBubble.textContent = NOOB_LINES[noobLineIdx];
    });
  }

  const buddyAvatar = document.getElementById("avatar-cap-buddy");
  const buddyBubble = document.getElementById("buddy-bubble");
  if (buddyAvatar && buddyBubble) {
    buddyAvatar.addEventListener("click", () => {
      BloxSFX.jump();
      triggerAvatarJump(buddyAvatar);
      buddyLineIdx = (buddyLineIdx + 1) % BUDDY_LINES.length;
      buddyBubble.textContent = BUDDY_LINES[buddyLineIdx];
    });
  }

  // Baseplate Switcher
  document.getElementById("btn-baseplate").addEventListener("click", () => {
    BloxSFX.click();
    const isClassic = document.body.classList.toggle("baseplate-classic");
    const dot = document.getElementById("baseplate-dot");
    dot.style.backgroundColor = isClassic ? "#22C55E" : "#3B4048";
    showToast("■", isClassic ? "Classic Green Baseplate" : "Dark Studio Baseplate");
  });

  // Role Switcher
  tabCinn.addEventListener("click", () => {
    BloxSFX.click();
    tabCinn.classList.add("active");
    tabAdmin.classList.remove("active");
    viewCinn.classList.remove("hidden");
    viewAdmin.classList.add("hidden");
  });

  tabAdmin.addEventListener("click", () => {
    BloxSFX.click();
    tabAdmin.classList.add("active");
    tabCinn.classList.remove("active");
    viewAdmin.classList.remove("hidden");
    viewCinn.classList.add("hidden");
    if (adminUnlocked) {
      adminLock.classList.add("hidden");
      adminWorkspace.classList.remove("hidden");
    }
  });

  // Sound Toggle
  document.getElementById("btn-sound").addEventListener("click", () => {
    const on = BloxSFX.toggle();
    document.getElementById("sound-label").textContent = on ? "SFX:ON" : "SFX:OFF";
    showToast(on ? "♪" : "×", on ? "Sound Effects Aktif" : "Sound Effects Mute");
  });

  // Dropzone & Upload
  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    handleFiles(e.target.files);
    e.target.value = "";
  });

  ["dragenter", "dragover"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove("drag-over");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    handleFiles(e.dataTransfer.files);
  });

  // Cinn Grid Clicks
  cinnGrid.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".btn-delete");
    if (delBtn) {
      e.stopPropagation();
      deletePhoto(delBtn.dataset.del);
      return;
    }

    const previewEl = e.target.closest("[data-preview]");
    if (previewEl) {
      openLightbox(previewEl.dataset.preview);
    }
  });

  // Admin Password Unlock
  const pinInput = document.getElementById("pin-input");
  document.getElementById("btn-toggle-pw").addEventListener("click", () => {
    pinInput.type = pinInput.type === "password" ? "text" : "password";
  });

  function attemptUnlock() {
    const val = pinInput.value.trim();
    if (val === ADMIN_PIN) {
      adminUnlocked = true;
      BloxSFX.win();
      adminLock.classList.add("hidden");
      adminWorkspace.classList.remove("hidden");
      document.getElementById("pin-error").classList.add("hidden");
      renderAll();
      showToast("✓", "Admin Console Unlocked!");
    } else {
      BloxSFX.oof();
      document.getElementById("pin-error").classList.remove("hidden");
    }
  }

  document.getElementById("btn-unlock").addEventListener("click", attemptUnlock);
  pinInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") attemptUnlock();
  });

  // Admin Filters
  document.getElementById("admin-filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    BloxSFX.click();
    adminFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    renderAdminGrid();
  });

  // Admin Grid Interactions
  adminGrid.addEventListener("click", (e) => {
    const starBtn = e.target.closest("[data-rate-id]");
    if (starBtn) {
      const id = starBtn.dataset.rateId;
      const val = Number(starBtn.dataset.rateVal);
      BloxSFX.star(val);
      if (val === 5 && window.confetti) {
        confetti({ particleCount: 75, spread: 65, origin: { y: 0.7 } });
      }
      updatePhotoField(id, { rating: val });
      renderAdminGrid();
      return;
    }

    const platBtn = e.target.closest("[data-plat-id]");
    if (platBtn) {
      const id = platBtn.dataset.platId;
      const key = platBtn.dataset.platKey;
      const item = photos.find((p) => p.id === id);
      if (item) {
        BloxSFX.click();
        const current = Array.isArray(item.platforms) ? item.platforms : [];
        const nextPlatforms = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
        updatePhotoField(id, { platforms: nextPlatforms });
        renderAdminGrid();
      }
      return;
    }

    const qBtn = e.target.closest("[data-qcomment-id]");
    if (qBtn) {
      const id = qBtn.dataset.qcommentId;
      const text = qBtn.dataset.qcommentText;
      BloxSFX.pop();
      updatePhotoField(id, { comment: text });
      renderAdminGrid();
      return;
    }

    const previewEl = e.target.closest("[data-preview]");
    if (previewEl) {
      openLightbox(previewEl.dataset.preview);
    }
  });

  // Debounced Comment Typing Sync
  adminGrid.addEventListener("input", (e) => {
    const input = e.target.closest("[data-comment-id]");
    if (!input) return;
    const id = input.dataset.commentId;
    const value = input.value;

    const idx = photos.findIndex((p) => p.id === id);
    if (idx !== -1) {
      photos[idx].comment = value;
      renderCinnGrid();
    }

    clearTimeout(commentTimers[id]);
    commentTimers[id] = setTimeout(() => {
      updatePhotoField(id, { comment: value });
    }, 450);
  });

  // Lightbox Close
  const lightboxModal = document.getElementById("lightbox-modal");
  document.getElementById("btn-close-lb").addEventListener("click", () => {
    lightboxModal.classList.add("hidden");
    lightboxModal.classList.remove("flex");
  });
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) {
      lightboxModal.classList.add("hidden");
      lightboxModal.classList.remove("flex");
    }
  });

  // Receipt Modal & Copy WA
  document.getElementById("btn-open-receipt-cinn").addEventListener("click", openReceiptModal);
  document.getElementById("btn-receipt-admin").addEventListener("click", openReceiptModal);
  document.getElementById("btn-close-modal").addEventListener("click", () => {
    document.getElementById("receipt-modal").classList.add("hidden");
    document.getElementById("receipt-modal").classList.remove("flex");
  });

  document.getElementById("btn-copy-wa").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildReceiptText());
      BloxSFX.win();
      showToast("✓", "Rekap berhasil dicopy! Tinggal paste ke WA Cinn.");
    } catch {
      showToast("!", "Gagal copy otomatis, blok manual teks di atas ya.");
    }
  });

  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(photos, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cinn-curation-${new Date().toISOString().slice(0, 10)}.blox`;
    a.click();
    URL.revokeObjectURL(url);
    BloxSFX.pop();
    showToast("✓", "Backup .BLOX berhasil didownload!");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      lightboxModal.classList.add("hidden");
      lightboxModal.classList.remove("flex");
      document.getElementById("receipt-modal").classList.add("hidden");
      document.getElementById("receipt-modal").classList.remove("flex");
    }
  });

  // Boot Supabase Sync
  fetchInitialPhotos();
  subscribeRealtime();
})();
