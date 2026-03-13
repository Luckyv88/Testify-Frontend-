import { create } from 'zustand';

export const useTestStore = create((set, get) => ({
  currentSession: null,
  currentQuestionIndex: 0,
  answers: {},
  timeRemaining: 0,
  isSubmitting: false,

  setSession: (session) =>
    set({
      currentSession: session,
      currentQuestionIndex: 0,
      answers: {},
      timeRemaining: session.mode === 'exam' ? session.totalQuestions * 60 : 0,
      isSubmitting: false,
    }),

  answerQuestion: (index, option) =>
    set((state) => ({ answers: { ...state.answers, [index]: option } })),

  nextQuestion: () =>
    set((state) => ({
      currentQuestionIndex: Math.min(
        state.currentQuestionIndex + 1,
        (state.currentSession?.totalQuestions || 1) - 1
      ),
    })),

  prevQuestion: () =>
    set((state) => ({ currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0) })),

  setTimeRemaining: (updater) =>
    set((state) => ({ timeRemaining: typeof updater === 'function' ? updater(state.timeRemaining) : updater })),

  setSubmitting: (val) => set({ isSubmitting: val }),

  resetTest: () =>
    set({ currentSession: null, currentQuestionIndex: 0, answers: {}, timeRemaining: 0, isSubmitting: false }),
}));
