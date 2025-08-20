// N8N Integration Module for Real Async Workflows

export interface N8NWebhookResponse {
  executionId: string;
  status: 'running' | 'completed' | 'failed';
  data?: any;
}

export interface WorkflowCallbackData {
  jobId: string;
  executionId: string;
  status: 'running' | 'paused_for_review' | 'completed' | 'failed';
  currentStep: string;
  data?: any;
  error?: string;
}

export class N8NWorkflowManager {
  private webhookUrl: string;
  private db: any;

  constructor(webhookUrl: string, database: any) {
    this.webhookUrl = webhookUrl;
    this.db = database;
  }

  /**
   * Trigger N8N workflow for video generation
   */
  async triggerVideoGenerationWorkflow(jobId: string, inputData: any): Promise<string> {
    try {
      console.log(`Triggering N8N workflow for job ${jobId}`);
      
      const payload = {
        jobId,
        inputContent: inputData.input_content,
        preferences: inputData.preferences || {},
        callbackUrl: `${this.getBaseUrl()}/api/internal/workflow/callback`
      };

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`N8N webhook failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json() as N8NWebhookResponse;
      
      // Update job with N8N execution ID
      await this.db.prepare(
        "UPDATE studio_jobs SET n8n_execution_id = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind(result.executionId || 'unknown', jobId).run();

      console.log(`N8N workflow triggered successfully for job ${jobId}, execution ID: ${result.executionId}`);
      return result.executionId || 'unknown';
      
    } catch (error) {
      console.error(`Failed to trigger N8N workflow for job ${jobId}:`, error);
      
      // Update job status to failed
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind('failed', error instanceof Error ? error.message : 'Unknown N8N error', jobId).run();
      
      throw error;
    }
  }

  /**
   * Handle callback from N8N workflow
   */
  async handleWorkflowCallback(callbackData: WorkflowCallbackData): Promise<void> {
    try {
      console.log(`Received N8N callback for job ${callbackData.jobId}:`, callbackData);
      
      const updateData: any = {
        status: callbackData.status,
        currentStep: callbackData.currentStep,
        updatedAt: new Date().toISOString()
      };

      // Handle different types of callback data
      if (callbackData.data) {
        if (callbackData.data.generatedScript) {
          updateData.generatedScript = JSON.stringify(callbackData.data.generatedScript);
        }
        if (callbackData.data.timelineData) {
          updateData.timelineData = JSON.stringify(callbackData.data.timelineData);
        }
        if (callbackData.data.outputUrl) {
          updateData.outputUrl = callbackData.data.outputUrl;
        }
      }

      if (callbackData.error) {
        updateData.errorMessage = callbackData.error;
      }

      // Build dynamic SQL query based on available data
      const setParts = [];
      const values = [];

      setParts.push('status = ?', 'current_step = ?', 'updated_at = CURRENT_TIMESTAMP');
      values.push(updateData.status, updateData.currentStep);

      if (updateData.generatedScript) {
        setParts.push('generated_script = ?');
        values.push(updateData.generatedScript);
      }

      if (updateData.timelineData) {
        setParts.push('timeline_data = ?');
        values.push(updateData.timelineData);
      }

      if (updateData.outputUrl) {
        setParts.push('output_url = ?');
        values.push(updateData.outputUrl);
      }

      if (updateData.errorMessage) {
        setParts.push('error_message = ?');
        values.push(updateData.errorMessage);
      }

      values.push(callbackData.jobId);

      const sql = `UPDATE studio_jobs SET ${setParts.join(', ')} WHERE job_id = ?`;
      
      await this.db.prepare(sql).bind(...values).run();
      
      console.log(`Successfully updated job ${callbackData.jobId} with N8N callback data`);
      
    } catch (error) {
      console.error(`Failed to handle N8N callback for job ${callbackData.jobId}:`, error);
      throw error;
    }
  }

  /**
   * Resume workflow after script review
   */
  async resumeWorkflow(jobId: string, modifiedScript: any): Promise<void> {
    try {
      console.log(`Resuming N8N workflow for job ${jobId}`);
      
      // Get the N8N execution ID
      const job = await this.db.prepare(
        "SELECT n8n_execution_id FROM studio_jobs WHERE job_id = ?"
      ).bind(jobId).first();

      if (!job?.n8n_execution_id) {
        throw new Error('No N8N execution ID found for job');
      }

      const payload = {
        jobId,
        executionId: job.n8n_execution_id,
        action: 'resume',
        modifiedScript,
        callbackUrl: `${this.getBaseUrl()}/api/internal/workflow/callback`
      };

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`N8N resume failed: ${response.status} ${response.statusText}`);
      }

      // Update job status
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, current_step = ?, modified_script = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind('running', 'asset_generation', JSON.stringify(modifiedScript), jobId).run();

      console.log(`N8N workflow resumed successfully for job ${jobId}`);
      
    } catch (error) {
      console.error(`Failed to resume N8N workflow for job ${jobId}:`, error);
      
      // Update job status to failed
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind('failed', error instanceof Error ? error.message : 'Unknown resume error', jobId).run();
      
      throw error;
    }
  }

  private getBaseUrl(): string {
    // Use the actual deployed URL
    return 'https://wvv5kywzvcckm.mocha.app';
  }

  /**
   * Fallback simulation for development/testing
   */
  async simulateWorkflow(jobId: string, inputData: any): Promise<void> {
    console.log(`Simulating workflow for job ${jobId} (N8N not available)`);
    
    try {
      // Step 1: Initial processing
      await this.delay(1000);
      await this.updateJobStatus(jobId, 'running', 'script_parsing');

      // Step 2: Generate script
      await this.delay(2000);
      const generatedScript = this.generateMockScript(inputData.input_content);
      
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, current_step = ?, generated_script = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind(
        'paused_for_review',
        'script_review',
        JSON.stringify(generatedScript),
        jobId
      ).run();

      console.log(`Simulation completed for job ${jobId} - awaiting script review`);
      
    } catch (error) {
      console.error(`Simulation failed for job ${jobId}:`, error);
      await this.updateJobStatus(jobId, 'failed', 'simulation_error', error instanceof Error ? error.message : 'Simulation error');
    }
  }

  async simulateResume(jobId: string, modifiedScript: any): Promise<void> {
    console.log(`Simulating resume for job ${jobId}`);
    
    try {
      // Step 3: Asset generation
      await this.delay(2000);
      await this.updateJobStatus(jobId, 'running', 'asset_generation');

      // Step 4: Generate timeline
      const timelineData = this.generateMockTimeline(modifiedScript);
      await this.db.prepare(
        "UPDATE studio_jobs SET timeline_data = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind(JSON.stringify(timelineData), jobId).run();

      // Step 5: TTS generation
      await this.delay(3000);
      await this.updateJobStatus(jobId, 'running', 'tts_generation');

      // Step 6: Video rendering
      await this.delay(4000);
      await this.updateJobStatus(jobId, 'running', 'video_rendering');

      // Final completion
      await this.delay(2000);
      const outputUrl = `https://example.com/generated-video/${jobId}.mp4`;
      
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, current_step = ?, output_url = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind('completed', 'finished', outputUrl, jobId).run();

      console.log(`Simulation completed successfully for job ${jobId}`);
      
    } catch (error) {
      console.error(`Resume simulation failed for job ${jobId}:`, error);
      await this.updateJobStatus(jobId, 'failed', 'simulation_error', error instanceof Error ? error.message : 'Resume simulation error');
    }
  }

  private async updateJobStatus(jobId: string, status: string, currentStep: string, errorMessage?: string): Promise<void> {
    if (errorMessage) {
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, current_step = ?, error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind(status, currentStep, errorMessage, jobId).run();
    } else {
      await this.db.prepare(
        "UPDATE studio_jobs SET status = ?, current_step = ?, updated_at = CURRENT_TIMESTAMP WHERE job_id = ?"
      ).bind(status, currentStep, jobId).run();
    }
  }

  private generateMockScript(inputContent: string): any {
    return {
      title: "AI生成视频脚本",
      duration: 60,
      scenes: [
        {
          id: 1,
          duration: 15,
          description: "开场介绍",
          narration: `根据您的输入内容，我们将创建一个精彩的开场。${inputContent.substring(0, 100)}...`,
          visuals: "产品logo和主界面展示",
          assets: []
        },
        {
          id: 2,
          duration: 30,
          description: "核心内容展示",
          narration: "这里是您的核心内容和主要信息点的详细展示...",
          visuals: "核心功能演示画面",
          assets: []
        },
        {
          id: 3,
          duration: 15,
          description: "总结和行动号召",
          narration: "感谢您的观看，希望这些内容对您有所帮助...",
          visuals: "联系方式和二维码",
          assets: []
        }
      ]
    };
  }

  private generateMockTimeline(script: any): any {
    return {
      segments: script.scenes?.map((scene: any, index: number) => ({
        id: (index + 1).toString(),
        title: scene.description || `场景 ${index + 1}`,
        duration: scene.duration || 10,
        startTime: script.scenes.slice(0, index).reduce((acc: number, s: any) => acc + (s.duration || 10), 0),
        thumbnail: "/api/placeholder/120/60",
        type: "video",
        color: ["bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500"][index % 4]
      })) || [
        {
          id: "1",
          title: "开场介绍",
          duration: 15,
          startTime: 0,
          thumbnail: "/api/placeholder/120/60",
          type: "video",
          color: "bg-blue-500"
        },
        {
          id: "2",
          title: "核心内容",
          duration: 30,
          startTime: 15,
          thumbnail: "/api/placeholder/120/60",
          type: "video",
          color: "bg-purple-500"
        },
        {
          id: "3",
          title: "总结",
          duration: 15,
          startTime: 45,
          thumbnail: "/api/placeholder/120/60",
          type: "video",
          color: "bg-green-500"
        }
      ]
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
