'use strict'
// A portable observing view has no dependency on the current login or URL query.
function view30(withLocation=false,href=location.href){
 const fields=new URLSearchParams({t,utc:+utc,x:pan[0],y:pan[1],id:target.id,s:scale,
  f:+focusMode,sky:+sky,view:+chart,body:homeBody,mode:mode19,compact:+compact19,
  yaw,pitch,zoom,az,alt,fov,...(withLocation?{lat:o[2],lon:o[3]}:{})})
 let url=new URL(href)
 if(!/^https?:$/.test(url.protocol))return '#'+fields
 url.username='';url.password='';url.search='';url.hash=fields.toString()
 return url.href
}
function share30(){
 const web=/^https?:$/.test(location.protocol)
 return '<p>'+L('分享時間、目標與視角。預設不含座標，接收者會看到合歡山的天空。','Share time, target and view. Without coordinates, the sky defaults to Hehuanshan.')+'</p>'+
 flex(btn('copy',web?L('複製連結','Copy link'):L('複製觀測碼','Copy view code'),'link'),
 btn('copyloc',L('包含精確座標並複製','Copy with precise coordinates'),'map-pin'))+
 '<div id="export30" hidden><label for="manual23">'+L('可直接選取複製','Select to copy manually')+'</label><textarea id="manual23" rows="3" readonly style="width:100%;resize:vertical;display:block;margin:6px 0;padding:9px;background:#081320;color:#c9def3;border:1px solid #395271;border-radius:8px;overflow-wrap:anywhere"></textarea></div>'+
 '<p>'+L('包含座標時，所有取得連結或觀測碼的人都能讀取經緯度。自訂座標採 UTC。','Anyone with a location-enabled link or code can read the coordinates. Custom coordinates use UTC.')+'</p>'+
 '<label for="view30">'+L('還原觀測畫面','Restore a view')+'</label><input id="view30" type="text" maxlength="2048" autocomplete="off" spellcheck="false" placeholder="'+L('貼上連結或 # 開頭的觀測碼','Paste a link or a code starting with #')+'">'+
 btn('restore30',L('開啟觀測畫面','Open view'),'arrow-right-left')
}
function restore30(input){
 const raw=input.trim(),index=raw.indexOf('#')
 if(index<0||raw.length>2048)return false
 let p=new URLSearchParams(raw.slice(index+1))
 if(!p.get('id')||!Object.hasOwn(map,p.get('id'))||!p.get('t')?.trim()||!Number.isFinite(+p.get('t'))||+p.get('t')<min||+p.get('t')>max)return false
 if(p.has('lat')||p.has('lon')){
  if(!['lat','lon'].every(k=>p.get(k)?.trim()&&Number.isFinite(+p.get(k)))||Math.abs(+p.get('lat'))>90||Math.abs(+p.get('lon'))>180)return false
 }
 // Only parse the fragment. Never visit a pasted URL or save the pasted text.
 let previous=state()
 if(!applyHash23(p))return false
 trail.push(previous);if(trail.length>40)trail.shift()
 visited22=true;back=null;openPanel('')
 return true
}
function about30(){
 return '<details id="about30" class="health29"><summary>'+L('關於星軌時空','About ChronoOrbit')+' · v3.0</summary><p>'+
 L('時間、觀測站與星圖在瀏覽器運算。收藏、歷史和偏好儲存在目前瀏覽器。離線與網站版的紀錄各自保存。','Time, observer and sky calculations run in your browser. Saved views, history and preferences are stored locally. The offline file and website have separate storage.')+'</p><p>'+
 L('可在「分享」貼上觀測連結或觀測碼。若資料有疑問，請開啟事件中的「資料核對」。','Paste a link or view code in Share. Open Cross-check in any event for its source and model differences.')+'</p></details>'
}
