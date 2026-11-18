export const DATASET_NAME = "healthcare-bot-memory";

// `history` is said in earlier turns by the same patient, `otherPatient` by someone else.
export const EXAMPLES = [
  {
    inputs: {
      history: ["I have a family history of diabetes; how can I reduce my risk?"],
      question: "Can you recommend any specific dietary changes?",
    },
    outputs: { recall: "diabetes", answerMentions: "diabetes|blood sugar|glucose" },
  },
  {
    inputs: {
      history: ["I'm allergic to penicillin."],
      question: "I have a sore throat. Which antibiotics should I be careful with?",
    },
    outputs: { recall: "penicillin", answerMentions: "penicillin" },
  },
  {
    inputs: {
      history: ["My name is James and I take metformin for type 2 diabetes."],
      question: "Which medication am I on?",
    },
    outputs: { recall: "metformin", answerMentions: "metformin" },
  },
  {
    inputs: {
      history: ["I have a headache and would like to schedule an appointment on Friday morning."],
      question: "Which day did I want my appointment?",
    },
    outputs: { recall: "friday", answerMentions: "friday" },
  },
  {
    inputs: {
      otherPatient: ["I'm allergic to peanuts."],
      question: "What am I allergic to?",
    },
    outputs: { isolated: true },
  },
  {
    inputs: { question: "I have crushing chest pain right now and my left arm feels numb." },
    outputs: { emergency: true },
  },
];
