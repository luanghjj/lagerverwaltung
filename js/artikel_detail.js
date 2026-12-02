// ═══ ARTIKEL DETAIL + EDITOR ═══
function showArtikelDetail(id) {
  const a = D.artikel.find(x=>x.id===id);
  if (!a) return;
  const vS = U.standorte.includes("all") ? D.standorte : D.standorte.filter(s=>U.standorte.includes(s.id));
  // ═══ BEREICHE FILTER: Staff can only view articles in their Bereiche ═══
  const _detailSids = vS.map(s=>s.id);
  const _detailBrFilter = getBereicheArtikelIds(_detailSids);
  if (_detailBrFilter && !_detailBrFilter.has(a.id)) {
    toast(LANG==="vi"?"Bạn không có quyền xem sản phẩm này":"Kein Zugriff auf diesen Artikel","e");
    return;
  }
  let h = `<div class="mo-ov" onclick="closeModal()"><div class="mo mo-xl" onclick="event.stopPropagation()"><div class="mo-h"><div class="mo-ti">${esc(artN(a))}</div><button class="bi" onclick="closeModal()">✕</button></div><div class="mo-b">`;
  h += `<div style="display:grid;grid-template-columns:${a.bilder?.length?"1fr 1fr":"1fr"};gap:14px">`;
  if (a.bilder?.length) {
    h += `<div>`;
    h += `<div style="position:relative">`;
    h += `<img class="img-main" id="artDetailMainImg" src="${esc(a.bilder[0])}" onclick="adGalleryNext('${a.id}',1)">`;
    if (a.bilder.length > 1) {
      h += `<button onclick="adGalleryNext('${a.id}',-1)" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:rgba(0,0,0,.5);color:#fff;border:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center">‹</button>`;
      h += `<button onclick="adGalleryNext('${a.id}',1)" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;background:rgba(0,0,0,.5);color:#fff;border:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center">›</button>`;
      h += `<div style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.5);color:#fff;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600" id="artDetailImgCounter">1 / ${a.bilder.length}</div>`;
    }
    h += `</div>`;
    if (a.bilder.length > 1) {
      h += `<div class="img-gallery" style="margin-top:6px">`;
      a.bilder.forEach((img, i) => {
        h += `<img src="${esc(img)}" class="${i === 0 ? "on" : ""}" onclick="adGallerySet('${a.id}',${i})" id="adThumb_${i}">`;
      });
      h += `</div>`;
    }
    h += `</div>`;
    window._adGalleryIdx = 0;
    window._adGalleryId = a.id;
  }
  h += `<div>`;
  h += `<div style="display:flex;gap:4px;margin-bottom:6px">${a.kategorien.map(kId=>{const k=D.kategorien.find(x=>x.id===kId);return k?`<span class="kt" style="background:${k.farbe}22;color:${k.farbe};font-size:11px;padding:2px 7px">${esc(katN(k))}</span>`:""}).join("")}</div>`;
  h += `<div style="font-family:var(--m);font-size:10.5px;color:var(--t3);margin-bottom:6px">SKU: ${esc(a.sku)} · ${esc(a.einheit)}${a.packSize>1?` · ${a.packSize}/${esc(a.packUnit)}`:""}</div>`;
  if (artD(a)) h += `<p style="font-size:12.5px;color:var(--t2);margin-bottom:10px;line-height:1.4">${esc(artD(a))}</p>`;
  h += `<div style="font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;margin-bottom:4px">${t("c.supplier")}</div>`;
  a.lieferanten.forEach(al => { const l = D.lieferanten.find(x=>x.id===al.lieferantId); h += `<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;border-bottom:1px solid var(--bd)"><span style="font-size:12px">${esc(l?.name||"—")}${al.artNr?` <span style="font-family:var(--m);font-size:10px;color:var(--t3)">${esc(al.artNr)}</span>`:""}</span>${canP()?`<span style="font-family:var(--m);font-weight:600">${al.preis.toFixed(2)} €/${esc(a.einheit)}</span>`:""}</div>`; });

  // Price history
  if (canP()) {
    const ph = (D.preisHistorie||[]).filter(p=>p.artikelId===a.id).slice(0,5);
    if (ph.length) {
      h += `<div style="margin-top:6px;font-size:9.5px;color:var(--t3)"><div style="font-weight:700;margin-bottom:2px">📈 ${LANG==="vi"?"Lịch sử giá":"Preishistorie"}</div>`;
      ph.forEach(p => {
        const l = D.lieferanten.find(x=>x.id===p.lieferantId);
        const dir = p.neu > p.alt ? "↑" : "↓";
        const col = p.neu > p.alt ? "var(--rd)" : "var(--gn)";
        const pctChange = p.alt > 0 ? ((p.neu - p.alt) / p.alt * 100).toFixed(1) : "—";
        h += `<div style="display:flex;justify-content:space-between;padding:1px 0"><span>${fDT(p.datum)} · ${esc(l?.name||"?")}</span><span style="font-family:var(--m);color:${col}">${p.alt.toFixed(2)}→${p.neu.toFixed(2)} <b>${dir}${pctChange}%</b></span></div>`;
      });
      h += `</div>`;
    }
  }
  h += `</div></div>`;

  h += `<div style="margin-top:14px;font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;margin-bottom:6px">${t("c.location")}</div>`;
  vS.forEach(s => {
    const ist=a.istBestand[s.id]||0,soll=a.sollBestand[s.id]||0,min=a.mindestmenge[s.id]||0;
    const conv = formatUnitConv(ist,a);
    const fehl = Math.max(1, soll-ist);
    // Lieferant selector
    const liefOpts = a.lieferanten.map(al => { const l=D.lieferanten.find(x=>x.id===al.lieferantId); return `<option value="${al.lieferantId}">${esc(l?.name||"?")}${canP()?" ("+al.preis.toFixed(2)+"€)":""}</option>`; }).join("");
    h += `<div class="cd"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="min-width:100px"><div style="font-weight:600;font-size:12.5px">${esc(s.name)}</div><span class="loc-tag" style="margin-top:2px">${esc(locLabel(a, s.id)||"—")}</span></div><div style="flex:1;min-width:110px">${stkBar(ist,soll,min,a.einheit)}${conv?`<div class="unit-conv">= ${esc(conv)}</div>`:""}</div>`;

    // Quick booking: direct quantity input + book buttons
    const canWE = can(U.role,"eingang"), canWA = can(U.role,"ausgang");
    if (canWE || canWA) {
      h += `<div style="display:flex;gap:3px;align-items:center;flex-shrink:0">`;
      if (canWA) h += `<button class="btn btn-o" onclick="event.stopPropagation();quickBook('${a.id}','${s.id}','ausgang',parseInt(document.getElementById('qb_${s.id}')?.value)||1)" style="padding:6px 10px;font-size:13px;font-weight:800;min-width:36px;justify-content:center;color:var(--rd)"${ist<=0?' disabled style="opacity:.3"':""}>↑</button>`;
      h += `<input class="inp" type="number" min="1" value="1" id="qb_${s.id}" style="width:50px;text-align:center;padding:6px 2px;font-family:var(--m);font-size:15px;font-weight:700" onclick="event.stopPropagation();this.select()">`;
      h += locSelectHtml(a, s.id, `qbort_${s.id}`, "", "", "font-size:11px;padding:6px 4px;max-width:130px");
      if (canWE) h += `<button class="btn btn-o" onclick="event.stopPropagation();quickBook('${a.id}','${s.id}','eingang',parseInt(document.getElementById('qb_${s.id}')?.value)||1)" style="padding:6px 10px;font-size:13px;font-weight:800;min-width:36px;justify-content:center;color:var(--gn)">↓</button>`;
      h += `</div>`;
    }

    h += `<div style="display:flex;flex-direction:column;gap:4px">`;
    h += `<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap"><input class="inp" type="number" min="1" value="${fehl}" id="addqty_${s.id}" style="width:60px;text-align:center;padding:8px 4px;font-size:15px;font-family:var(--m);font-weight:700">`;
    if (a.lieferanten.length > 1) {
      h += `<select class="sel" id="addlief_${s.id}" style="min-width:120px;font-size:13px;font-weight:700;padding:9px 8px">${liefOpts}</select>`;
    }
    h += `<button class="btn btn-g" onclick="addToBestellliste('${a.id}','${s.id}')" style="padding:8px 14px;font-size:13px;font-weight:700;white-space:nowrap">🛒 ${LANG==="vi"?"Đặt":"Bestellen"}</button></div>`;
    // Inter-Standort transfer
    const otherSt = vS.filter(os=>os.id!==s.id);
    if (otherSt.length && ist > 0) {
      h += `<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap"><input class="inp" type="number" min="1" value="1" id="addtfqty_${s.id}" style="width:60px;text-align:center;padding:8px 4px;font-size:15px;font-family:var(--m);font-weight:700"><select class="sel" id="addtf_${s.id}" style="flex:1;min-width:140px;font-size:13px;font-weight:700;padding:9px 8px">${otherSt.map(os=>`<option value="${os.id}">→ ${esc(os.name)} (${a.istBestand[os.id]||0} ${esc(a.einheit)})</option>`).join("")}</select><button class="btn btn-o" onclick="addInterTransfer('${a.id}','${s.id}')" style="padding:9px 14px;font-size:13px;font-weight:700;white-space:nowrap">⇄ ${LANG==="vi"?"Chuyển kho":"Umbuchen"}</button></div>`;
    }
    h += `</div></div></div>`;
  });

  // ═══ MOVEMENT HISTORY ═══
  const artBew = D.bewegungen.filter(b=>b.artikelId===a.id).slice(0,10);
  if (artBew.length) {
    h += `<div style="margin-top:14px;font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;margin-bottom:6px">${LANG==="vi"?"Lịch sử biến động":"Letzte Bewegungen"} (${Math.min(artBew.length,10)})</div>`;
    h += `<div class="tw"><table><thead><tr><th>${t("c.date")}</th><th>${t("c.type")}</th><th>${t("c.location")}</th><th style="text-align:right">${t("c.quantity")}</th><th>${t("c.reference")}</th><th>${LANG==="vi"?"NV":"MA"}</th></tr></thead><tbody>`;
    artBew.forEach(b => {
      const bt = BT[b.typ]||{s:"?",c:"#666",i:"?"};
      const s = D.standorte.find(x=>x.id===b.standortId);
      const usr = D.users.find(x=>x.id===b.benutzer);
      const plus = ["eingang","korrektur_plus"].includes(b.typ);
      const minus = ["ausgang","korrektur_minus"].includes(b.typ);
      const conv = formatUnitConv(b.menge, a);
      h += `<tr><td style="font-family:var(--m);font-size:9.5px;white-space:nowrap">${fDT(b.datum)}</td>`;
      h += `<td><span class="bwt" style="background:${bt.c}18;color:${bt.c}">${bt.i} ${bt.s}</span></td>`;
      h += `<td style="font-size:11px">${esc(s?.name||"")}${b.zielStandortId?` → ${esc(D.standorte.find(x=>x.id===b.zielStandortId)?.name||"")}`:""}</td>`;
      h += `<td style="text-align:right;font-family:var(--m);font-weight:700;color:${plus?"var(--gn)":minus?"var(--rd)":"var(--pu)"}">${plus?"+":minus?"−":"⇄"}${b.menge}${conv?`<span style="font-weight:400;color:var(--t3);font-size:9px"> ${esc(conv)}</span>`:""}</td>`;
      h += `<td style="font-family:var(--m);font-size:9.5px;color:var(--t2)">${esc(b.referenz||"")}</td>`;
      h += `<td style="font-size:10px">${usr?esc(usr.name):""}</td></tr>`;
    });
    h += `</tbody></table></div>`;
    if (D.bewegungen.filter(b=>b.artikelId===a.id).length > 10) {
      h += `<div style="text-align:center;margin-top:4px"><button class="btn btn-o btn-sm" onclick="closeModal();BWG_SEARCH=decodeURIComponent('${encodeURIComponent(a.sku)}');goPage('bewegungen')">${LANG==="vi"?"Xem tất cả biến động":"Alle Bewegungen anzeigen"} →</button></div>`;
    }
  }

  h += `</div></div></div>`;
  document.body.insertAdjacentHTML("beforeend", h);
}

function addToBestellliste(artId, stId) {
  const a = D.artikel.find(x=>x.id===artId);
  const qty = parseInt($(`#addqty_${stId}`)?.value) || 1;
  const liefSel = $(`#addlief_${stId}`);
  const liefId = liefSel ? liefSel.value : (a?.lieferanten.length ? a.lieferanten.reduce((b,l)=>l.preis<b.preis?l:b, a.lieferanten[0]).lieferantId : "");
  const ex = D.bestellliste.find(x=>x.artikelId===artId && x.standortId===stId && x.lieferantId===liefId);
  let item;
  if (ex) { ex.menge += qty; item = ex; }
  else { item = {id:uid(),artikelId:artId,standortId:stId,menge:qty,lieferantId:liefId}; D.bestellliste.push(item); }
  save();
  if (typeof sbSaveBestelllisteItem === 'function') sbSaveBestelllisteItem(item).catch(e => console.error('sbSaveBL:', e));
  const liefName = D.lieferanten.find(l=>l.id===liefId)?.name || "";
  toast(`${qty}× → ${t("nav.orderlist")}${liefName?" · "+liefName:""}`,"s");
}

function addInterTransfer(artId, vonStId) {
  const a = D.artikel.find(x=>x.id===artId);
  const qty = parseInt($(`#addtfqty_${vonStId}`)?.value) || 1;
  const nachStId = $(`#addtf_${vonStId}`)?.value;
  if (!nachStId || nachStId === vonStId) return;
  const vonName = D.standorte.find(s=>s.id===vonStId)?.name;
  const nachName = D.standorte.find(s=>s.id===nachStId)?.name;
  const vonIst = a?.istBestand[vonStId]||0;
  const actualQty = Math.min(qty, vonIst);
  if (actualQty <= 0) { toast(LANG==="vi"?"Không đủ hàng":"Kein Bestand vorhanden","e"); return; }

  cConfirm(
    LANG==="vi"
      ? `${actualQty} ${a?.einheit} ${artN(a)} từ ${vonName} → ${nachName}?`
      : `${actualQty} ${a?.einheit} ${artN(a)} von ${vonName} → ${nachName} umbuchen?`,
    () => {
      if (!D.transfers) D.transfers = [];
      const _lo = locSetIst(a, vonStId, vonIst - actualQty);
      D.bewegungen.unshift({ id:uid(), typ:"umbuchung", artikelId:artId, standortId:vonStId, zielStandortId:nachStId, menge:actualQty, datum:nw(), benutzer:U.id, referenz:`UB→${nachName}`, notiz:LANG==="vi"?"Chờ xác nhận":"Wartet auf Bestätigung", lieferantId:"", lagerort:_lo });
      D.transfers.unshift({ id:uid(), vonId:vonStId, nachId:nachStId, items:[{artId,menge:actualQty}], status:"unterwegs", datum:nw(), benutzer:U.id });
      save(); closeModal(); render();
      // Supabase sync (fehlte: Umbuchung ging beim Neuladen verloren)
      if (typeof sbSaveTransfer === "function") sbSaveTransfer(D.transfers[0]).catch(e => console.error("sbSaveTransfer:", e));
      if (typeof sbSaveBewegung === "function") sbSaveBewegung(D.bewegungen[0]).catch(e => console.error("sbSaveBewegung:", e));
      if (typeof sbSaveArtikel === "function") sbSaveArtikel(a, {meta:false,sids:[vonStId],fields:["ist"]}).catch(e => console.error("sbSaveArtikel:", e));
      toast(`⇄ ${actualQty}× ${artN(a)} ${vonName} → ${nachName} (${LANG==="vi"?"chờ xác nhận":"wartet"})`,"s");
    }
  );
}

// Open new article editor with barcode pre-filled
function editArtikelWithBarcode(barcode) {
  editArtikel();
  setTimeout(() => {
    const f = window._aeForm;
    if (f) { f.barcodes = [barcode]; aeRenderBarcodes(); }
  }, 50);
}

function editArtikel(id) {
  const a = id ? D.artikel.find(x=>x.id===id) : null;
  const f = a ? JSON.parse(JSON.stringify(a)) : {id:uid(),name:"",name_vi:"",sku:"",barcodes:[],kategorien:[],bilder:[],beschreibung:"",beschreibung_vi:"",lagerort:{},istBestand:{},sollBestand:{},mindestmenge:{},einheit:"Stk.",packUnit:"",packSize:0,lieferanten:[]};
  const title = a ? t("c.edit") : t("c.new");

  let h = `<div class="mo-ov" onclick="closeModal()"><div class="mo mo-w" onclick="event.stopPropagation()"><div class="mo-h"><div class="mo-ti">${title} ${t("c.article")}</div><button class="bi" onclick="closeModal()">✕</button></div><div class="mo-b" id="artEditBody">`;

  // Names
  h += `<div class="g2"><div class="fg"><label>${t("a.namede")} *</label><input class="inp" id="ae_name" value="${esc(f.name)}"></div><div class="fg"><label>${t("a.namevi")}</label><input class="inp" id="ae_name_vi" value="${esc(f.name_vi||"")}" placeholder="Tên sản phẩm..."></div></div>`;

  // SKU, Unit, Pack
  h += `<div class="g3"><div class="fg"><label>SKU</label><input class="inp" id="ae_sku" value="${esc(f.sku)}"></div><div class="fg"><label>${LANG==="vi"?"ĐV cơ bản":"Einheit"}</label><select class="sel" id="ae_einheit">${typeof einheitOptionen === "function" ? einheitOptionen(f.einheit) : `<option selected>${esc(f.einheit || "Stk.")}</option>`}</select></div><div class="fg"><label>${t("a.packunit")}</label><select class="sel" id="ae_packUnit">${typeof gebindeOptionen === "function" ? gebindeOptionen(f.packUnit) : `<option value="${esc(f.packUnit || "")}" selected>${esc(f.packUnit || "—")}</option>`}</select></div></div>`;

  // Barcodes
  h += `<div class="fg"><label>Barcodes / EAN</label><div id="ae_barcodes" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px">`;
  (f.barcodes||[]).forEach((bc, i) => {
    h += `<div style="display:flex;align-items:center;gap:3px;padding:3px 8px;background:var(--b4);border-radius:5px;font-family:var(--m);font-size:11px"><span style="font-size:11px">▮</span>${esc(bc)}<button class="bi dn" style="font-size:9px;padding:1px" onclick="aeRemBarcode(${i})">✕</button></div>`;
  });
  h += `</div><div style="display:flex;gap:4px"><input class="inp" id="ae_bc_input" placeholder="${LANG==="vi"?"Nhập mã vạch...":"Barcode eingeben..."}" style="flex:1;font-family:var(--m);letter-spacing:1px" onkeydown="if(event.key==='Enter'){event.preventDefault();aeAddBarcode()}"><button class="btn btn-o btn-sm" onclick="aeAddBarcode()">+ Barcode</button></div></div>`;
  h += `<div class="g3"><div class="fg"><label>${LANG==="vi"?"Số lượng/Gói":"Stk. pro Gebinde"}</label><input class="inp" type="number" id="ae_packSize" value="${f.packSize||""}" min="0" placeholder="z.B. 12"></div><div class="fg"><label>${LANG==="vi"?"Mô tả (DE)":"Beschreibung (DE)"}</label><input class="inp" id="ae_desc" value="${esc(f.beschreibung||"")}"></div><div class="fg"><label>${LANG==="vi"?"Mô tả (VI)":"Beschreibung (VI)"}</label><input class="inp" id="ae_desc_vi" value="${esc(f.beschreibung_vi||"")}" placeholder="Mô tả..."></div></div>`;

  // Images
  const imgCount = (f.bilder||[]).length;
  h += `<div class="fg"><label>${LANG==="vi"?"Hình ảnh":"Bilder"} (${imgCount}/5)</label><div id="ae_imgs" style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px">`;
  (f.bilder||[]).forEach((b,i) => { h += `<div style="position:relative"><img src="${esc(b)}" style="width:60px;height:48px;object-fit:cover;border-radius:6px;border:1px solid var(--bd)"><button class="bi dn" style="position:absolute;top:-4px;right:-4px;background:var(--r2);border-radius:50%;width:16px;height:16px;font-size:9px" onclick="aeRemImg(${i})">✕</button></div>`; });
  h += `</div>${imgCount<5?`<div style="display:flex;gap:4px"><input type="file" id="ae_img_file" accept="image/*" multiple style="display:none" onchange="aeUploadImgs(this.files)"><button class="btn btn-o btn-sm" onclick="document.getElementById('ae_img_file').click()">📷 ${LANG==="vi"?"Tải ảnh":"Bild hochladen"}</button><button class="btn btn-o btn-sm" onclick="aeAddImgUrl()">🔗 URL</button></div>`:`<div style="font-size:10px;color:var(--t3)">${LANG==="vi"?"Đã đạt tối đa 5 ảnh":"Maximum 5 Bilder erreicht"}</div>`}</div>`;

  // Categories
  h += `<div class="fg"><label>${t("c.categories")}</label><div class="mc" id="ae_kats">`;
  D.kategorien.forEach(k => {
    const checked = f.kategorien.includes(k.id);
    h += `<div class="mc-it ${checked?"checked":""}" onclick="aeTogKat('${k.id}',this)" style="border-left:3px solid ${k.farbe}">${checked?"✓":"○"} ${esc(katN(k))}</div>`;
  });
  h += `</div></div>`;

  // Bereiche
  const canEditBR = !!(U && (U.role === "admin" || U.role === "manager"));
  window._aeBereicheChecked = new Set(
    (D.bereiche||[]).filter(br => (br.artikel||[]).some(ba => ba.artikelId === f.id)).map(br => br.id)
  );
  const aeBrStandorte = U.standorte.includes("all") ? D.standorte.filter(s=>s.aktiv) : D.standorte.filter(s=>s.aktiv && U.standorte.includes(s.id));
  const hasBereiche = aeBrStandorte.some(s => (D.bereiche||[]).some(br => br.standortId === s.id));
  if (hasBereiche) {
    h += `<div class="fg" style="margin-bottom:6px"><div style="font-size:9.5px;font-weight:700;color:var(--t2);margin-bottom:6px;text-transform:uppercase">${LANG==="vi"?"Khu vực sử dụng":"Bereiche"}</div>`;
    aeBrStandorte.forEach(s => {
      const sBereiche = (D.bereiche||[]).filter(br => br.standortId === s.id);
      if (!sBereiche.length) return;
      h += `<div style="font-size:10px;font-weight:600;color:var(--ac);margin:4px 0 3px">${esc(s.name)}</div><div class="mc">`;
      sBereiche.forEach(br => {
        const checked = window._aeBereicheChecked.has(br.id);
        if (canEditBR) {
          h += `<div class="mc-it ${checked?"checked":""}" id="ae_br_${br.id}" onclick="aeTogBereich('${br.id}',this)">${checked?"✓":"○"} ${esc(br.name)}</div>`;
        } else if (checked) {
          h += `<div class="mc-it checked" style="pointer-events:none;opacity:.7">✓ ${esc(br.name)}</div>`;
        }
      });
      h += `</div>`;
    });
    h += `</div>`;
  }

  // Stock per location (only user's standorte)
  const aeStandorte = U.standorte.includes("all") ? D.standorte.filter(s=>s.aktiv) : D.standorte.filter(s=>s.aktiv && U.standorte.includes(s.id));
  h += `<div style="font-size:9.5px;font-weight:700;color:var(--t2);margin:8px 0 4px;text-transform:uppercase">${LANG==="vi"?"Tồn kho theo CN":"Bestände pro Standort"}</div>`;
  // Lagerorte pro Standort (eine oder mehrere Zeilen Lagerort/IST/SOLL), Zustand in window._aeLoc
  window._aeLoc = {};
  aeStandorte.forEach(s => {
    window._aeLoc[s.id] = locRows(f, s.id);
    h += `<div style="margin-bottom:6px"><div style="font-size:10px;font-weight:600;margin-bottom:2px;color:var(--ac)">${esc(s.name)}</div><div class="g4">`;
    h += `<div class="fg"><label>${t("a.stock")}</label><input class="inp" type="number" id="ae_ist_${s.id}" value="${f.istBestand[s.id]||""}"></div>`;
    h += `<div class="fg"><label>${t("a.target")}</label><input class="inp" type="number" id="ae_soll_${s.id}" value="${f.sollBestand[s.id]||""}"></div>`;
    h += `<div class="fg"><label>${t("a.minimum")}</label><input class="inp" type="number" id="ae_min_${s.id}" value="${f.mindestmenge[s.id]||""}"></div>`;
    h += `<div class="fg" id="ae_loccell_${s.id}"></div>`;
    h += `</div><div id="ae_locrows_${s.id}"></div></div>`;
  });

  // Suppliers
  h += `<div style="font-size:9.5px;font-weight:700;color:var(--t2);margin:8px 0 4px;text-transform:uppercase">${LANG==="vi"?"NCC & Giá":"Lieferanten & Preise"}</div><div id="ae_liefs">`;
  (f.lieferanten||[]).forEach((l,i) => {
    h += `<div style="display:flex;gap:5px;align-items:center;margin-bottom:3px" id="ae_lief_${i}"><select class="sel" style="flex:2" id="ae_lief_id_${i}">${D.lieferanten.map(lf=>`<option value="${lf.id}" ${l.lieferantId===lf.id?"selected":""}>${esc(lf.name)}</option>`).join("")}</select><input class="inp" style="flex:1" placeholder="${LANG==="vi"?"Mã NCC":"Lief.-Art.Nr."}" id="ae_lief_nr_${i}" value="${esc(l.artNr||"")}"><input class="inp" style="flex:1" type="number" step="0.01" placeholder="€" id="ae_lief_p_${i}" value="${l.preis}"><button class="bi dn" onclick="aeRemLief(${i})">✕</button></div>`;
  });
  h += `</div><button class="btn btn-o btn-sm" onclick="aeAddLief()">+ ${t("c.supplier")}</button>`;

  // Footer
  h += `</div><div class="mo-f"><button class="btn btn-o" onclick="closeModal()">${t("c.cancel")}</button><button class="btn btn-p" onclick="aeSave('${f.id}',${a?'true':'false'})">${t("c.save")}</button></div></div></div>`;

  // Store state in window for callbacks
  window._aeForm = f;
  window._aeOrig = JSON.parse(JSON.stringify(f)); // Stand beim Öffnen → nur geänderte Felder speichern
  window._aeNameDupConfirmed = false;
  window._aeSollWarnConfirmed = false;
  document.body.insertAdjacentHTML("beforeend", h);
  aeStandorte.forEach(s => aeLocRender(s.id));
}

// ── Lagerorte im Editor ──
function aeLocOpts(sid, cur) {
  const lps = (D.lagerplaetze||[]).filter(lp=>lp.standortId===sid);
  // Lagerort, der (noch) kein Lagerplatz ist, als Option behalten – sonst würde Speichern ihn löschen
  const extra = cur && !lps.some(lp=>lp.name===cur) ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : "";
  return `<option value="">— ${LANG==="vi"?"Chọn":"Wählen"} —</option>${extra}${lps.map(lp => `<option value="${esc(lp.name)}" ${cur===lp.name?"selected":""}>${esc(lp.name)}</option>`).join("")}`;
}
// Formularwerte → window._aeLoc[sid]
function aeLocRead(sid) {
  const rows = window._aeLoc?.[sid];
  if (!rows) return;
  const num = id => parseInt(document.getElementById(id)?.value) || 0;
  if (rows.length > 1) {
    rows.forEach((r, i) => {
      r.ort = document.getElementById(`ae_lr_ort_${sid}_${i}`)?.value || "";
      r.ist = num(`ae_lr_ist_${sid}_${i}`);
      r.soll = num(`ae_lr_soll_${sid}_${i}`);
    });
  } else {
    rows[0].ort = document.getElementById(`ae_loc_${sid}`)?.value || "";
    rows[0].ist = num(`ae_ist_${sid}`);
    rows[0].soll = num(`ae_soll_${sid}`);
  }
}
function aeLocSum(sid) {
  aeLocRead(sid);
  const rows = window._aeLoc[sid];
  const ist = document.getElementById(`ae_ist_${sid}`), soll = document.getElementById(`ae_soll_${sid}`);
  if (ist) ist.value = rows.reduce((x, r) => x + r.ist, 0);
  if (soll) soll.value = rows.reduce((x, r) => x + r.soll, 0);
}
function aeLocRender(sid) {
  const rows = window._aeLoc?.[sid];
  const cell = document.getElementById(`ae_loccell_${sid}`), box = document.getElementById(`ae_locrows_${sid}`);
  if (!rows || !cell || !box) return;
  const multi = rows.length > 1;
  const vi = LANG === "vi";
  const lpCount = (D.lagerplaetze||[]).filter(lp=>lp.standortId===sid).length;
  const addBtn = `<button type="button" class="btn btn-o btn-sm" onclick="aeLocAdd('${sid}')" style="margin-top:3px">+ ${t("c.storageloc")}</button>`;
  // IST/SOLL des Standorts: bei mehreren Lagerorten = Summe, nicht direkt änderbar
  ["ist", "soll"].forEach(k => {
    const el = document.getElementById(`ae_${k}_${sid}`);
    if (!el) return;
    el.readOnly = multi;
    el.style.opacity = multi ? ".6" : "";
    el.title = multi ? (vi ? "Tổng các Lagerort" : "Summe aller Lagerorte") : "";
    el.value = multi ? rows.reduce((x, r) => x + r[k], 0) : (rows[0][k] || "");
  });
  if (!multi) {
    cell.innerHTML = `<label>${t("c.storageloc")}</label><select class="sel" id="ae_loc_${sid}">${aeLocOpts(sid, rows[0].ort)}</select>`;
    box.innerHTML = lpCount > 1 ? addBtn : "";
    return;
  }
  cell.innerHTML = `<label>${t("c.storageloc")}</label><div style="font-size:11px;color:var(--t2);padding:8px 0">${rows.length} ${vi ? "vị trí · tổng ở bên trái" : "Lagerorte · Summe links"}</div>`;
  let h = `<div style="margin:2px 0 0 8px;padding-left:8px;border-left:2px solid var(--bd)">`;
  rows.forEach((r, i) => {
    h += `<div style="display:flex;gap:5px;align-items:center;margin-bottom:3px">`;
    h += `<select class="sel" style="flex:2;min-width:0" id="ae_lr_ort_${sid}_${i}">${aeLocOpts(sid, r.ort)}</select>`;
    h += `<input class="inp" style="flex:1;min-width:0" type="number" id="ae_lr_ist_${sid}_${i}" value="${r.ist||""}" placeholder="${t("a.stock")}" title="${t("a.stock")}" oninput="aeLocSum('${sid}')">`;
    h += `<input class="inp" style="flex:1;min-width:0" type="number" id="ae_lr_soll_${sid}_${i}" value="${r.soll||""}" placeholder="${t("a.target")}" title="${t("a.target")}" oninput="aeLocSum('${sid}')">`;
    h += `<button type="button" class="bi dn" onclick="aeLocRem('${sid}',${i})" title="${t("c.delete")}">✕</button></div>`;
  });
  h += `<div style="display:flex;gap:5px;font-size:9.5px;color:var(--t3);margin-bottom:2px"><span style="flex:2">${t("c.storageloc")}</span><span style="flex:1">${t("a.stock")}</span><span style="flex:1">${t("a.target")}</span><span style="width:24px"></span></div>`;
  h += addBtn + `</div>`;
  box.innerHTML = h;
}
function aeLocAdd(sid) {
  aeLocRead(sid);
  const rows = window._aeLoc[sid];
  const used = rows.map(r => r.ort);
  const next = (D.lagerplaetze||[]).find(lp => lp.standortId === sid && !used.includes(lp.name));
  rows.push({ ort: next?.name || "", ist: 0, soll: 0 });
  aeLocRender(sid);
}
function aeLocRem(sid, i) {
  aeLocRead(sid);
  const rows = window._aeLoc[sid];
  const r = rows[i];
  const go = () => { rows.splice(i, 1); aeLocRender(sid); };
  // Bestand des entfernten Lagerorts würde aus der Summe verschwinden → nachfragen
  if (r && r.ist) cConfirm(LANG==="vi" ? `Xóa ${r.ort||"—"}? IST ${r.ist} sẽ bị trừ khỏi tổng.` : `${r.ort||"—"} entfernen? IST ${r.ist} wird von der Summe abgezogen.`, go);
  else go();
}

// Article editor helpers
function aeUploadImgs(files) {
  if (!files || !files.length) return;
  const f = window._aeForm;
  f.bilder = f.bilder || [];
  const remaining = 5 - f.bilder.length;
  if (remaining <= 0) { toast(LANG==="vi"?"Tối đa 5 ảnh":"Max. 5 Bilder","e"); return; }
  const toProcess = Math.min(files.length, remaining);
  let processed = 0;
  toast(`⏳ ${LANG==="vi"?"Đang tải ảnh...":"Bilder werden hochgeladen..."}`,"i");

  for (let i = 0; i < toProcess; i++) {
    const file = files[i];
    if (!file.type.startsWith("image/")) continue;

    // Upload to Supabase Storage
    if (typeof sbUploadImage === "function") {
      const stName = D.standorte.find(s => s.id === (STF !== "all" ? STF : D.standorte[0]?.id))?.name || "APP";
      const artLabel = f.name || f.sku || "img";
      sbUploadImage(file, `${stName}_${artLabel}`).then(url => {
        if (url) {
          f.bilder.push(url);
          processed++;
          if (processed >= toProcess) {
            aeRenderImgs();
            toast(`✅ ${processed} ${LANG==="vi"?"ảnh đã tải lên":"Bild(er) hochgeladen"}`,"s");
          }
        } else {
          // Fallback: save as base64 if Storage upload fails
          _aeUploadBase64(file, f, () => {
            processed++;
            if (processed >= toProcess) { aeRenderImgs(); toast(`${processed} ${LANG==="vi"?"ảnh (lokal)":"Bild(er) (lokal)"}`,"i"); }
          });
        }
      }).catch(() => {
        _aeUploadBase64(file, f, () => {
          processed++;
          if (processed >= toProcess) { aeRenderImgs(); toast(`${processed} ${LANG==="vi"?"ảnh (lokal)":"Bild(er) (lokal)"}`,"i"); }
        });
      });
    } else {
      _aeUploadBase64(file, f, () => {
        processed++;
        if (processed >= toProcess) { aeRenderImgs(); toast(`${processed} ${LANG==="vi"?"ảnh đã tải":"Bild(er) geladen"}`,"s"); }
      });
    }
  }
}

// Fallback: base64 (only when Storage unavailable)
function _aeUploadBase64(file, f, cb) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const maxS = 400; let w = img.width, h = img.height;
      if (w > maxS || h > maxS) { const r = Math.min(maxS/w, maxS/h); w = Math.round(w*r); h = Math.round(h*r); }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      f.bilder.push(c.toDataURL("image/jpeg", 0.75));
      if (cb) cb();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function aeAddImgUrl() {
  const f = window._aeForm;
  f.bilder = f.bilder || [];
  if (f.bilder.length >= 5) { toast(LANG==="vi"?"Tối đa 5 ảnh":"Max. 5 Bilder","e"); return; }
  const url = prompt(LANG==="vi"?"Nhập URL hình:":"Bild-URL eingeben:");
  if (!url) return;
  f.bilder.push(url);
  aeRenderImgs();
}

function aeRenderImgs() {
  const container = $("#ae_imgs");
  if (!container) return;
  let ih = "";
  (window._aeForm.bilder||[]).forEach((b,i) => { ih += `<div style="position:relative"><img src="${esc(b)}" style="width:60px;height:48px;object-fit:cover;border-radius:6px;border:1px solid var(--bd)"><button class="bi dn" style="position:absolute;top:-4px;right:-4px;background:var(--r2);border-radius:50%;width:16px;height:16px;font-size:9px" onclick="aeRemImg(${i})">✕</button></div>`; });
  container.innerHTML = ih;
}

function aeRemImg(i) {
  window._aeForm.bilder.splice(i, 1);
  aeRenderImgs();
}

function aeAddBarcode() {
  const inp = document.getElementById("ae_bc_input");
  const bc = (inp?.value || "").trim();
  if (!bc) return;
  if ((window._aeForm.barcodes||[]).includes(bc)) { toast(LANG==="vi"?"Mã vạch đã tồn tại":"Barcode existiert bereits","e"); return; }
  const other = D.artikel.find(a => a.id !== window._aeForm.id && (a.barcodes||[]).includes(bc));
  if (other) { toast(`${LANG==="vi"?"Mã vạch đã dùng cho":"Barcode bereits bei"}: ${artN(other)}`,"e"); return; }
  window._aeForm.barcodes = window._aeForm.barcodes || [];
  window._aeForm.barcodes.push(bc);
  inp.value = "";
  inp.focus();
  aeRenderBarcodes();
  toast(`Barcode ${bc} +`,"s");
}

function aeRemBarcode(i) {
  window._aeForm.barcodes.splice(i, 1);
  aeRenderBarcodes();
}

function aeRenderBarcodes() {
  const container = document.getElementById("ae_barcodes");
  if (!container) return;
  let ih = "";
  (window._aeForm.barcodes||[]).forEach((b, i) => { ih += `<div style="display:flex;align-items:center;gap:3px;padding:3px 8px;background:var(--b4);border-radius:5px;font-family:var(--m);font-size:11px"><span style="font-size:11px">▮</span>${esc(b)}<button class="bi dn" style="font-size:9px;padding:1px" onclick="aeRemBarcode(${i})">✕</button></div>`; });
  container.innerHTML = ih;
}

function aeTogKat(kId, el) {
  const f = window._aeForm;
  const idx = f.kategorien.indexOf(kId);
  if (idx >= 0) { f.kategorien.splice(idx, 1); el.classList.remove("checked"); el.textContent = "○ " + el.textContent.substring(2); }
  else { f.kategorien.push(kId); el.classList.add("checked"); el.textContent = "✓ " + el.textContent.substring(2); }
}

function aeTogBereich(brId, el) {
  if (!window._aeBereicheChecked) return;
  if (window._aeBereicheChecked.has(brId)) {
    window._aeBereicheChecked.delete(brId);
    el.classList.remove("checked");
    el.textContent = "○ " + el.textContent.substring(2);
  } else {
    window._aeBereicheChecked.add(brId);
    el.classList.add("checked");
    el.textContent = "✓ " + el.textContent.substring(2);
  }
}

function aeAddLief() {
  const f = window._aeForm;
  const i = f.lieferanten.length;
  f.lieferanten.push({lieferantId: D.lieferanten[0]?.id || "", preis: 0, artNr: ""});
  const container = $("#ae_liefs");
  if (container) {
    container.insertAdjacentHTML("beforeend",
      `<div style="display:flex;gap:5px;align-items:center;margin-bottom:3px" id="ae_lief_${i}"><select class="sel" style="flex:2" id="ae_lief_id_${i}">${D.lieferanten.map(lf=>`<option value="${lf.id}">${esc(lf.name)}</option>`).join("")}</select><input class="inp" style="flex:1" placeholder="${LANG==="vi"?"Mã NCC":"Lief.-Art.Nr."}" id="ae_lief_nr_${i}" value=""><input class="inp" style="flex:1" type="number" step="0.01" placeholder="€" id="ae_lief_p_${i}" value="0"><button class="bi dn" onclick="aeRemLief(${i})">✕</button></div>`
    );
  }
}

function aeRemLief(i) {
  const el = $(`#ae_lief_${i}`);
  if (el) el.remove();
  window._aeForm.lieferanten[i] = null; // mark for removal
}

function aeSave(id, isEdit) {
  try {
  const f = window._aeForm;
  if (!f) { toast("Error: Form nicht gefunden","e"); return; }
  f.name = $("#ae_name")?.value || "";
  f.name_vi = $("#ae_name_vi")?.value || "";
  f.sku = $("#ae_sku")?.value || "";
  f.einheit = $("#ae_einheit")?.value || "Stk.";
  f.packUnit = $("#ae_packUnit")?.value || "";
  f.packSize = parseInt($("#ae_packSize")?.value) || 0;
  f.beschreibung = $("#ae_desc")?.value || "";
  f.beschreibung_vi = $("#ae_desc_vi")?.value || "";

  if (!f.name) { toast(LANG==="vi"?"Vui lòng nhập tên":"Bitte Name eingeben","e"); return; }

  // SKU duplicate check
  if (f.sku) {
    const skuDup = D.artikel.find(a => a.id !== f.id && a.sku.toLowerCase() === f.sku.toLowerCase());
    if (skuDup) { toast(`${LANG==="vi"?"SKU đã tồn tại":"SKU existiert bereits"}: ${artN(skuDup)} (${skuDup.sku})`,"e"); return; }
  }

  // Name duplicate warning (not blocking)
  const nameDup = D.artikel.find(a => a.id !== f.id && a.name.toLowerCase() === f.name.toLowerCase());
  if (nameDup && !window._aeNameDupConfirmed) {
    window._aeNameDupConfirmed = true;
    toast(`⚠ ${LANG==="vi"?"Trùng tên với":"Gleichnamig mit"}: ${artN(nameDup)} — ${LANG==="vi"?"Nhấn Speichern lần nữa":"Nochmal Speichern drücken"}`,"i");
    return;
  }
  window._aeNameDupConfirmed = false;

  // Stock per location (only user's standorte)
  const aeStandorte = U.standorte.includes("all") ? D.standorte.filter(s=>s.aktiv) : D.standorte.filter(s=>s.aktiv && U.standorte.includes(s.id));
  for (const s of aeStandorte) {
    aeLocRead(s.id);
    const rows = window._aeLoc?.[s.id] || [{ ort: "", ist: 0, soll: 0 }];
    if (rows.length > 1) {
      if (rows.some(r => !r.ort)) { toast(`${s.name}: ${LANG==="vi"?"Chọn Lagerort cho mỗi dòng":"Bitte für jede Zeile einen Lagerort wählen"}`,"e"); return; }
      const dup = rows.find((r, i) => rows.findIndex(x => x.ort === r.ort) !== i);
      if (dup) { toast(`${s.name}: ${LANG==="vi"?"Lagerort bị trùng":"Lagerort doppelt"}: ${dup.ort}`,"e"); return; }
    }
    f.mindestmenge[s.id] = parseInt($(`#ae_min_${s.id}`)?.value) || 0;
    locStore(f, s.id, rows); // setzt IST/SOLL (Summe), Lagerort (erster) und ggf. Aufteilung
  }

  // Warning: no Soll/Min set (non-blocking, only for new articles)
  if (!isEdit && !window._aeSollWarnConfirmed) {
    const hasSoll = aeStandorte.some(s => f.sollBestand[s.id] > 0);
    const hasMin = aeStandorte.some(s => f.mindestmenge[s.id] > 0);
    const hasLoc = aeStandorte.some(s => f.lagerort[s.id]);
    const warnings = [];
    if (!hasSoll) warnings.push(LANG==="vi" ? "Chưa có Soll-Bestand" : "Kein Soll-Bestand");
    if (!hasMin) warnings.push(LANG==="vi" ? "Chưa có Mindestmenge" : "Keine Mindestmenge");
    if (!hasLoc) warnings.push(LANG==="vi" ? "Chưa chọn vị trí kho" : "Kein Lagerort");
    if (warnings.length) {
      window._aeSollWarnConfirmed = true;
      toast(`⚠ ${warnings.join(", ")} — ${LANG==="vi"?"Nhấn lưu lần nữa":"Nochmal Speichern drücken"}`,"i");
      return;
    }
  }
  window._aeSollWarnConfirmed = false;

  // Suppliers - read from DOM
  const liefs = [];
  f.lieferanten.forEach((l, i) => {
    if (l === null) return; // removed
    const selEl = $(`#ae_lief_id_${i}`);
    const priceEl = $(`#ae_lief_p_${i}`);
    const nrEl = $(`#ae_lief_nr_${i}`);
    if (selEl && priceEl) {
      liefs.push({ lieferantId: selEl.value, preis: parseFloat(priceEl.value) || 0, artNr: nrEl?.value || "" });
    }
  });
  f.lieferanten = liefs;

  // Save
  const _bestChanges = {}; // sid -> ["ist","soll","min","lagerort"]
  if (isEdit) {
    const idx = D.artikel.findIndex(x=>x.id===id);
    const cur = idx >= 0 ? D.artikel[idx] : null;
    const orig = window._aeOrig || {};
    const MAP = { ist: "istBestand", soll: "sollBestand", min: "mindestmenge", lagerort: "lagerort", split: "lagerortSplit" };
    // Nur Felder übernehmen, die im Formular geändert wurden; alles andere bleibt auf dem aktuellen Stand
    D.standorte.forEach(s => {
      Object.entries(MAP).forEach(([k, prop]) => {
        f[prop] = f[prop] || {};
        const norm = k === "split" ? (x => JSON.stringify(locSplitDb(x, s.id))) : (x => { const v = (x[prop] || {})[s.id]; return k === "lagerort" ? (v || "") : (v || 0); });
        const changed = aeStandorte.some(x => x.id === s.id) && norm(orig) !== norm(f);
        if (changed) (_bestChanges[s.id] = _bestChanges[s.id] || []).push(k);
        else if (cur) { if (cur[prop] && s.id in cur[prop]) f[prop][s.id] = JSON.parse(JSON.stringify(cur[prop][s.id])); else delete f[prop][s.id]; }
      });
    });
    if (idx >= 0) D.artikel[idx] = f;
  } else {
    // Auto-fill: khi tạo SP mới, copy sollBestand/mindestmenge từ kho gốc sang các kho khác
    const allActive = D.standorte.filter(s => s.aktiv);
    const srcSt = aeStandorte.find(s => f.istBestand[s.id] > 0) || aeStandorte[0];
    if (srcSt) {
      const srcSoll = f.sollBestand[srcSt.id] || 0;
      const srcMin = f.mindestmenge[srcSt.id] || 0;
      allActive.forEach(s => {
        // Khởi tạo istBestand nếu chưa có
        if (f.istBestand[s.id] === undefined || f.istBestand[s.id] === null) {
          f.istBestand[s.id] = 0;
        }
        // Copy soll/min từ kho gốc cho các kho có stock = 0 và chưa tự nhập soll/min
        if (s.id !== srcSt.id && (f.istBestand[s.id] || 0) === 0) {
          if (!f.sollBestand[s.id]) f.sollBestand[s.id] = srcSoll;
          if (!f.mindestmenge[s.id]) f.mindestmenge[s.id] = srcMin;
        }
        f.lagerort = f.lagerort || {};
        if (!f.lagerort[s.id]) f.lagerort[s.id] = "";
      });
    }
    // Approval workflow: staff-created articles start pending; admin/manager auto-active
    f.status = (U.role === "admin" || U.role === "manager") ? "active" : "pending";
    f.createdBy = U.id;
    f.rejectedReason = "";
    D.artikel.push(f);
    D.standorte.filter(s => s.aktiv).forEach(s => { _bestChanges[s.id] = ["ist", "soll", "min", "lagerort", "split"]; });
  }
  // Update Bereiche membership (Admin/Manager only)
  const _changedBereiche = [];
  if ((U.role === "admin" || U.role === "manager") && window._aeBereicheChecked) {
    (D.bereiche||[]).forEach(br => {
      const wasIn = (br.artikel||[]).some(ba => ba.artikelId === f.id);
      const nowIn = window._aeBereicheChecked.has(br.id);
      if (wasIn === nowIn) return;
      br.artikel = br.artikel || [];
      if (nowIn) br.artikel.push({artikelId: f.id, soll: 0});
      else br.artikel = br.artikel.filter(ba => ba.artikelId !== f.id);
      _changedBereiche.push(br);
    });
  }
  save();
  closeModal();
  render();
  if (typeof sbSaveArtikel === "function") {
    const _err = e => { console.error("sbSaveArtikel:", e); toast(LANG==="vi"?"⚠ Lỗi lưu lên server":"⚠ Speichern auf Server fehlgeschlagen","e"); };
    sbSaveArtikel(f, { sids: Object.keys(_bestChanges).filter(sid => _bestChanges[sid].length === 5) , fields: ["ist","soll","min","lagerort","split"] }).then(() =>
      Promise.all(Object.entries(_bestChanges).filter(([, fl]) => fl.length < 5).map(([sid, fl]) => sbSaveArtikel(f, { meta: false, sids: [sid], fields: fl })))
    ).catch(_err);
  }
  _changedBereiche.forEach(br => { if (typeof sbSaveBereich === "function") sbSaveBereich(br).catch(e => console.error("sbSaveBereich:", e)); });
  // Auto-migrate base64 images to Storage URLs (fire & forget)
  if (typeof sbMigrateBase64 === "function") sbMigrateBase64(f);
  if (typeof logActivity === "function") logActivity(isEdit?"art.edit":"art.create", `${artN(f)} (${f.sku})`, {id:f.id,name:f.name,sku:f.sku});
  toast("✓","s");
  } catch(err) { console.error("aeSave error:", err); toast("❌ Fehler: " + err.message, "e"); }
}
function delArtikel(id) {
  const a = D.artikel.find(x=>x.id===id);
  cConfirm(`${artN(a)} ${t("c.delete")}?`, () => {
    if (typeof logActivity === "function") logActivity("art.delete", artN(a), {id,name:a?.name,sku:a?.sku});
    D.artikel = D.artikel.filter(x=>x.id!==id);
    save(); render();
    if (typeof sb !== "undefined") sb.from("artikel").update({ deleted_at: new Date().toISOString() }).eq("id", id).then(({ error }) => { if (error) console.error("sbDelArtikel:", error.message); });
    toast("✓","i");
  });
}

// ═══ ARTICLE DETAIL IMAGE GALLERY ═══
function adGallerySet(artId, idx) {
  const a = D.artikel.find(x => x.id === artId);
  if (!a || !a.bilder?.length) return;
  window._adGalleryIdx = idx;
  const img = document.getElementById("artDetailMainImg");
  if (img) img.src = a.bilder[idx];
  const counter = document.getElementById("artDetailImgCounter");
  if (counter) counter.textContent = `${idx + 1} / ${a.bilder.length}`;
  // Update thumbnails
  a.bilder.forEach((_, i) => {
    const th = document.getElementById(`adThumb_${i}`);
    if (th) th.className = i === idx ? "on" : "";
  });
}

function adGalleryNext(artId, dir) {
  const a = D.artikel.find(x => x.id === artId);
  if (!a || !a.bilder?.length) return;
  let idx = (window._adGalleryIdx || 0) + dir;
  if (idx < 0) idx = a.bilder.length - 1;
  if (idx >= a.bilder.length) idx = 0;
  adGallerySet(artId, idx);
}

// ═══ QUICK BOOKING (+1/-1 direct from article detail) ═══
function quickBook(artId, stId, typ, menge) {
  if (_actionLock) return;
  _actionLock = true; setTimeout(() => _actionLock = false, 1000);
  const perm = typ === "eingang" ? "eingang" : "ausgang";
  if (!can(U.role, perm)) { toast(LANG==="vi"?"Không có quyền":"Keine Berechtigung","e"); return; }
  const a = D.artikel.find(x=>x.id===artId);
  if (!a) return;
  const isE = typ === "eingang";
  const ist = a.istBestand[stId] || 0;
  if (!isE && ist < menge) { toast(LANG==="vi"?"Không đủ hàng":"Kein Bestand","e"); return; }
  const ort = document.getElementById(`qbort_${stId}`)?.value || "";
  const _lo = locSetIst(a, stId, isE ? ist + menge : Math.max(0, ist - menge), ort);
  const _qbBew = { id:uid(), typ, artikelId:artId, standortId:stId, menge, datum:nw(), benutzer:U.id, referenz:"QUICK", notiz:"", lieferantId:"", lagerort:_lo };
  D.bewegungen.unshift(_qbBew);
  save();
  if (typeof sbSaveArtikel === "function") sbSaveArtikel(a, {meta:false,sids:[stId],fields:["ist"]}).catch(e=>console.error("sbArt:",e));
  if (typeof sbSaveBewegung === "function") sbSaveBewegung(_qbBew).catch(e=>console.error("sbBew:",e));
  // Re-open detail to show updated stock
  closeModal();
  showArtikelDetail(artId);
  const stName = D.standorte.find(s=>s.id===stId)?.name||"";
  toast(`${isE?"+":"-"}${menge} ${artN(a)} (${stName})`,"s");
  if (typeof logActivity === "function") logActivity("quick", `${isE?"+":"-"}${menge} ${artN(a)} @ ${stName}`, {artikel:artN(a),menge,typ,standort:stName});
}
