const RARITIES={COMMON:'#FFFFFF',UNCOMMON:'#55FF55',RARE:'#5555FF',EPIC:'#AA00AA',LEGENDARY:'#FFAA00',MYTHIC:'#FF55FF',DIVINE:'#55FFFF',SPECIAL:'#FF5555',ULTIMATE:'#AA0000'};
let itemIcon=null,iconData='',iconVersion=0;
function starLevel(){return Math.max(0,Math.min(10,Math.trunc(Number($('stars').value)||0)));}
function starText(){const level=starLevel();return '✪'.repeat(Math.min(5,level))+(level>5?'➊➋➌➍➎'[level-6]:'');}
function mixColor(hex,factor){return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*factor).toString(16).padStart(2,'0')).join('');}
function rarityTheme(){const accent=RARITIES[$('rarity').value]||RARITIES.LEGENDARY;return {accent,top:mixColor(accent,.28),bottom:mixColor(accent,.10),edge:mixColor(accent,.55)};}
const renderBody=render;
render=function(){
 renderBody();const tooltip=$('tooltip'),theme=rarityTheme();
 tooltip.style.setProperty('--accent',theme.accent);tooltip.style.setProperty('--theme-top',theme.top);tooltip.style.setProperty('--theme-bottom',theme.bottom);tooltip.style.setProperty('--theme-edge',theme.edge);
 const header=document.createElement('div');header.className='item-header';
 const frame=document.createElement('div');frame.className='item-icon';
 if(iconData){const image=document.createElement('img');image.src=iconData;image.alt='업로드한 아이템 아이콘';frame.append(image);}else{frame.textContent='?';frame.setAttribute('aria-label','아이콘을 업로드하세요');}
 const title=document.createElement('div');title.className='item-heading';
 const name=document.createElement('div');name.className='item-name';
 const nameText=document.createElement('span');nameText.className='item-name-text';nameText.textContent=$('item-name').value||'Item Name';name.append(nameText);
 if(starLevel()){const stars=document.createElement('span');stars.className='item-stars';stars.textContent='✪'.repeat(Math.min(5,starLevel()));if(starLevel()>5){const extra=document.createElement('span');extra.className='extra-star';extra.textContent='➊➋➌➍➎'[starLevel()-6];stars.append(extra);}name.append(stars);}
 const badge=document.createElement('div');badge.className='rarity-badge';const badgeText=document.createElement('span');badgeText.className='badge-label';badgeText.textContent=$('rarity').value;badge.append(badgeText);
 title.append(name,badge);header.append(frame,title);tooltip.prepend(header);
 tooltip.setAttribute('aria-label',name.textContent+' · '+badge.textContent+'\n'+$('tooltip').getAttribute('aria-label'));
};
for(const id of ['item-name','rarity','stars'])$(id).addEventListener('input',render);
$('stars').addEventListener('change',()=>{$('stars').value=starLevel();render();});
$('item-icon').addEventListener('change',async event=>{
 const file=event.target.files[0];if(!file)return;const version=++iconVersion;
 $('icon-status').textContent='아이콘을 읽고 있습니다…';
 try{
  if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type))throw new Error('PNG, JPG, WebP, GIF, BMP 파일을 선택하세요.');
  const url=URL.createObjectURL(file),image=new Image();
  try{await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('이미지를 읽지 못했습니다.'));image.src=url;});
   const canvas=document.createElement('canvas'),ratio=Math.min(1,512/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const normalized=canvas.toDataURL('image/png'),decoded=new Image();await new Promise((resolve,reject)=>{decoded.onload=resolve;decoded.onerror=()=>reject(new Error('아이콘 변환에 실패했습니다.'));decoded.src=normalized;});
   if(version!==iconVersion)return;itemIcon=decoded;iconData=normalized;$('icon-status').textContent=file.name+' · 적용됨';render();
  }finally{URL.revokeObjectURL(url);}
 }catch(error){if(version===iconVersion)$('icon-status').textContent=error.message;}
});
$('remove-icon').addEventListener('click',()=>{iconVersion++;itemIcon=null;iconData='';$('item-icon').value='';$('icon-status').textContent='로컬 이미지 파일을 선택하세요.';render();});
const buildBodyModel=buildImageModel;
buildImageModel=function(text){
 const model=buildBodyModel(text),size=Number($('size').value),unit=size/16,headerHeight=86*unit,theme=rarityTheme();
 for(const op of model.ops)op.y+=headerHeight;
 const nameModel=buildBodyModel(Array.from($('item-name').value||'Item Name').join('&r'));
 const measure=document.createElement('canvas').getContext('2d');
 function textWidth(m){let width=0;for(const op of m.ops){if(op.type==='text'){measure.font=op.font;width=Math.max(width,op.x+measure.measureText(op.text).width);}}return width;}
 let titleWidth=textWidth(nameModel);
 // The title is plain text; the selected rarity always determines its color.
 const headerOps=[];
 for(const op of nameModel.ops){if(op.type!=='text')continue;headerOps.push({...op,x:op.x+84*unit,y:op.y+7*unit,color:theme.accent,shadow:shadowColor(theme.accent)});}
 if(starLevel()){const starsModel=buildBodyModel('&6'+'✪'.repeat(Math.min(5,starLevel()))+(starLevel()>5?'&c'+'➊➋➌➍➎'[starLevel()-6]:''));for(const op of starsModel.ops)if(op.type==='text')headerOps.push({...op,x:op.x+84*unit+titleWidth+8*unit,y:op.y+7*unit});titleWidth+=8*unit+textWidth(starsModel);}
 const labelModel=buildBodyModel($('rarity').value);
 const labelWidth=textWidth(labelModel)+16*unit;
 headerOps.unshift({type:'chamfer',x:84*unit,y:40*unit,width:labelWidth,height:24*unit,cut:4*unit,color:theme.accent},{type:'chamfer',x:86*unit,y:42*unit,width:labelWidth-4*unit,height:20*unit,cut:3*unit,color:theme.bottom});
 for(const op of labelModel.ops){if(op.type==='text')headerOps.push({...op,x:op.x+92*unit,y:op.y+45*unit,color:theme.accent,shadow:shadowColor(theme.accent)});}
 headerOps.unshift({type:'chamfer',x:0,y:0,width:70*unit,height:70*unit,cut:7*unit,color:theme.edge},{type:'chamfer',x:2*unit,y:2*unit,width:66*unit,height:66*unit,cut:6*unit,color:theme.accent},{type:'chamfer',x:4*unit,y:4*unit,width:62*unit,height:62*unit,cut:5*unit,color:theme.top});
 if(itemIcon){const ratio=Math.min(54*unit/itemIcon.naturalWidth,54*unit/itemIcon.naturalHeight),w=itemIcon.naturalWidth*ratio,h=itemIcon.naturalHeight*ratio;headerOps.push({type:'image',x:(70*unit-w)/2,y:(70*unit-h)/2,width:w,height:h,image:itemIcon,src:iconData});}
 model.ops.unshift(...headerOps);model.width=Math.ceil(Math.max(model.width,320*unit,titleWidth+84*unit+30,labelWidth+84*unit+30));model.height=Math.ceil(model.height+headerHeight);model.theme=theme;model.background=theme.bottom;model.border=theme.accent;return model;
};
function chamferPoints(op){const {x,y,width:w,height:h,cut:c}=op;return [[x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]];}
