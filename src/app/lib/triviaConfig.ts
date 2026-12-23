export interface Round1Question {
  id: 'q1' | 'q2';
  question: string;
  options: ['Yes', 'No'];
  correctAnswer: 'Yes' | 'No';
  // Edit these short facts anytime to match your exact copy!
  fact: string;
}

export interface Round2Question {
  id: 'challenge' | 'action' | 'value' | 'hesitation';
  question: string;
  subtitle?: string;
  options: string[];
  allowOther?: boolean;
}

export const ROUND_1_QUESTIONS: Round1Question[] = [
  {
    id: 'q1',
    question:
      'Can someone have an eye condition without experiencing pain or noticeable symptoms?',
    options: ['Yes', 'No'],
    correctAnswer: 'Yes',
    fact: 'Many eye conditions — like glaucoma and early diabetic eye disease — develop silently with no pain or obvious warning signs. Regular eye checks catch them early!',
  },
  {
    id: 'q2',
    question: "Can diabetes affect a person's eyesight?",
    options: ['Yes', 'No'],
    correctAnswer: 'Yes',
    fact: 'Yes! High blood sugar over time can damage tiny blood vessels in the retina (diabetic retinopathy), making routine eye screenings essential for people living with diabetes.',
  },
];

export const ROUND_2_QUESTIONS: Round2Question[] = [
  {
    id: 'challenge',
    question: 'What is your biggest challenge when accessing eye-care services?',
    options: [
      'Cost of consultation and treatment.',
      'Distance or lack of nearby eye-care facilities.',
      'Difficulty finding qualified eye-care professionals.',
      'Lack of awareness about when to seek eye care.',
      'Difficulty accessing affordable prescription glasses.',
      "I haven't experienced any challenges.",
    ],
  },
  {
    id: 'action',
    question:
      'When you experience an eye problem or notice a change in your vision, what do you typically do?',
    options: [
      'Visit an eye-care professional.',
      'Visit a pharmacy or purchase eye drops.',
      'Search for solutions online.',
      'Ignore it or wait for it to resolve.',
      'Ask friends or family for recommendations.',
      'Other.',
    ],
    allowOther: true,
  },
  {
    id: 'value',
    question:
      'Which of these services would be most valuable to you in a digital eye-care platform?',
    options: [
      'Preliminary eye screening and risk assessment.',
      'Booking appointments with eye-care professionals.',
      'Access to affordable prescription glasses.',
      'Digital storage of prescriptions and eye-health records.',
      'Eye-health monitoring, reminders and check-ins.',
      'Reliable eye-health information and education.',
    ],
  },
  {
    id: 'hesitation',
    question: 'What would make you hesitant to use a digital eye-care platform?',
    options: [
      'Concerns about the accuracy of its services.',
      'Privacy and security concerns.',
      'Cost of accessing its services.',
      'Lack of trust in digital healthcare.',
      'Preference for physical consultations.',
      'Nothing; I would be willing to try it.',
    ],
  },
];
