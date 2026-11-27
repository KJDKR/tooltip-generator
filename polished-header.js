// Smooth interiors and fixed pixel bevels share the same drawing operations in exports.
dotFrame=function(width,height,theme){
 const ops=[{type:'gradient',x:2,y:2,width:width-4,height:height-4,top:mixColor(theme.accent,.38),bottom:mixColor(theme.accent,.10)}];
 for(let row=0;row<height;row++){
  const edge=Math.min(row,height-1-row),inset=edge===0?4:edge===1?2:edge===2?1:0;
  if(edge<3)ops.push({type:'rect',x:inset,y:row,width:width-2*inset,height:1,color:row<3?(row===1?theme.accent:theme.edge):mixColor(theme.accent,row===height-1?.38:.55)});
  else{ops.push({type:'rect',x:0,y:row,width:1,height:1,color:theme.edge},{type:'rect',x:1,y:row,width:1,height:1,color:theme.accent},{type:'rect',x:2,y:row,width:1,height:1,color:mixColor(theme.accent,.45)},{type:'rect',x:width-3,y:row,width:1,height:1,color:mixColor(theme.accent,.45)},{type:'rect',x:width-2,y:row,width:1,height:1,color:theme.accent},{type:'rect',x:width-1,y:row,width:1,height:1,color:theme.edge});}
 }
 return ops;
};
pixelHeader=function(){
 const theme=rarityTheme(),rarity=$('rarity').value,line=Number($('line-height').value)*16,gap=Math.max(0,line-14),iconSize=14+gap+28+6;
 const rarityWidth=dotTextWidth(rarity,2)+16,rarityOps=dotFrame(rarityWidth,28,theme);
 dotText(rarityOps,rarity,9,9,2,mixColor(theme.accent,.22));dotText(rarityOps,rarity,8,8,2,theme.accent);
 const stars=starText()||'0',probe=document.createElement('canvas').getContext('2d');probe.font='16px MinecraftSymbols';
 const starWidth=Math.ceil(probe.measureText(stars).width)+16;
 return {theme,rarityWidth,starWidth,rarityOps,starOps:dotFrame(starWidth,28,theme),iconOps:dotFrame(iconSize,iconSize,theme),iconSize,gap,line,headingOffset:6,headerHeight:iconSize+gap,stars};
};
function boxSvg(ops,width,height){
 let defs='',body='';ops.forEach((op,i)=>{
  if(op.type==='gradient'){defs+='<linearGradient id="g'+i+'" x2="0" y2="1"><stop stop-color="'+op.top+'"/><stop offset="1" stop-color="'+op.bottom+'"/></linearGradient>';body+='<rect x="'+op.x+'" y="'+op.y+'" width="'+op.width+'" height="'+op.height+'" fill="url(#g'+i+')"/>';}
  else if(op.type==='image')body+='<image href="'+op.src+'" x="'+op.x+'" y="'+op.y+'" width="'+op.width+'" height="'+op.height+'" style="image-rendering:pixelated"/>';
  else body+='<rect x="'+op.x+'" y="'+op.y+'" width="'+op.width+'" height="'+op.height+'" fill="'+op.color+'"/>';
 });return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'"><defs>'+defs+'</defs>'+body+'</svg>';
}
pixelBox=function(ops,width,height,label){const unit=Number($('size').value)/16,img=document.createElement('img');img.className='pixel-box';img.alt=label;img.style.width=width*unit+'px';img.style.height=height*unit+'px';img.src='data:image/svg+xml;base64,'+btoa(boxSvg(ops,width,height));return img;};
render=function(){
 renderBody();const d=pixelHeader(),unit=Number($('size').value)/16,t=$('tooltip');
 for(const [key,value] of Object.entries({accent:d.theme.accent,'theme-top':d.theme.top,'theme-bottom':d.theme.bottom,'theme-edge':d.theme.edge}))t.style.setProperty('--'+key,value);
 const header=document.createElement('div');header.className='item-header polished-header';header.style.gap=8*unit+'px';header.style.marginBottom=d.gap*unit+'px';
 const iconOps=d.iconOps.slice();if(itemIcon){const ratio=Math.min((d.iconSize-12)/itemIcon.naturalWidth,(d.iconSize-12)/itemIcon.naturalHeight),w=itemIcon.naturalWidth*ratio,h=itemIcon.naturalHeight*ratio;iconOps.push({type:'image',x:(d.iconSize-w)/2,y:(d.iconSize-h)/2,width:w,height:h,src:iconData});}
 const heading=document.createElement('div');heading.className='polished-heading';const name=document.createElement('div');name.className='polished-name';const title=document.createElement('span');title.className=$('name-style').value==='bold'?'item-name-text title-bold':'item-name-text';title.textContent=$('item-name').value||'Item Name';name.append(title);
 heading.style.paddingTop=d.headingOffset*unit+'px';name.style.position='relative';name.style.top='-3px';
 const badges=document.createElement('div');badges.className='pixel-badges';badges.style.marginTop=d.gap*unit+'px';
 const starBox=document.createElement('div');starBox.className='font-star-box';starBox.append(pixelBox(d.starOps,d.starWidth,28,starLevel()+'성'));
 const symbols=document.createElement('span');symbols.className='font-star-label';symbols.textContent='✪'.repeat(Math.min(5,starLevel()))||'0';if(starLevel()>5){const extra=document.createElement('span');extra.className='extra-star';extra.textContent='➊➋➌➍➎'[starLevel()-6];symbols.append(extra);}starBox.append(symbols);
 badges.append(pixelBox(d.rarityOps,d.rarityWidth,28,$('rarity').value));if(starLevel()>0)badges.append(starBox);heading.append(name,badges);header.append(pixelBox(iconOps,d.iconSize,d.iconSize,'아이템 아이콘'),heading);t.prepend(header);
 t.setAttribute('aria-label',title.textContent+' · '+$('rarity').value+' · '+starLevel()+'성\n'+t.getAttribute('aria-label'));
};
$('name-style').addEventListener('input',()=>render());
buildImageModel=function(text){
 const model=buildBodyModel(text),d=pixelHeader(),unit=Number($('size').value)/16,left=d.iconSize+8;
 for(const op of model.ops)op.y+=d.headerHeight*unit;
 const ops=[];function add(list,x,y){for(const op of list)ops.push({...op,x:(op.x+x)*unit,y:(op.y+y)*unit,width:op.width*unit,height:op.height*unit});}
 add(d.iconOps,0,0);add(d.rarityOps,left,d.line+d.headingOffset);if(starLevel()>0)add(d.starOps,left+d.rarityWidth+8,d.line+d.headingOffset);
 if(itemIcon){const ratio=Math.min((d.iconSize-12)*unit/itemIcon.naturalWidth,(d.iconSize-12)*unit/itemIcon.naturalHeight),w=itemIcon.naturalWidth*ratio,h=itemIcon.naturalHeight*ratio;ops.push({type:'image',x:(d.iconSize*unit-w)/2,y:(d.iconSize*unit-h)/2,width:w,height:h,image:itemIcon,src:iconData});}
 const name=buildBodyModel(($('name-style').value==='bold'?'&l':'')+Array.from($('item-name').value||'Item Name').join($('name-style').value==='bold'?'&r&l':'&r')),ctx=document.createElement('canvas').getContext('2d');let right=0;
 for(const op of name.ops)if(op.type==='text'){ops.push({...op,x:op.x+left*unit,y:op.y+d.headingOffset*unit-3,color:d.theme.accent,shadow:shadowColor(d.theme.accent)});ctx.font=op.font;right=Math.max(right,op.x+ctx.measureText(op.text).width);}
 const starModel=buildBodyModel('&6'+'✪'.repeat(Math.min(5,starLevel()))+(starLevel()>5?'&c'+'➊➋➌➍➎'[starLevel()-6]:'')||( '&60'));
 if(!starLevel())starModel.ops=buildBodyModel('&60').ops;
 for(const op of starModel.ops)if(starLevel()>0&&op.type==='text')ops.push({...op,x:op.x+(left+d.rarityWidth+16)*unit,y:op.y+(d.line+d.headingOffset+7)*unit});
 model.ops.unshift(...ops);model.width=Math.ceil(Math.max(model.width,240*unit,right+left*unit+30,(left+d.rarityWidth+(starLevel()>0?8+d.starWidth:0))*unit+30));model.height+=d.headerHeight*unit;model.theme=d.theme;model.background=d.theme.bottom;model.border=d.theme.accent;return model;
};
