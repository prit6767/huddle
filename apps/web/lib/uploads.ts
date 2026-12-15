export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_FILES_PER_QUOTE = 10;
export function validateFiles(files: {name:string;size:number}[], existingCount=0): string | null {
  if(files.length + existingCount > MAX_FILES_PER_QUOTE) return 'Use no more than 10 files per quote.';
  for(const file of files){
    if(!/\.(pdf|jpe?g|png|heic)$/i.test(file.name)) return `${file.name}: choose a PDF, JPG, PNG, or HEIC file.`;
    if(file.size===0) return `${file.name} is empty.`;
    if(file.size>MAX_FILE_BYTES) return `${file.name} is larger than 20 MB.`;
  }
  return null;
}
