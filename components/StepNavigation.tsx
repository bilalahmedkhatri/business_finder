import React from 'react';

interface StepNavigationProps {
  currentStep: number;
  setStep: (step: number) => void;
}

const steps = [
  { id: 1, name: 'Search States' },
  { id: 2, name: 'Select City' },
  { id: 3, name: 'Find Businesses' },
];

const StepNavigation: React.FC<StepNavigationProps> = ({ currentStep, setStep }) => {
    
  const getStepClass = (stepId: number) => {
    if (stepId < currentStep) {
      return 'border-indigo-600 bg-indigo-600 text-white'; // Completed
    }
    if (stepId === currentStep) {
      return 'border-indigo-600 text-indigo-600'; // Current
    }
    return 'border-gray-300 text-gray-500'; // Upcoming
  };
  
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center text-center">
              <button
                disabled={step.id >= currentStep}
                onClick={() => setStep(step.id)}
                className={`w-10 h-10 flex items-center justify-center rounded-full border-2 font-bold text-lg transition-colors duration-300 ${getStepClass(step.id)} ${step.id < currentStep ? 'hover:bg-indigo-700' : ''}`}
              >
                {step.id < currentStep ? '✓' : step.id}
              </button>
              <p className={`mt-2 text-sm font-medium ${currentStep >= step.id ? 'text-gray-800' : 'text-gray-400'}`}>{step.name}</p>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-4 rounded ${currentStep > step.id ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default StepNavigation;
