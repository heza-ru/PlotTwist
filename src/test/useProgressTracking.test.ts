import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useProgressTracking } from "../hooks/useProgressTracking";

describe("useProgressTracking", () => {
  const testSteps = [
    { id: "step1", label: "Step 1" },
    { id: "step2", label: "Step 2" },
    { id: "step3", label: "Step 3" },
  ];

  it("should initialize with correct default state", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    expect(result.current.progressState.currentStep).toBe("step1");
    expect(result.current.progressState.overallProgress).toBe(0);
    expect(result.current.progressState.isComplete).toBe(false);
    expect(result.current.progressState.steps).toHaveLength(3);
    expect(result.current.progressState.steps[0].progress).toBe(0);
  });

  it("should update step progress correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.updateStepProgress("step1", 50);
    });

    expect(result.current.progressState.steps[0].progress).toBe(50);
    expect(result.current.progressState.overallProgress).toBeCloseTo(16.67, 1);
  });

  it("should clamp progress values to 0-100 range", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.updateStepProgress("step1", -10);
    });
    expect(result.current.progressState.steps[0].progress).toBe(0);

    act(() => {
      result.current.updateStepProgress("step1", 150);
    });
    expect(result.current.progressState.steps[0].progress).toBe(100);
  });

  it("should set current step correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.setCurrentStep("step2");
    });

    expect(result.current.progressState.currentStep).toBe("step2");
  });

  it("should complete step correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.completeStep("step1");
    });

    expect(result.current.progressState.steps[0].progress).toBe(100);
    expect(result.current.progressState.overallProgress).toBeCloseTo(33.33, 1);
  });

  it("should calculate overall progress correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.updateStepProgress("step1", 100);
      result.current.updateStepProgress("step2", 50);
      result.current.updateStepProgress("step3", 0);
    });

    expect(result.current.progressState.overallProgress).toBe(50);
  });

  it("should mark as complete when all steps are 100%", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.completeStep("step1");
      result.current.completeStep("step2");
      result.current.completeStep("step3");
    });

    expect(result.current.progressState.isComplete).toBe(true);
    expect(result.current.progressState.overallProgress).toBe(100);
  });

  it("should reset correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    // Make some progress
    act(() => {
      result.current.updateStepProgress("step1", 50);
      result.current.setCurrentStep("step2");
    });

    // Reset
    act(() => {
      result.current.reset();
    });

    expect(result.current.progressState.currentStep).toBe("step1");
    expect(result.current.progressState.overallProgress).toBe(0);
    expect(result.current.progressState.isComplete).toBe(false);
    expect(result.current.progressState.steps[0].progress).toBe(0);
  });

  it("should get current step label correctly", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    expect(result.current.getCurrentStepLabel()).toBe("Step 1");

    act(() => {
      result.current.setCurrentStep("step2");
    });

    expect(result.current.getCurrentStepLabel()).toBe("Step 2");
  });

  it("should return empty string for invalid step", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.setCurrentStep("invalid-step");
    });

    expect(result.current.getCurrentStepLabel()).toBe("");
  });

  it("should handle empty steps array", () => {
    const { result } = renderHook(() => useProgressTracking([]));

    expect(result.current.progressState.currentStep).toBe("");
    expect(result.current.progressState.steps).toHaveLength(0);
    expect(result.current.getCurrentStepLabel()).toBe("");
  });

  it("should ignore updates to non-existent steps", () => {
    const { result } = renderHook(() => useProgressTracking(testSteps));

    act(() => {
      result.current.updateStepProgress("non-existent", 50);
    });

    // Should not affect overall progress
    expect(result.current.progressState.overallProgress).toBe(0);
  });
});
