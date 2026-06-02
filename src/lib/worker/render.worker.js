import { runPipeline } from './render-pipeline.js';

let jobIdCounter = 0;

self.onmessage = (event) => {
  const job = event.data;
  jobIdCounter = job.jobId;

  try {
    const imageData = runPipeline(job);

    // Send result back with jobId (for stale-job cancellation)
    self.postMessage(
      {
        jobId: job.jobId,
        imageData,
      },
      [imageData.data.buffer]
    );
  } catch (error) {
    self.postMessage({
      jobId: job.jobId,
      error: error.message,
    });
  }
};
