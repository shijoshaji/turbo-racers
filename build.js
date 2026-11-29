// Builds dist/index.html (publish this) from index.html (your editable copy).
// Run: node build.js     Needs: npm i -D esbuild
const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const src=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const m=src.match(/<script>([\s\S]*)<\/script>/);
// hide the brand text behind a scrambled form
const brand='shijoshaji.in', key=37;
let js=m[1].replace(/const BRAND=\[[\d,]+\]\.map\(n=>String\.fromCharCode\(n\)\)\.join\(""\);/,
 `const BRAND=[${[...brand].map((c,i)=>c.charCodeAt(0)^(key+i)).reverse()}].reverse().map((n,i)=>String.fromCharCode(n^(${key}+i))).join("");`);
if(js===m[1])throw new Error('brand line not found');
js=esbuild.transformSync(js,{minify:true,format:'iife',charset:'utf8',legalComments:'none'}).code.replace(/<\/script/gi,'<\\/script');
const css=s=>esbuild.transformSync(s,{loader:'css',minify:true,charset:'utf8'}).code.trim();
let head=src.slice(0,m.index).replace(/<style>([\s\S]*?)<\/style>/,(_,c)=>'<style>'+css(c)+'</style>').replace(/\n+/g,'');
head=head.replace(/<!DOCTYPE html>/i,'<!DOCTYPE html>\n<!-- (c) '+brand+'. All rights reserved. -->\n');
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist/index.html'),head+'<script>'+js+'</script>'+src.slice(m.index+m[0].length));
if(fs.existsSync(path.join(__dirname,'trailer.mp4')))fs.copyFileSync(path.join(__dirname,'trailer.mp4'),path.join(__dirname,'dist/trailer.mp4'));
console.log('built dist/');
