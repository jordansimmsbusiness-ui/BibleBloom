import dotenv from 'dotenv';

dotenv.config();

class MockOpenAI {
  constructor() {
    this.chat = {
      completions: {
        create: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                title: 'Mock Bible Worksheet',
                instructions: 'This is a mock worksheet because OPENAI_API_KEY is missing.',
                elements: ['Element 1', 'Element 2']
              })
            }
          }]
        })
      }
    };
  }
}

const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key'
  ? new (await import('openai')).default({ apiKey: process.env.OPENAI_API_KEY })
  : new MockOpenAI();

export default openai;
