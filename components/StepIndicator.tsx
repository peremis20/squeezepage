import React from 'react';
import { BlogStep } from '../types';
import { Search, Type, FileText, BarChart3, Upload, Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: BlogStep;
  completedSteps: Set<BlogStep>;
  onStepClick: (step: BlogStep) => void;
}

const STEPS = [
  { step: BlogStep.KEYWORD_RESEARCH, label: 'Keywords', icon: Search },
  { step: BlogStep.TITLE_GENERATION, label: 'Title', icon: Type },
  { step: BlogStep.BLOG_WRITING, label: 'Write', icon: FileText },
  { step: BlogStep.SEO_OPTIMIZATION, label: 'SEO', icon: BarChart3 },
  { step: BlogStep.EXPORT, label: 'Export', icon: Upload },
];

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, completedSteps, onStepClick }) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          {STEPS.map(({ step, label, icon: Icon }, index) => {
            const isActive = currentStep === step;
            const isCompleted = completedSteps.has(step);
            const isAccessible = isCompleted || step <= currentStep;

            return (
              <React.Fragment key={step}>
                <button
                  onClick={() => isAccessible && onStepClick(step)}
                  disabled={!isAccessible}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500 ring-offset-2'
                      : isCompleted
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 cursor-pointer'
                      : isAccessible
                      ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-pointer'
                      : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isCompleted ? 'bg-emerald-500 text-white' : isActive ? 'bg-indigo-600 text-white' : ''
                  }`}>
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  </div>
                  <span className="hidden sm:inline">{label}</span>
                </button>
                {index < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 rounded ${
                    completedSteps.has(step) ? 'bg-emerald-400' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StepIndicator;
