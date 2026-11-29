import {fork, type ChildProcess} from 'child_process';
import * as path from 'path';
import {QueuedPrompt, ExecutionResult} from './queue.models';
import type {WorkerInput, WorkerMessage, WorkerResultData} from './claudeWorker';

export type WorkerSettings = Pick<WorkerInput, 'oauthToken' | 'claudeCommand' | 'timeout'>;

type FlushHandler = (text: string) => Promise<void>;
type ResultHandler = (result: ExecutionResult) => void;

function failedResult(error: string): ExecutionResult {
  return new ExecutionResult({success: false, output: '', error});
}

function listenToWorker(worker: ChildProcess, onFlush: FlushHandler, done: ResultHandler): void {
  worker.on('message', (msg: WorkerMessage) => {
    if (msg.type === 'flush') void onFlush(msg.text).catch(() => {});
    if (msg.type === 'done') {
      done(new ExecutionResult(msg.result as WorkerResultData));
      worker.kill();
    }
    if (msg.type === 'error') {
      done(failedResult(msg.message));
      worker.kill();
    }
  });
  worker.on('exit', code => {
    if (code !== 0) done(failedResult(`Worker exited with code ${code}`));
  });
  worker.on('error', err => done(failedResult(`Worker error: ${err.message}`)));
}

function toPromptData(prompt: QueuedPrompt): WorkerInput['promptData'] {
  const {id, content, workingDirectory, sessionId, contextFiles, isSessionStart, claudeModel} = prompt;
  return {id, content, workingDirectory, sessionId, contextFiles, isSessionStart, claudeModel};
}

export function runInFork(
  activeWorkers: Map<string, ChildProcess>,
  prompt: QueuedPrompt,
  settings: WorkerSettings,
  onFlush: FlushHandler,
): Promise<ExecutionResult> {
  return new Promise(resolve => {
    // "advanced" preserva os Date (resetTime) na troca de mensagens com o worker
    const worker = fork(path.join(__dirname, 'claudeWorker.js'), {serialization: 'advanced'});
    let resolved = false;
    activeWorkers.set(prompt.id, worker);
    listenToWorker(worker, onFlush, result => {
      if (resolved) return;
      resolved = true;
      activeWorkers.delete(prompt.id);
      resolve(result);
    });
    worker.send({promptData: toPromptData(prompt), ...settings});
  });
}
