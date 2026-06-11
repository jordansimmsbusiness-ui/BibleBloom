import openai from '../config/openai.js';

export const generateWorksheetContent = async (ageGroup, theme, type) => {
  const prompt = `
    Create content for a Bible worksheet.
    Age Group: ${ageGroup}
    Bible Story/Theme: ${theme}
    Worksheet Type: ${type}

    The worksheet should be black and white, kid-friendly, and suitable for printing.
    Supported types include: coloring page, letter tracing, number practice, memory verse, matching game, word search, preschool activity, writing prompts, prayer journal, weekly curriculum, sunday school lesson, vbs planner.
    Themes could be specific Bible stories like Noah's Ark, Creation, David & Goliath, or concepts like Fruit of the Spirit.

    Provide the content in a structured JSON format.
    Required fields:
    - title: A catchy title for the worksheet
    - instructions: Clear instructions for the child
    - type: The worksheet type
    - ageGroup: The requested age group
    - elements: An object or array containing the content.
        - For 'word search': include 'grid' (2D array) and 'wordsToFind' (array).
        - For 'letter tracing' or 'memory verse (tracing)': include 'letters' (string or array of strings to trace).
        - For 'memory verse' (general): include 'verse' (text) and 'reference'.
        - For 'memory verse (fill-in-the-blank)': include 'verseWithBlanks' (text with ___ for missing words) and 'missingWords' (array).
        - For 'memory verse (copywork)': include 'verse' and 'linesCount' (number of blank lines to provide).
        - For 'coloring page' or 'memory verse (coloring)': include 'description' of what should be in the illustration.
        - For 'matching game': include 'leftColumn' and 'rightColumn' arrays.
        - For 'lesson plan': include 'objective', 'summary', 'questions' (array), 'activities' (array).
        - For 'quiz': include 'questions' array. Each question should have 'text', 'type' (multiple choice, true/false, matching, short answer), 'options' (if MC), and 'answer'.
        - For 'writing prompts': include 'prompts' (array of strings).
        - For 'prayer journal': include 'variation' (prayer requests, gratitude, daily devotion) and 'sections' (array of {title, prompt}).
        - For 'weekly curriculum': include 'days' (array of 5 objects: {day, reading, activity, craft, memoryVerse}).
        - For 'sunday school lesson': include 'duration', 'version', 'scripture', 'openingActivity', 'summary', 'questions' (array), 'application', 'closingPrayer'.
        - For 'vbs planner': include 'days' (array of 5 objects: {day, theme, activity, craft, snack}).
    
    The tone should be encouraging and educational.
    Return ONLY JSON.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a helpful assistant that generates Bible worksheet content for kids. You output structured JSON.' },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
};
