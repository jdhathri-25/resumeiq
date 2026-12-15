import jsPDF from 'jspdf';

const scoreColor = (score) => {
  if (score >= 75) return [16, 185, 129]; // emerald
  if (score >= 50) return [245, 158, 11]; // amber
  return [239, 68, 68]; // red
};

export const exportAnalysisPDF = (analysis) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const { result, resumeFileName, targetRole, overallScore, atsScore, readinessScore, createdAt } = analysis;

  const pageW = 210;
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = 15;

  const addPage = () => {
    doc.addPage();
    y = 15;
  };

  const checkPage = (needed = 20) => {
    if (y + needed > 280) addPage();
  };

  // Header
  doc.setFillColor(30, 41, 59); // slate-800
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('ResumeIQ Analysis Report', margin, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`File: ${resumeFileName || 'Resume'}`, margin, 26);
  doc.text(`Role: ${targetRole || 'General'}  |  Date: ${new Date(createdAt).toLocaleDateString()}`, margin, 32);
  y = 50;

  // Scores section
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Score Summary', margin, y);
  y += 8;

  const scores = [
    { label: 'Overall Score', value: overallScore },
    { label: 'ATS Score', value: atsScore },
    { label: 'Readiness', value: readinessScore },
  ];

  scores.forEach((s, i) => {
    const x = margin + i * 62;
    const [r, g, b] = scoreColor(s.value);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(x, y, 55, 25, 3, 3, 'F');
    doc.setTextColor(r, g, b);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`${s.value}`, x + 8, y + 14);
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(s.label, x + 8, y + 21);
  });
  y += 35;

  // Readiness Breakdown
  if (result?.readiness_breakdown) {
    checkPage(50);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Readiness Breakdown', margin, y);
    y += 7;

    Object.entries(result.readiness_breakdown).forEach(([key, val]) => {
      checkPage(12);
      const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(label, margin, y + 4);
      // Bar background
      doc.setFillColor(226, 232, 240);
      doc.roundedRect(margin + 50, y, 100, 5, 1, 1, 'F');
      // Bar fill
      const [r, g, b] = scoreColor(val);
      doc.setFillColor(r, g, b);
      doc.roundedRect(margin + 50, y, val, 5, 1, 1, 'F');
      doc.setTextColor(60, 60, 60);
      doc.text(`${val}`, margin + 155, y + 4);
      y += 10;
    });
    y += 5;
  }

  // Section Scores
  if (result?.section_scores) {
    checkPage(50);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Section Scores', margin, y);
    y += 7;

    Object.entries(result.section_scores).forEach(([key, val]) => {
      checkPage(12);
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(label, margin, y + 4);
      doc.setFillColor(226, 232, 240);
      doc.roundedRect(margin + 40, y, 100, 5, 1, 1, 'F');
      const [r, g, b] = scoreColor(val);
      doc.setFillColor(r, g, b);
      doc.roundedRect(margin + 40, y, val, 5, 1, 1, 'F');
      doc.setTextColor(60, 60, 60);
      doc.text(`${val}`, margin + 145, y + 4);
      y += 10;
    });
    y += 5;
  }

  // Strengths
  if (result?.strengths?.length) {
    checkPage(40);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Strengths', margin, y);
    y += 7;
    result.strengths.forEach((s) => {
      checkPage(12);
      doc.setFillColor(16, 185, 129);
      doc.circle(margin + 2, y + 1.5, 1.5, 'F');
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(s, contentW - 10);
      doc.text(lines, margin + 7, y + 3);
      y += lines.length * 5 + 3;
    });
    y += 3;
  }

  // Weaknesses
  if (result?.weaknesses?.length) {
    checkPage(40);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Areas to Improve', margin, y);
    y += 7;
    result.weaknesses.forEach((w) => {
      checkPage(12);
      doc.setFillColor(239, 68, 68);
      doc.circle(margin + 2, y + 1.5, 1.5, 'F');
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(w, contentW - 10);
      doc.text(lines, margin + 7, y + 3);
      y += lines.length * 5 + 3;
    });
    y += 3;
  }

  // Improvement Suggestions
  if (result?.improvement_suggestions?.length) {
    checkPage(50);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Improvement Suggestions', margin, y);
    y += 7;
    result.improvement_suggestions.forEach((s, i) => {
      checkPage(15);
      doc.setFillColor(99, 102, 241);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.roundedRect(margin, y - 3, 7, 7, 1, 1, 'F');
      doc.text(`${i + 1}`, margin + 2.5, y + 2);
      doc.setTextColor(60, 60, 60);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const lines = doc.splitTextToSize(s, contentW - 12);
      doc.text(lines, margin + 10, y + 2);
      y += lines.length * 5 + 4;
    });
    y += 3;
  }

  // Career Recommendations
  if (result?.career_recommendations?.length) {
    checkPage(60);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Career Recommendations', margin, y);
    y += 7;
    result.career_recommendations.forEach((rec) => {
      checkPage(35);
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(margin, y, contentW, 28, 2, 2, 'F');
      const [r, g, b] = scoreColor(rec.match);
      doc.setTextColor(r, g, b);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`${rec.match}%`, margin + contentW - 20, y + 10);
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(10);
      doc.text(rec.role, margin + 4, y + 8);
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      const reasonLines = doc.splitTextToSize(rec.reason, contentW - 30);
      doc.text(reasonLines, margin + 4, y + 14);
      doc.text(`India: ${rec.salary_range_inr}  |  US: ${rec.salary_range_usd}  |  Growth: ${rec.growth}`, margin + 4, y + 24);
      y += 32;
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8);
    doc.text(`ResumeIQ — Page ${i} of ${pageCount}`, pageW / 2, 290, { align: 'center' });
  }

  const fileName = `ResumeIQ-Analysis-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
};
