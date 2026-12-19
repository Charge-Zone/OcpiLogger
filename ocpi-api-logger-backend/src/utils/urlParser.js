function segments(value){if(typeof value!=="string"||!value.trim())return[];try{return new URL(value).pathname.split("/").filter(Boolean);}catch{return value.split("?")[0].split("#")[0].split("/").filter(Boolean);}}
function marker(s){return s.findIndex(x=>x.toLowerCase()==="location"||x.toLowerCase()==="locations");}
function extractLocationIdFromUrl(url){const s=segments(url),i=marker(s);return i>=0?s[i+3]||null:null;}
function extractEvseIdFromUrl(url){const s=segments(url),i=marker(s);return i>=0?s[i+4]||null:null;}
module.exports={extractLocationIdFromUrl,extractEvseIdFromUrl};