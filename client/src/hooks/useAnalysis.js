import { useState, useCallback } from 'react';
import { analysisApi } from '../lib/api';

export const useAnalysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState('');

  const steps = ['Parsing resume...', 'Scoring content...', 'Analyzing skills...', 'Generating recommendations...'];

  const fetchAnalysis = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await analysisApi.get(id);
      setAnalysis(data);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const runAnalysis = useCallback(async (params, toast) => {
    setLoading(true);
    setError(null);
    let stepIdx = 0;
    setStep(steps[0]);

    const ticker = setInterval(() => {
      stepIdx = (stepIdx + 1) % steps.length;
      setStep(steps[stepIdx]);
    }, 1200);

    try {
      const data = await analysisApi.analyze(params);
      clearInterval(ticker);
      setStep('');
      return data;
    } catch (err) {
      clearInterval(ticker);
      setStep('');
      setError(err.message);
      if (toast) toast(err.message || 'Analysis failed', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { analysis, loading, error, step, fetchAnalysis, runAnalysis, setAnalysis };
};
