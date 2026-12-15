import {copyFile,mkdir,readFile,readdir} from 'node:fs/promises';
const pkg=JSON.parse(await readFile(new URL('../node_modules/pdfjs-dist/package.json',import.meta.url),'utf8'));
const dir=new URL('../public/pdf/',import.meta.url);await mkdir(dir,{recursive:true});
await copyFile(new URL('../node_modules/pdfjs-dist/build/pdf.worker.min.mjs',import.meta.url),new URL(`pdf.worker.${pkg.version}.mjs`,dir));
const ocr=new URL('../public/ocr/',import.meta.url);await mkdir(ocr,{recursive:true});
await copyFile(new URL('../node_modules/tesseract.js/dist/worker.min.js',import.meta.url),new URL('worker.min.js',ocr));
const core=new URL('../node_modules/tesseract.js-core/',import.meta.url);
for(const file of await readdir(core))if(file.includes('.wasm'))await copyFile(new URL(file,core),new URL(file,ocr));
await copyFile(new URL('../node_modules/@tesseract.js-data/eng/4.0.0/eng.traineddata.gz',import.meta.url),new URL('eng.traineddata.gz',ocr));
