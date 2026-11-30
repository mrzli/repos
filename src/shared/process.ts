import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export async function runCommand(
  command: string,
  args: readonly string[],
  cwd?: string,
): Promise<string> {
  try {
    const { stdout } = await execFileAsync(command, [...args], { cwd });
    return stdout.trim();
  } catch (error) {
    const stderr = (error as { stderr?: unknown }).stderr;
    const details =
      typeof stderr === 'string' && stderr.trim().length > 0
        ? stderr.trim()
        : error instanceof Error
          ? error.message
          : String(error);

    throw new Error(`\`${[command, ...args].join(' ')}\` failed: ${details}`, {
      cause: error,
    });
  }
}
