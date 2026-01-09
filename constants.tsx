
export const COLORS = {
  primary: 'bg-[#2563EB]',
  primaryHover: 'hover:bg-[#1D4ED8]',
  secondary: 'bg-slate-100',
  textMain: 'text-slate-900',
  textMuted: 'text-slate-600',
  accent: 'text-[#2563EB]',
  brand: 'text-[#2563EB]'
};

export const SPREADSHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbypwWadirE78X7JKlWthsuz2tq5sjCpwzV143EDMSwbhhCMLM1nYtb2tN-Ipi_IoONC/exec"; 

export const EBOOK_DOWNLOAD_URL = "https://drive.google.com/uc?export=download&id=1gEDAwRbCQYDlvCaAhnB1hDouS6x6m8Lt";

export const FAQ_ITEMS = [
  { q: "Do I need expensive supplements?", a: "No. This guide focuses on biological timing, light exposure, and hydration protocols using things you already have at home." },
  { q: "How much time does it take daily?", a: "The protocols take less than 15 minutes total, integrated into your existing morning and evening routines." },
  { q: "Is this a restrictive diet?", a: "Absolutely not. We focus on 'When' and 'How' you eat to support your gut-brain axis, not calorie counting." }
];

export const RECENT_SIGNUPS = [
  "Sarah from New York", "Michael from London", "Emma from Sydney", "David from Austin", "Chloe from Toronto"
];

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Do you often wake up feeling like your body never truly rested?",
    options: [
      { label: "Every single morning", value: "always" },
      { label: "A few times a week", value: "frequent" },
      { label: "Rarely, I feel refreshed", value: "rare" },
      { label: "I struggle to fall asleep", value: "insomnia" }
    ]
  },
  {
    id: 2,
    question: "How does your body feel 30 minutes after a heavy meal?",
    options: [
      { label: "I feel heavy and foggy", value: "foggy" },
      { label: "I get a sudden energy crash", value: "crash" },
      { label: "Bloated and uncomfortable", value: "bloated" },
      { label: "Energized and light", value: "good" }
    ]
  },
  {
    id: 3,
    question: "Which 'Signal' is your body sending most often?",
    options: [
      { label: "Persistent headaches", value: "headache" },
      { label: "Mid-afternoon brain fog", value: "fog" },
      { label: "Erratic moods & stress", value: "stress" },
      { label: "Lack of motivation", value: "motivation" }
    ]
  }
];
