import { useState, useCallback } from "react";

export interface ProgressStep {
  id: string;
  label: string;
  progress: number;
}

export interface ProgressState {
  currentStep: string;
  overallProgress: number;
  steps: ProgressStep[];
  isComplete: boolean;
}

export const useProgressTracking = (
  steps: Omit<ProgressStep, "progress">[]
) => {
  const [progressState, setProgressState] = useState<ProgressState>({
    currentStep: steps[0]?.id || "",
    overallProgress: 0,
    steps: steps.map((step) => ({ ...step, progress: 0 })),
    isComplete: false,
  });

  const updateStepProgress = useCallback((stepId: string, progress: number) => {
    setProgressState((prev) => {
      const updatedSteps = prev.steps.map((step) =>
        step.id === stepId
          ? { ...step, progress: Math.max(0, Math.min(100, progress)) }
          : step
      );

      const overallProgress =
        updatedSteps.reduce((sum, step) => sum + step.progress, 0) /
        updatedSteps.length;
      const isComplete = overallProgress >= 100;

      return {
        ...prev,
        steps: updatedSteps,
        overallProgress,
        isComplete,
      };
    });
  }, []);

  const setCurrentStep = useCallback((stepId: string) => {
    setProgressState((prev) => ({
      ...prev,
      currentStep: stepId,
    }));
  }, []);

  const completeStep = useCallback(
    (stepId: string) => {
      updateStepProgress(stepId, 100);
    },
    [updateStepProgress]
  );

  const reset = useCallback(() => {
    setProgressState({
      currentStep: steps[0]?.id || "",
      overallProgress: 0,
      steps: steps.map((step) => ({ ...step, progress: 0 })),
      isComplete: false,
    });
  }, [steps]);

  const getCurrentStepLabel = useCallback(() => {
    const currentStep = progressState.steps.find(
      (step) => step.id === progressState.currentStep
    );
    return currentStep?.label || "";
  }, [progressState.currentStep, progressState.steps]);

  return {
    progressState,
    updateStepProgress,
    setCurrentStep,
    completeStep,
    reset,
    getCurrentStepLabel,
  };
};
