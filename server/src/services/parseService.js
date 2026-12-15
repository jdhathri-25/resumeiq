const fs = require('fs');
const path = require('path');

const extractTextFromPdf = async (filePath) => {
  // Dynamically require pdf-parse to avoid test-time issues
  const pdfParse = require('pdf-parse');
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text || '';
};

const extractTextFromDocx = async (filePath) => {
  const mammoth = require('mammoth');
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value || '';
};

const extractTextFromFile = async (filePath, originalName) => {
  const ext = path.extname(originalName || filePath).toLowerCase();

  if (ext === '.pdf') {
    return extractTextFromPdf(filePath);
  } else if (ext === '.docx') {
    return extractTextFromDocx(filePath);
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }
};

const extractTextFromBuffer = async (buffer, mimeType) => {
  if (mimeType === 'application/pdf') {
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    return data.text || '';
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/docx'
  ) {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  }
  throw new Error(`Unsupported content type: ${mimeType}`);
};

module.exports = { extractTextFromFile, extractTextFromBuffer };
