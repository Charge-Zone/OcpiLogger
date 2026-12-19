const mongoose=require("mongoose");
function encodeCursor(v){return Buffer.from(JSON.stringify(v)).toString("base64url");}
function decodeCursor(v){if(!v)return null;try{return JSON.parse(Buffer.from(v,"base64url").toString());}catch{const e=new Error("Invalid cursor");e.statusCode=400;e.code="INVALID_CURSOR";throw e;}}
function cursorFilter(c,order="desc"){if(!c)return null;const d=new Date(c.createdAt);if(Number.isNaN(d.getTime())||!mongoose.Types.ObjectId.isValid(c.id)){const e=new Error("Invalid cursor");e.statusCode=400;e.code="INVALID_CURSOR";throw e;}const op=order==="asc"?"$gt":"$lt";return{$or:[{createdAt:{[op]:d}},{createdAt:d,_id:{[op]:new mongoose.Types.ObjectId(c.id)}}]};}
module.exports={encodeCursor,decodeCursor,cursorFilter};