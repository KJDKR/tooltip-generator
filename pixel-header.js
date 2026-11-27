// Six-row bitmap capitals traced in the style of the supplied alphabet sheet.
const DOT_LETTERS={
A:['01110','10001','10001','11111','10001','10001'],B:['11110','10001','11110','10001','10001','11110'],C:['01110','10001','10000','10000','10001','01110'],D:['11110','10001','10001','10001','10001','11110'],E:['11111','10000','11110','10000','10000','11111'],G:['01111','10000','10111','10001','10001','01110'],H:['10001','10001','11111','10001','10001','10001'],I:['111','010','010','010','010','111'],L:['10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001'],O:['01110','10001','10001','10001','10001','01110'],P:['11110','10001','11110','10000','10000','10000'],R:['11110','10001','11110','10100','10010','10001'],S:['01111','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','01110'],Y:['10001','01010','00100','00100','00100','00100'],0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['110','001','010','100','111'],3:['110','001','010','001','110'],4:['101','101','111','001','001'],5:['111','100','110','001','110']};
DOT_LETTERS.V=['10001','10001','10001','10001','01010','00100'];
function dotTextWidth(text,pixel){return Array.from(text).reduce((w,c)=>w+(DOT_LETTERS[c][0].length+1)*pixel,0)-pixel;}
function dotPattern(ops,rows,x,y,pixel,color){rows.forEach((row,j)=>Array.from(row).forEach((cell,i)=>{if(cell==='1')ops.push({type:'rect',x:x+i*pixel,y:y+j*pixel,width:pixel,height:pixel,color});}));}
function dotText(ops,text,x,y,pixel,color){for(const c of text){const rows=DOT_LETTERS[c];dotPattern(ops,rows,x,y,pixel,color);x+=(rows[0].length+1)*pixel;}}
function dotFrame(width,height,theme){
 const ops=[];
 // Horizontal pixel runs make fixed stair steps, independent of box aspect ratio.
 for(let row=0;row<height;row++){
  const edge=Math.min(row,height-1-row),inset=edge===0?4:edge===1?2:edge===2?1:0;
  ops.push({type:'rect',x:inset,y:row,width:width-2*inset,height:1,color:edge<2?theme.accent:theme.edge});
  if(row>=2&&row<height-2){const inner=edge===2?3:2;ops.push({type:'rect',x:inner,y:row,width:width-2*inner,height:1,color:theme.bottom});}
 }
 return ops;
}
function pixelHeader(){
 const theme=rarityTheme(),rarity=$('rarity').value,level=starLevel();
 const rarityWidth=dotTextWidth(rarity,2)+16,starWidth=level?Math.min(5,level)*12+(level>5?12:0)+12:24;
 const rarityOps=dotFrame(rarityWidth,28,theme);dotText(rarityOps,rarity,8,8,2,theme.accent);
 const starOps=dotFrame(starWidth,28,theme);
 const star=['000111000','011111110','011101110','111000111','110000011','111000111','011010110','011111110','000111000'];
 for(let i=0;i<Math.min(5,level);i++)dotPattern(starOps,star,7+i*12,9,1,'#FFAA00');
 if(level>5){const x=7+5*12;dotPattern(starOps,['001111100','011111110','111111111','111111111','111111111','111111111','111111111','011111110','001111100'],x,9,1,'#FF5555');dotText(starOps,String(level-5),x+3,11,1,theme.bottom);}
 if(!level)dotText(starOps,'0',10,11,1,theme.accent);
 const iconOps=dotFrame(70,70,theme);
 return {theme,rarityWidth,starWidth,rarityOps,starOps,iconOps};
}
function pixelBox(ops,width,height,label){
 const unit=Number($('size').value)/16,svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" shape-rendering="crispEdges">'+ops.map(op=>op.type==='image'?'<image href="'+op.src+'" x="'+op.x+'" y="'+op.y+'" width="'+op.width+'" height="'+op.height+'" style="image-rendering:pixelated"/>':'<rect x="'+op.x+'" y="'+op.y+'" width="'+op.width+'" height="'+op.height+'" fill="'+op.color+'"/>').join('')+'</svg>';
 const img=document.createElement('img');img.className='pixel-box';img.alt=label;img.width=width*unit;img.height=height*unit;img.style.width=width*unit+'px';img.style.height=height*unit+'px';img.src='data:image/svg+xml;base64,'+btoa(svg);return img;
}
const renderBeforePixels=render;
render=function(){
 renderBeforePixels();const design=pixelHeader(),header=document.createElement('div');header.className='item-header';
 const iconOps=design.iconOps.slice();if(itemIcon){const ratio=Math.min(54/itemIcon.naturalWidth,54/itemIcon.naturalHeight),w=itemIcon.naturalWidth*ratio,h=itemIcon.naturalHeight*ratio;iconOps.push({type:'image',x:(70-w)/2,y:(70-h)/2,width:w,height:h,src:iconData});}
 const icon=pixelBox(iconOps,70,70,'아이템 아이콘');
 const heading=document.createElement('div');heading.className='item-heading';const name=document.createElement('div');name.className='item-name';const title=document.createElement('span');title.className='item-name-text';title.textContent=$('item-name').value||'Item Name';name.append(title);
 const badges=document.createElement('div');badges.className='pixel-badges';badges.append(pixelBox(design.rarityOps,design.rarityWidth,28,$('rarity').value),pixelBox(design.starOps,design.starWidth,28,starLevel()+'성'));
 heading.append(name,badges);header.append(icon,heading);$('tooltip').children[0].replaceWith(header);
};
const pixelBodyBuilder=buildBodyModel;
// Earlier handlers predate the pixel header; finish each edit with the final renderer.
for(const id of ['editor','item-name','rarity','stars'])$(id).addEventListener('input',()=>render());
$('animate').addEventListener('change',()=>render());
$('stars').addEventListener('change',()=>{$('stars').value=starLevel();render();});
buildImageModel=function(text){
 const model=pixelBodyBuilder(text),design=pixelHeader(),unit=Number($('size').value)/16;
 for(const op of model.ops)op.y+=86*unit;
 const ops=[];
 function add(list,x,y){for(const op of list)ops.push({...op,x:(op.x+x)*unit,y:(op.y+y)*unit,width:op.width*unit,height:op.height*unit});}
 add(design.iconOps,0,0);add(design.rarityOps,84,40);add(design.starOps,84+design.rarityWidth+8,40);
 if(itemIcon){const ratio=Math.min(54*unit/itemIcon.naturalWidth,54*unit/itemIcon.naturalHeight),w=itemIcon.naturalWidth*ratio,h=itemIcon.naturalHeight*ratio;ops.push({type:'image',x:(70*unit-w)/2,y:(70*unit-h)/2,width:w,height:h,image:itemIcon,src:iconData});}
 const name=pixelBodyBuilder(Array.from($('item-name').value||'Item Name').join('&r'));const ctx=document.createElement('canvas').getContext('2d');let right=0;
 for(const op of name.ops)if(op.type==='text'){ops.push({...op,x:op.x+84*unit,y:op.y+7*unit,color:design.theme.accent,shadow:shadowColor(design.theme.accent)});ctx.font=op.font;right=Math.max(right,op.x+ctx.measureText(op.text).width);}
 model.ops.unshift(...ops);model.width=Math.ceil(Math.max(model.width,320*unit,right+84*unit+30,(84+design.rarityWidth+8+design.starWidth)*unit+30));model.height+=86*unit;model.theme=design.theme;model.background=design.theme.bottom;model.border=design.theme.accent;return model;
};
