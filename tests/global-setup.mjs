import { execSync } from 'node:child_process';

// Build the site once so the tests inspect the real public output in dist/.
export default function build() {
  execSync('nub run build', { stdio: 'inherit' });
}
