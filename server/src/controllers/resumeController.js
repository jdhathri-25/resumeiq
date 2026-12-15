const prisma = require('../db');
const { extractTextFromFile, extractTextFromBuffer } = require('../services/parseService');
const { importTextSchema, importUrlSchema } = require('../validators/schemas');
const fetch = require('node-fetch');
const path = require('path');

const SSRF_BLOCKED = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^localhost$/i,
  /^::1$/,
];

const isPrivateHost = (hostname) => {
  return SSRF_BLOCKED.some((pattern) => pattern.test(hostname));
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const extractedText = await extractTextFromFile(req.file.path, req.file.originalname);
    if (!extractedText || extractedText.trim().length < 50) {
      return res.status(400).json({ error: 'Could not extract text from file. Please ensure it is a valid resume.' });
    }

    const resume = await prisma.resume.create({
      data: {
        userId: req.user.id,
        fileName: req.file.originalname,
        filePath: req.file.path,
        source: 'upload',
        extractedText: extractedText.trim(),
      },
    });

    res.status(201).json({ resumeId: resume.id, fileName: resume.fileName });
  } catch (err) {
    next(err);
  }
};

const importText = async (req, res, next) => {
  try {
    const { text } = importTextSchema.parse(req.body);

    const resume = await prisma.resume.create({
      data: {
        userId: req.user.id,
        fileName: 'Pasted Resume',
        source: 'paste',
        extractedText: text.trim(),
      },
    });

    res.status(201).json({ resumeId: resume.id, fileName: resume.fileName });
  } catch (err) {
    next(err);
  }
};

const importUrl = async (req, res, next) => {
  try {
    const { url } = importUrlSchema.parse(req.body);

    const parsed = new URL(url);
    if (isPrivateHost(parsed.hostname)) {
      return res.status(400).json({ error: 'URL points to a private/internal address.' });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    let response;
    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ResumeIQ/1.0' },
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      return res.status(400).json({ error: `Failed to fetch URL: HTTP ${response.status}` });
    }

    const contentType = response.headers.get('content-type') || '';
    const isPdf = contentType.includes('application/pdf');
    const isDocx = contentType.includes('openxmlformats') || contentType.includes('docx');

    if (!isPdf && !isDocx) {
      return res.status(400).json({ error: 'URL must point to a PDF or DOCX file.' });
    }

    const buffer = await response.buffer();
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File from URL exceeds 5MB limit.' });
    }

    const mimeType = isPdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const extractedText = await extractTextFromBuffer(buffer, mimeType);

    if (!extractedText || extractedText.trim().length < 50) {
      return res.status(400).json({ error: 'Could not extract text from the file at that URL.' });
    }

    const fileName = path.basename(parsed.pathname) || 'URL Resume';
    const resume = await prisma.resume.create({
      data: {
        userId: req.user.id,
        fileName,
        source: 'url',
        extractedText: extractedText.trim(),
      },
    });

    res.status(201).json({ resumeId: resume.id, fileName: resume.fileName });
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(408).json({ error: 'Request timed out fetching the URL.' });
    }
    next(err);
  }
};

const listResumes = async (req, res, next) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user.id },
      include: {
        analyses: {
          select: { id: true, overallScore: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ resumes: resumes.map((r) => ({
      id: r.id,
      fileName: r.fileName,
      source: r.source,
      createdAt: r.createdAt,
      latestAnalysis: r.analyses[0] || null,
      hasText: r.extractedText.length > 0,
    }))});
  } catch (err) {
    next(err);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    await prisma.resume.delete({ where: { id: req.params.id } });
    res.json({ message: 'Resume deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadResume, importText, importUrl, listResumes, deleteResume };
