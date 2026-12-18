// Copies Leaflet + MarkerCluster from node_modules into www/vendor and points index.html at them,
// so the APK does not depend on a CDN. Run after `npm install`.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),www=path.join(root,'www'),nm=path.join(root,'node_modules');
const copy=(from,to)=>{fs.mkdirSync(path.dirname(to),{recursive:true});fs.cpSync(from,to,{recursive:true});};
const L=path.join(nm,'leaflet','dist'),M=path.join(nm,'leaflet.markercluster','dist');
copy(path.join(L,'leaflet.js'),path.join(www,'vendor/leaflet/leaflet.js'));
copy(path.join(L,'leaflet.css'),path.join(www,'vendor/leaflet/leaflet.css'));
copy(path.join(L,'images'),path.join(www,'vendor/leaflet/images'));
for(const f of ['leaflet.markercluster.js','MarkerCluster.css','MarkerCluster.Default.css'])copy(path.join(M,f),path.join(www,'vendor/markercluster',f));
const file=path.join(www,'index.html');let h=fs.readFileSync(file,'utf8');
const map={'leaflet.min.css':'vendor/leaflet/leaflet.css','leaflet.min.js':'vendor/leaflet/leaflet.js','MarkerCluster.min.css':'vendor/markercluster/MarkerCluster.css','MarkerCluster.Default.min.css':'vendor/markercluster/MarkerCluster.Default.css','leaflet.markercluster.js':'vendor/markercluster/leaflet.markercluster.js'};
let n=0;
for(const [k,v] of Object.entries(map)){h=h.replace(new RegExp('https://cdnjs\\.cloudflare\\.com/ajax/libs/[^"]*/'+k.replace(/\./g,'\\.'),'g'),()=>{n++;return v;});}
if(n!==5)throw new Error('expected 5 CDN references, replaced '+n);
fs.writeFileSync(file,h);console.log('vendored, 5 references rewritten');
