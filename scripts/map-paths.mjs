import { readFileSync,writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const source=JSON.parse(readFileSync(process.argv[2],'utf8'))
const world=JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-110m.json',import.meta.url),'utf8'))
function draw(shape,project) {
  const polygons=shape.type==='Polygon'?[shape.coordinates]:shape.coordinates
  return polygons.flatMap(polygon=>polygon.map(ring=>ring.map((point,i)=>{
    const [x,y]=project(point)
    return (i===0?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)
  }).join('')+'Z')).join('')
}
const german=source.features.map(f=>({name:f.properties.shapeName,d:draw(f.geometry,([lon,lat])=>[30+(lon-5.8)*45,29+(55.6-lat)*65])}))
const europeanIds=['008','040','056','070','100','112','191','196','203','208','233','246','250','276','300','348','352','372','380','428','440','442','498','499','528','578','616','620','642','643','688','703','705','724','752','756','792','804','807','826']
const europe=feature(world,world.objects.countries).features.filter(f=>europeanIds.includes(f.id)).map(f=>{
  const projection=([lon,lat])=>[
    Math.max(-1550,Math.min(1550,40+(lon+12)*12)),
    Math.max(-900,Math.min(900,26+(71-lat)*14.4))
  ]
  const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
  const regional=polygons.filter(poly=>poly[0].some(([lon,lat])=>lon>-30&&lon<44&&lat>33&&lat<72))
  return {id:f.id,d:draw({type:'MultiPolygon',coordinates:regional},projection)}
})
writeFileSync(new URL('../src/data/map-paths.json',import.meta.url),JSON.stringify({german,europe}))
