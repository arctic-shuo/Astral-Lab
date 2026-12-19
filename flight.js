const labKeys=['sandbox','quantum','spin','orbital','gravity','star']
words.push(['星海航线','Solar System to Cosmos','太陽系から宇宙へ','От Солнца до Вселенной','Vom Sonnensystem ins All'],['连续漫游','Cruise','連続飛行','Полёт','Rundflug'],['滚轮缩放 · 拖动旋转','Scroll to travel · Drag to rotate','スクロールで移動・ドラッグで回転','Прокрутка и вращение','Scrollen und ziehen'])
// Older embeds can still call the old entry point. Render via the same router.
function atlas(id){
 const key='#atlas/'+(id||'orbits')
 if(location.hash===key)route()
 else location.hash=key
}
