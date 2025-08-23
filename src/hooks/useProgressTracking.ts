import { useState, useCallback, useMemo, useRef } from "react";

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
  // Memoize initial state to prevent unnecessary recalculations
  const initialState = useMemo((): ProgressState => ({
    currentStep: steps[0]?.id || "",
    overallProgress: 0,
    steps: steps.map((step) => ({ ...step, progress: 0 })),
    isComplete: false,
  }), [steps]);

  const [progressState, setProgressState] = useState<ProgressState>(initialState);
  
  // Use ref to track if component is mounted
  const isMountedRef = useRef(true);

  const updateStepProgress = useCallback((stepId: string, progress: number) => {
    if (!isMountedRef.current) return;
    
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
    if (!isMountedRef.current) return;
    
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
    if (!isMountedRef.current) return;
    
    setProgressState(initialState);
  }, [initialState]);

  const getCurrentStepLabel = useCallback(() => {
    const currentStep = progressState.steps.find(
      (step) => step.id === progressState.currentStep
    );
    return currentStep?.label || "";
  }, [progressState.currentStep, progressState.steps]);

  // Cleanup function for unmount
  const cleanup = useCallback(() => {
    isMountedRef.current = false;
  }, []);

  return {
    progressState,
    updateStepProgress,
    setCurrentStep,
    completeStep,
    reset,
    getCurrentStepLabel,
    cleanup,
  };
};
