import { useState, useEffect, useCallback } from 'react';

export interface StudioJob {
  jobId: string;
  status: 'pending' | 'running' | 'paused_for_review' | 'completed' | 'failed';
  currentStep: string;
  generatedScript?: any;
  timeline_data?: any;
  outputUrl?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UseStudioWorkflowReturn {
  job: StudioJob | null;
  loading: boolean;
  error: string | null;
  startWorkflow: (inputContent: string, preferences?: any) => Promise<void>;
  resumeWorkflow: (modifiedScript: any) => Promise<void>;
  resetWorkflow: () => void;
}

export function useStudioWorkflow(): UseStudioWorkflowReturn {
  const [job, setJob] = useState<StudioJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  const pollJobStatus = useCallback(async (jobId: string) => {
    try {
      const response = await fetch(`/api/studio/v1/status/${jobId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const jobData = await response.json();
        console.log('Job status update:', jobData);
        setJob(jobData);
        
        // Stop polling if job is completed, failed, or paused for review
        if (['completed', 'failed', 'paused_for_review'].includes(jobData.status)) {
          if (pollingInterval) {
            clearInterval(pollingInterval);
            setPollingInterval(null);
          }
          setLoading(false);
        }
      } else {
        console.error('Failed to fetch job status, status:', response.status);
        throw new Error('Failed to fetch job status');
      }
    } catch (err) {
      console.error('Error polling job status:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      if (pollingInterval) {
        clearInterval(pollingInterval);
        setPollingInterval(null);
      }
      setLoading(false);
    }
  }, [pollingInterval]);

  const startWorkflow = async (inputContent: string, preferences?: any) => {
    setLoading(true);
    setError(null);
    setJob(null);

    try {
      console.log('Sending request to start workflow...');
      const response = await fetch('/api/studio/v1/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input_content: inputContent,
          preferences: preferences || {}
        }),
        credentials: 'include', // Include cookies for authentication
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('Workflow started successfully:', result);
        
        // Start polling for status updates
        const interval = setInterval(() => {
          pollJobStatus(result.jobId);
        }, 2000);
        
        setPollingInterval(interval);
        
        // Initial status check
        setTimeout(() => pollJobStatus(result.jobId), 500);
      } else {
        const errorData = await response.json();
        console.error('Workflow start failed:', errorData);
        throw new Error(errorData.error || 'Failed to start workflow');
      }
    } catch (err) {
      console.error('Error starting workflow:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLoading(false);
    }
  };

  const resumeWorkflow = async (modifiedScript: any) => {
    if (!job?.jobId) {
      setError('No active job to resume');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/studio/v1/resume/${job.jobId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modifiedScript: modifiedScript
        }),
      });

      if (response.ok) {
        // Resume polling for status updates
        const interval = setInterval(() => {
          pollJobStatus(job.jobId);
        }, 2000);
        
        setPollingInterval(interval);
        
        // Update job status immediately
        setJob(prev => prev ? {
          ...prev,
          status: 'running',
          currentStep: 'asset_generation'
        } : null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to resume workflow');
      }
    } catch (err) {
      console.error('Error resuming workflow:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLoading(false);
    }
  };

  const resetWorkflow = () => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
    setJob(null);
    setLoading(false);
    setError(null);
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  return {
    job,
    loading,
    error,
    startWorkflow,
    resumeWorkflow,
    resetWorkflow
  };
}
