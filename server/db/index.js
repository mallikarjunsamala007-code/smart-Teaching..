import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const defaultData = {
  users: [],
  students: [],
  lessons: [],
  quizzes: []
};

export const initializeDb = () => {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
};

export const readDb = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return defaultData;
  }
};

export const writeDb = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};
