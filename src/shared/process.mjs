import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export async function runCommand(command, args, cwd) {
  try {
    const { stdout } = await execFileAsync(command, args, { cwd });
    return stdout.trim();
  } catch (error) {
    const details =
      typeof error.stderr === 'string' && error.stderr.trim().length > 0
        ? error.stderr.trim()
        : error.message;

    throw new Error(`\`${[command, ...args].join(' ')}\` failed: ${details}`, {
      cause: error,
    });
  }
}
