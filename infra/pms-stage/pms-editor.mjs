// Review-only replacement candidate for existing editor asset. Inject existing verified API.
export function createPmsEditor({api,notify=()=>{},capability=()=>false}){
 const base='/api/admin/pms';let selected='3',active,config,panel,dirty=false,busy=false;
 const el=(tag,text)=>{let n=document.createElement(tag);if(text)n.textContent=text;return n;};
 function markDirty(){dirty=true;for(const b of panel.querySelectorAll('[data-requires-saved]'))b.disabled=true;}
 function field(label,value,handler,opts){const l=el('label',label),n=el(opts?'select':'input');n.setAttribute('aria-label',label);if(opts)for(const [id,name] of opts){let o=el('option',name);o.value=id;n.append(o);}n.value=value||'';n.disabled=!handler||busy;n.maxLength=80;n.autocomplete='off';if(handler){const update=()=>{handler(n.value);markDirty();};if(opts)n.onchange=update;else n.oninput=update;}l.append(n);return l;}
 async function mount(target){panel=target;panel.replaceChildren(el('h2','Kết nối IVS HotelCare · Mô phỏng'));if(!capability('pms:owner'))return;try{config=await api(base+'/config');if(!config.properties.includes(selected))selected=config.properties[0];if(!selected)return;active=await api(base+'/properties/'+selected);dirty=false;render();}catch{notify('Không thể tải cấu hình mô phỏng.',true);}}
 function render(){
  let s=active.settings;panel.replaceChildren(el('h2','IVS HotelCare · Staging giả lập'),el('p','LIVE đang khóa · Đặt ngay chưa kích hoạt · Không gửi đơn, không cập nhật giá/tồn phòng.'));
  const prop=field('Cơ sở',selected,v=>{},config.properties.map(p=>[p,['aster','birch'].includes(p)?p[0].toUpperCase()+p.slice(1)+' TEST':'Hotel '+p]));prop.querySelector('select').onchange=async e=>{if(dirty&&!confirm('Bỏ thay đổi chưa lưu?')){e.target.value=selected;return;}selected=e.target.value;await mount(panel);};panel.append(prop);
  const policy=config.settingsByProperty[selected];let mode=field('Chế độ',s.mode,v=>{},[['disabled','OFF'],['test','STAGING giả lập']]);mode.querySelector('select').onchange=e=>{const v=e.target.value;const data=v==='test'?{provider:'hotelcare',mode:'test',...policy,timezone:'Asia/Ho_Chi_Minh',priceMode:'after-tax',roomMappings:[],rateMappings:[]}:{provider:'manual',mode:'disabled',endpoint:'',tenantId:'',clientId:'',externalPropertyId:'',credentialRef:'',timezone:'Asia/Ho_Chi_Minh',priceMode:'unspecified',roomMappings:[],rateMappings:[]};active.settings=data;dirty=true;render();};panel.append(mode);
  for(const [k,label] of [['endpoint','Endpoint registry'],['tenantId','Tenant ID'],['clientId','Client ID'],['externalPropertyId','Property ID'],['credentialRef','Tham chiếu khóa'],['timezone','Múi giờ']])panel.append(field(label,s[k],null));
  panel.append(field('Giá thuế',s.priceMode,v=>s.priceMode=v,[['unspecified','Chưa xác nhận'],['before-tax','Trước thuế'],['after-tax','Sau thuế']]));
  panel.append(el('p','Không nhập token, mật khẩu, URL. Chỉ dùng giá trị do máy chủ cấp.'));
  for(const [key,title,list] of [['roomMappings','Ánh xạ hạng phòng',active.catalog?.rooms],['rateMappings','Ánh xạ gói giá',active.catalog?.rates]]){
   const sec=el('section');sec.append(el('h3',title));if(list?.length){sec.append(el('p',list.map(r=>r.id+(r.code?' ('+r.code+')':'')).join(', ')));}for(const [i,row] of s[key].entries()){const line=el('div');line.append(field(title+' nội bộ '+(i+1),row.localId,v=>row.localId=v),field(title+' PMS '+(i+1),row.externalId,v=>row.externalId=v));const del=el('button','Xóa ánh xạ');del.type='button';del.disabled=busy;del.onclick=()=>{s[key].splice(i,1);dirty=true;render()};line.append(del);sec.append(line);}
   const add=el('button','Thêm '+title.toLowerCase());add.type='button';add.disabled=busy||s.mode!=='test';add.onclick=()=>{s[key].push({localId:'',externalId:''});dirty=true;render()};sec.append(add);panel.append(sec);
  }
  panel.append(el('h3','Kết quả mô phỏng'),el('p',active.state+' · '+(active.lastTest?.code||'Chưa kiểm tra')),el('h3','Nhật ký kết nối'));
  const ul=el('ul');for(const e of active.journal)ul.append(el('li',e.at+' · '+e.event+' · '+e.code));panel.append(ul);
  function btn(label,op,allow){const b=el('button',label);b.type='button';if(op==='import'||op==='test')b.dataset.requiresSaved='1';b.disabled=busy||!allow;b.onclick=async()=>{if((op==='test'||op==='import')&&dirty){notify('Lưu cấu hình trước khi kiểm tra.',true);return;}busy=true;render();try{active=await api(base+'/properties/'+selected+(op==='save'?'':'/'+op),{method:op==='save'?'PUT':'POST',body:{revision:active.revision,...op==='save'?{settings:s}:{}}});dirty=false;notify(op==='stop'?'Đã ngắt mô phỏng (LIVE vẫn khóa).':'Đã xử lý mô phỏng.');}catch{notify('Không thể hoàn tất. Tải lại để kiểm tra.',true);}finally{busy=false;render();}};panel.append(b)}
  btn('Lưu cấu hình','save',true);btn('Kiểm tra HTTPS / chỉ đọc','test',!dirty&&s.mode==='test');btn('Import catalog và kiểm tra ánh xạ','import',!dirty&&s.mode==='test');btn('Ngắt kết nối','stop',true);
 }
 return {mount,isDirty:()=>dirty};
}
