'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import quizData from '../../lesson.json';

type GameState = 'loading' | 'ready' | 'question' | 'feedback' | 'gameover';

const PlayPage = () => {
  const [gameState, setGameState] = useState<GameState>('loading');
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [scorePop, setScorePop] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [timer, setTimer] = useState(20);

  // Memoize the shuffled questions to prevent reshuffling on every render
  const shuffledQuestions = useMemo(() => {
    return [...quizData.questions].sort(() => Math.random() - 0.5).slice(0, 10);
  }, []);

  // Initialize questions and start the game
  useEffect(() => {
    setQuestions(shuffledQuestions);
    setGameState('ready');
  }, [shuffledQuestions]);

  // Timer logic for the question state
  useEffect(() => {
    if (gameState !== 'question') return;

    if (timer === 0) {
      handleAnswerClick(null); // Timeout is treated as a wrong answer
      return;
    }

    const interval = setInterval(() => {
      setTimer((t) => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, timer]);

  // Automatic transitions between game states
  useEffect(() => {
    if (gameState === 'ready') {
      const timeout = setTimeout(() => setGameState('question'), 1500); // Get ready screen lasts 1.5 seconds
      return () => clearTimeout(timeout);
    }

    if (gameState === 'feedback') {
      const timeout = setTimeout(() => {
        const nextQuestionIndex = currentQuestionIndex + 1;
        if (nextQuestionIndex < questions.length) {
          setCurrentQuestionIndex(nextQuestionIndex);
          setTimer(20);
          setSelectedAnswer(null);
          setIsCorrect(null);
          setGameState('ready');
        } else {
          setGameState('gameover');
        }
      }, 3500); // Feedback screen lasts 3.5 seconds
      return () => clearTimeout(timeout);
    }
  }, [gameState, currentQuestionIndex, questions.length]);

  // Handle user's answer selection
  const handleAnswerClick = (index: number | null) => {
    if (gameState !== 'question') return;

    const correctIndex = questions[currentQuestionIndex].correct_answer_index;
    const isAnswerCorrect = index === correctIndex;

    setSelectedAnswer(index);
    setIsCorrect(isAnswerCorrect);

    if (isAnswerCorrect) {
      const points = 1000 + timer * 10;
      setScore((s) => s + points);
      setScorePop(points);
      setTimeout(() => setScorePop(0), 800); // Reset score pop after animation
    }

    setGameState('feedback');
  };

  // Restart the game
  const restartGame = () => {
    const newQuestions = [...quizData.questions].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuestions(newQuestions);
    setCurrentQuestionIndex(0);
    setScore(0);
    setTimer(20);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setGameState('ready');
  };

  // Dynamic styling for answer buttons
  const answerOptions = [
    { shape: 'triangle', base: 'bg-red-600' },
    { shape: 'diamond', base: 'bg-blue-600' },
    { shape: 'circle', base: 'bg-yellow-500' },
    { shape: 'square', base: 'bg-green-600' }
  ];

  const getAnswerStyle = (index: number) => {
    if (gameState !== 'feedback') {
      return `${answerOptions[index].base} hover:opacity-90`;
    }

    const correctIndex = questions[currentQuestionIndex].correct_answer_index;
    if (index === correctIndex) return 'bg-green-600';
    if (index === selectedAnswer) return 'bg-red-600';
    
    return 'bg-gray-500 opacity-60';
  };

  // Render different UI based on the game state
  const renderGameState = () => {
    switch (gameState) {
      case 'loading':
        return <div className="flex items-center justify-center h-full">Loading...</div>;

      case 'ready':
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <h1 className="text-4xl md:text-6xl font-bold animate-pulse">Get Ready!</h1>
            <p className="text-xl md:text-3xl mt-4">Question {currentQuestionIndex + 1}</p>
          </div>
        );

      case 'question': {
        if (!questions[currentQuestionIndex]) return null;
        const currentQuestion = questions[currentQuestionIndex];
        const circumference = 2 * Math.PI * 40;
        const strokeDashoffset = circumference - (timer / 20) * circumference;

        return (
          <div className="flex flex-col h-full p-4">
            <div className="flex-grow flex items-center justify-center text-center relative">
              {scorePop > 0 && (
                <div className="absolute text-3xl md:text-5xl font-bold text-yellow-300 animate-score-pop">
                  +{scorePop}
                </div>
              )}
              <h2 className="text-2xl md:text-4xl font-bold max-w-4xl">{currentQuestion.question}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 max-w-4xl mx-auto w-full">
              {currentQuestion.answers.map((answer: string, index: number) => (
                <button
                  key={index}
                  disabled={selectedAnswer !== null}
                  onClick={() => handleAnswerClick(index)}
                  className={`${getAnswerStyle(index)} flex items-center p-4 rounded-lg shadow-lg text-white text-lg md:text-2xl font-bold transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed`}
                >
                  <Image src={`/${answerOptions[index].shape}.svg`} alt="" width={32} height={32} className="mr-4" />
                  <span className="flex-1 text-left">{answer}</span>
                  {selectedAnswer !== null && index === currentQuestion.correct_answer_index && (
  <span className="text-3xl">✔</span>
)}

{selectedAnswer !== null &&
  index === selectedAnswer &&
  index !== currentQuestion.correct_answer_index && (
    <span className="text-3xl">❌</span>
)}

                </button>
              ))}
            </div>

            <div className="absolute top-5 left-5">
               <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#fff" strokeWidth="8" fill="none" opacity="0.3"/>
                <circle
                  cx="50" cy="50" r="40"
                  stroke={timer > 10 ? '#22c55e' : timer > 5 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 50 50)"
                  className="transition-all duration-1000"
                  strokeLinecap="round"
                />
                <text x="50" y="50" dy=".3em" textAnchor="middle" className="fill-white text-3xl font-bold">
                  {timer}
                </text>
              </svg>
            </div>
          </div>
        );
      }

      case 'feedback':
        const correctIndex = questions[currentQuestionIndex].correct_answer_index;
        return (
          <div className={`flex flex-col items-center justify-center h-full text-center p-4 ${isCorrect ? 'bg-green-600' : 'bg-red-600 animate-shake'}`}>
            <h1 className="text-5xl md:text-8xl font-bold">{isCorrect ? 'Correct!' : 'Incorrect!'}</h1>
            {!isCorrect && (
              <p className="mt-4 text-xl md:text-2xl">
                Correct Answer: {questions[currentQuestionIndex].answers[correctIndex]}
              </p>
            )}
          </div>
        );

      case 'gameover':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <h1 className="text-4xl md:text-6xl font-bold">Game Over</h1>
            <p className="text-2xl md:text-4xl mt-4">Final Score: <span className="font-extrabold">{score}</span></p>
            <button
              onClick={restartGame}
              className="mt-8 bg-white text-purple-800 font-bold py-3 px-6 md:py-4 md:px-8 rounded-full text-xl md:text-2xl hover:scale-110 transition"
            >
              Play Again
            </button>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-800 to-indigo-900 text-white animate-background-pan">
      <main className="h-screen relative">{renderGameState()}</main>
      {(gameState === 'question' || gameState === 'feedback') && (
        <footer className="absolute bottom-0 left-0 w-full bg-black bg-opacity-20 p-3 flex justify-between text-base md:text-xl">
          <span>Question {currentQuestionIndex + 1} / {questions.length}</span>
          <span className="font-bold">Score: {score}</span>
        </footer>
      )}
    </div>
  );
};

export default PlayPage;
