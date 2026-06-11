import PDFDocument from 'pdfkit';

export const createWorksheetPDF = (content, stream) => {
  const doc = new PDFDocument({ size: 'LETTER', margin: 50 });

  doc.pipe(stream);

  // Title
  doc.fillColor('#2F4F4F').fontSize(24).text(content.title || 'Bible Worksheet', { align: 'center' });
  doc.moveDown();

  // Instructions
  doc.fillColor('#2F4F4F').fontSize(14).text(content.instructions || '', { align: 'left' });
  doc.moveDown();

  // Content rendering based on type
  if (content.type === 'word search' && content.elements && content.elements.grid) {
    const grid = content.elements.grid;
    const cellSize = 30;
    const startX = (doc.page.width - grid[0].length * cellSize) / 2;
    let currentY = doc.y;

    doc.fillColor('#000000');
    grid.forEach((row, rowIndex) => {
      row.forEach((cell, cellIndex) => {
        doc.rect(startX + cellIndex * cellSize, currentY + rowIndex * cellSize, cellSize, cellSize).stroke();
        doc.fontSize(16).text(cell, startX + cellIndex * cellSize, currentY + rowIndex * cellSize + 8, {
          width: cellSize,
          align: 'center'
        });
      });
    });

    doc.moveDown((grid.length * cellSize) / 12 + 1);
    doc.fillColor('#2F4F4F').fontSize(12).text('Find these words: ' + (content.elements.wordsToFind || []).join(', '));
  } else if (content.type === 'letter tracing' && content.elements && content.elements.letters) {
    const letters = Array.isArray(content.elements.letters) ? content.elements.letters : [content.elements.letters];
    doc.fontSize(40).fillColor('#cccccc');
    letters.forEach(line => {
      doc.text(line, { characterSpacing: 10 });
      doc.moveDown();
    });
    doc.fillColor('#2F4F4F');
  } else if (content.type.includes('memory verse') && content.elements) {
    if (content.type.includes('tracing') && content.elements.letters) {
      const letters = Array.isArray(content.elements.letters) ? content.elements.letters : [content.elements.letters];
      doc.fontSize(30).fillColor('#cccccc');
      letters.forEach(line => {
        doc.text(line, { characterSpacing: 8 });
        doc.moveDown();
      });
    } else if (content.type.includes('fill-in-the-blank') && content.elements.verseWithBlanks) {
      doc.fontSize(18).text(content.elements.verseWithBlanks, { align: 'center', lineGap: 10 });
      doc.moveDown();
      doc.fontSize(12).text('Word Bank: ' + (content.elements.missingWords || []).join(', '), { align: 'center' });
    } else if (content.type.includes('copywork') && content.elements.verse) {
      doc.fontSize(18).text(content.elements.verse, { align: 'center' });
      doc.moveDown(2);
      const lines = content.elements.linesCount || 5;
      for (let i = 0; i < lines; i++) {
        doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
        doc.moveDown(2);
      }
    } else if (content.type.includes('coloring') && content.elements.description) {
      doc.fontSize(20).text('Coloring Page', { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).italic().text(content.elements.description, { align: 'center' });
      doc.moveDown(5);
      doc.rect(50, doc.y, doc.page.width - 100, 300).stroke();
      doc.fontSize(12).text('(Illustration space)', doc.page.width / 2 - 50, doc.y + 140);
    } else if (content.elements.verse) {
      doc.fontSize(18).italic().text(`"${content.elements.verse}"`, { align: 'center' });
      doc.fontSize(14).text(`- ${content.elements.reference}`, { align: 'right' });
    }
    doc.fillColor('#2F4F4F');
  } else if (content.type === 'lesson plan' && content.elements) {
    doc.fontSize(16).text('Objective:', { underline: true });
    doc.fontSize(12).text(content.elements.objective);
    doc.moveDown();
    doc.fontSize(16).text('Story Summary:', { underline: true });
    doc.fontSize(12).text(content.elements.summary);
    doc.moveDown();
    doc.fontSize(16).text('Discussion Questions:', { underline: true });
    (content.elements.questions || []).forEach((q, i) => {
      doc.fontSize(12).text(`${i + 1}. ${q}`);
    });
    doc.moveDown();
    doc.fontSize(16).text('Activities:', { underline: true });
    (content.elements.activities || []).forEach((a, i) => {
      doc.fontSize(12).text(`- ${a}`);
    });
  } else if (content.type === 'writing prompts' && content.elements && content.elements.prompts) {
    content.elements.prompts.forEach((prompt, index) => {
      if (index > 0) doc.addPage();
      doc.fontSize(16).text(prompt, { align: 'left' });
      doc.moveDown(2);

      // Picture space for Kindergarten
      if (content.ageGroup && content.ageGroup.toLowerCase().includes('kindergarten')) {
        doc.rect(50, doc.y, doc.page.width - 100, 150).stroke();
        doc.fontSize(10).text('(Draw a picture here)', { align: 'center' });
        doc.moveDown(10);
      }

      const lines = content.ageGroup && content.ageGroup.toLowerCase().includes('kindergarten') ? 8 : 15;
      for (let i = 0; i < lines; i++) {
        doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
        doc.moveDown(2);
      }
    });
  } else if (content.type === 'prayer journal' && content.elements && content.elements.sections) {
    doc.fontSize(18).text(content.elements.variation || 'My Prayer Journal', { align: 'center', underline: true });
    doc.moveDown();
    content.elements.sections.forEach(section => {
      doc.fontSize(14).text(section.title, { underline: true });
      doc.fontSize(12).italic().text(section.prompt);
      doc.moveDown(4);
      doc.rect(50, doc.y - 45, doc.page.width - 100, 40).stroke();
      doc.moveDown();
    });
  } else if (content.type === 'weekly curriculum' && content.elements && content.elements.days) {
    content.elements.days.forEach((day, index) => {
      if (index > 0) doc.addPage();
      doc.fontSize(20).text(`Day ${day.day || (index + 1)}`, { align: 'center', underline: true });
      doc.moveDown();
      doc.fontSize(14).text('Bible Reading:', { bold: true });
      doc.fontSize(12).text(day.reading);
      doc.moveDown();
      doc.fontSize(14).text('Activity:', { bold: true });
      doc.fontSize(12).text(day.activity);
      doc.moveDown();
      doc.fontSize(14).text('Craft Idea:', { bold: true });
      doc.fontSize(12).text(day.craft);
      doc.moveDown();
      doc.fontSize(14).text('Memory Verse:', { bold: true });
      doc.fontSize(12).text(day.memoryVerse);
    });
  } else if (content.type === 'sunday school lesson' && content.elements) {
    doc.fontSize(12).text(`Duration: ${content.elements.duration} | Version: ${content.elements.version}`, { align: 'right' });
    doc.moveDown();
    doc.fontSize(16).text('Scripture Reference:', { underline: true });
    doc.fontSize(12).text(content.elements.scripture);
    doc.moveDown();
    doc.fontSize(16).text('Opening Activity:', { underline: true });
    doc.fontSize(12).text(content.elements.openingActivity);
    doc.moveDown();
    doc.fontSize(16).text('Bible Story Summary:', { underline: true });
    doc.fontSize(12).text(content.elements.summary);
    doc.moveDown();
    doc.fontSize(16).text('Discussion Questions:', { underline: true });
    (content.elements.questions || []).forEach((q, i) => {
      doc.fontSize(12).text(`${i + 1}. ${q}`);
    });
    doc.moveDown();
    doc.fontSize(16).text('Application Activity:', { underline: true });
    doc.fontSize(12).text(content.elements.application);
    doc.moveDown();
    doc.fontSize(16).text('Closing Prayer:', { underline: true });
    doc.fontSize(12).text(content.elements.closingPrayer);
  } else if (content.type === 'vbs planner' && content.elements && content.elements.days) {
    content.elements.days.forEach((day, index) => {
      if (index > 0) doc.addPage();
      doc.fontSize(22).text(`VBS Day ${day.day || (index + 1)}: ${day.theme}`, { align: 'center', color: '#4B0082' });
      doc.moveDown();
      doc.fontSize(16).text('Main Activity:');
      doc.fontSize(12).text(day.activity);
      doc.moveDown();
      doc.fontSize(16).text('Craft:');
      doc.fontSize(12).text(day.craft);
      doc.moveDown();
      doc.fontSize(16).text('Snack Idea:');
      doc.fontSize(12).text(day.snack);
    });
  } else if (content.type === 'quiz' && content.elements && content.elements.questions) {
    content.elements.questions.forEach((q, i) => {
      doc.fontSize(14).text(`${i + 1}. ${q.text}`);
      if (q.type === 'multiple choice' && q.options) {
        q.options.forEach((opt, j) => {
          doc.fontSize(12).text(`   [ ] ${opt}`);
        });
      } else if (q.type === 'true/false') {
        doc.fontSize(12).text(`   True / False`);
      } else if (q.type === 'short answer') {
        doc.moveDown(0.5);
        doc.moveTo(70, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
      }
      doc.moveDown();
    });
  } else if (content.elements) {
    doc.fillColor('#2F4F4F');
    content.elements.forEach(el => {
      if (typeof el === 'string') {
        doc.fontSize(12).text(el);
      } else if (el.text) {
        doc.fontSize(el.fontSize || 12).text(el.text);
      }
      doc.moveDown(0.5);
    });
  } else {
    doc.fontSize(12).text(JSON.stringify(content, null, 2));
  }

  doc.end();
};
