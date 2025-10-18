import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../hooks/useFeedback';

interface DrillExecutionProps {
  drill: {
    id: string;
    name: string;
    description: string;
    instructions: string[];
    time_limit: number;
    target_score: number;
    type: string;
  };
  onComplete: (score: number, timeTaken: number) => void;
  onCancel: () => void;
}

export const DrillExecution: React.FC<DrillExecutionProps> = ({
  drill,
  onComplete,
  onCancel,
}) => {
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(drill.time_limit);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeRemaining]);

  const startDrill = () => {
    setIsRunning(true);
    setStartTime(Date.now());
  };

  const incrementScore = () => {
    if (isRunning && !isCompleted) {
      setScore(prev => prev + 1);
    }
  };

  const decrementScore = () => {
    if (isRunning && !isCompleted && score > 0) {
      setScore(prev => prev - 1);
    }
  };

  const completeDrill = () => {
    if (startTime) {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      setIsRunning(false);
      setIsCompleted(true);
      onComplete(score, timeTaken);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return Math.min((score / drill.target_score) * 100, 100);
  };

  const getScoreColor = () => {
    const percentage = getProgressPercentage();
    if (percentage >= 100) return 'text-green-500';
    if (percentage >= 75) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">{drill.name}</h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="mb-4">
          <p className="text-gray-600 mb-2">{drill.description}</p>
          <div className="bg-gray-100 p-3 rounded">
            <h3 className="font-semibold mb-2">Instructions:</h3>
            <ul className="list-disc list-inside text-sm">
              {drill.instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Timer */}
        <div className="mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Time Remaining:</span>
            <span className={`text-lg font-mono ${timeRemaining <= 10 ? 'text-red-500' : 'text-gray-900'}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(timeRemaining / drill.time_limit) * 100}%` }}
            />
          </div>
        </div>

        {/* Score */}
        <div className="mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Score:</span>
            <span className={`text-2xl font-bold ${getScoreColor()}`}>
              {score} / {drill.target_score}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        {!isRunning && !isCompleted && (
          <div className="flex space-x-2 mb-4">
            <button
              onClick={startDrill}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Start Drill
            </button>
          </div>
        )}

        {isRunning && !isCompleted && (
          <div className="flex space-x-2 mb-4">
            <button
              onClick={incrementScore}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
            >
              +1 Score
            </button>
            <button
              onClick={decrementScore}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
            >
              -1 Score
            </button>
          </div>
        )}

        {isRunning && (
          <div className="mb-4">
            <button
              onClick={completeDrill}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700"
            >
              Complete Drill
            </button>
          </div>
        )}

        {isCompleted && (
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">
              Drill Completed!
            </div>
            <div className="text-sm text-gray-600">
              Final Score: {score} / {drill.target_score}
            </div>
            <div className="text-sm text-gray-600">
              Time Taken: {startTime ? formatTime(Math.floor((Date.now() - startTime) / 1000)) : '0:00'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
